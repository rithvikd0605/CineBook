package com.ticketbooking.service;

import com.ticketbooking.messaging.PaymentMessage;
import com.ticketbooking.model.Booking;
import com.ticketbooking.model.Payment;
import com.ticketbooking.model.Seat;
import com.ticketbooking.model.Show;
import com.ticketbooking.model.enums.BookingStatus;
import com.ticketbooking.model.enums.PaymentStatus;
import com.ticketbooking.model.enums.SeatStatus;
import com.ticketbooking.repository.BookingRepository;
import com.ticketbooking.repository.PaymentRepository;
import com.ticketbooking.repository.SeatRepository;
import com.ticketbooking.repository.ShowRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@Transactional
public class PaymentService {

    private static final Logger log = LoggerFactory.getLogger(PaymentService.class);

    private final PaymentRepository paymentRepository;
    private final BookingRepository bookingRepository;
    private final SeatRepository seatRepository;
    private final ShowRepository showRepository;
    private final SeatLockingService seatLockingService;

    public PaymentService(PaymentRepository paymentRepository,
                          BookingRepository bookingRepository,
                          SeatRepository seatRepository,
                          ShowRepository showRepository,
                          SeatLockingService seatLockingService) {
        this.paymentRepository = paymentRepository;
        this.bookingRepository = bookingRepository;
        this.seatRepository = seatRepository;
        this.showRepository = showRepository;
        this.seatLockingService = seatLockingService;
    }

    /**
     * Called by RabbitMQ consumer. Processes simulated payment.
     * SUCCESS -> booking CONFIRMED, seat BOOKED
     * FAILURE -> booking CANCELLED, seat AVAILABLE
     */
    public void processPayment(PaymentMessage message) {
        Booking booking = bookingRepository.findById(message.getBookingId())
                .orElseThrow(() -> new IllegalStateException("Booking not found: " + message.getBookingId()));

        // Idempotency: skip if already processed
        if (booking.getStatus() != BookingStatus.PENDING) {
            log.warn("Booking {} already processed with status {}", booking.getBookingReference(), booking.getStatus());
            return;
        }

        boolean isSuccess = "SUCCESS".equalsIgnoreCase(message.getSimulateResult());

        Payment payment = Payment.builder()
                .booking(booking)
                .amount(message.getAmount())
                .status(isSuccess ? PaymentStatus.SUCCESS : PaymentStatus.FAILED)
                .failureReason(isSuccess ? null : "Payment declined by payment gateway")
                .processedAt(LocalDateTime.now())
                .build();
        paymentRepository.save(payment);

        Seat seat = booking.getSeat();
        Show show = booking.getShow();

        if (isSuccess) {
            booking.setStatus(BookingStatus.CONFIRMED);
            booking.setConfirmedAt(LocalDateTime.now());
            seat.setStatus(SeatStatus.BOOKED);

            // Decrement available seats on show
            int current = show.getAvailableSeats() != null ? show.getAvailableSeats() : 0;
            show.setAvailableSeats(Math.max(0, current - 1));

            log.info("Payment SUCCESS for booking: {}", booking.getBookingReference());
        } else {
            booking.setStatus(BookingStatus.CANCELLED);
            booking.setCancelledAt(LocalDateTime.now());
            seat.setStatus(SeatStatus.AVAILABLE);
            log.warn("Payment FAILED for booking: {}", booking.getBookingReference());
        }

        bookingRepository.save(booking);
        seatRepository.save(seat);
        showRepository.save(show);

        // Always release the Redis lock after payment resolution
        seatLockingService.forceReleaseLock(seat.getId());
    }
}

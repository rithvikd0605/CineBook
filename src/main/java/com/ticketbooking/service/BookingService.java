package com.ticketbooking.service;

import com.ticketbooking.dto.BookingRequestDTO;
import com.ticketbooking.dto.BookingResponseDTO;
import com.ticketbooking.messaging.PaymentMessage;
import com.ticketbooking.messaging.PaymentProducer;
import com.ticketbooking.model.*;
import com.ticketbooking.model.enums.BookingStatus;
import com.ticketbooking.model.enums.SeatStatus;
import com.ticketbooking.repository.BookingRepository;
import com.ticketbooking.repository.SeatRepository;
import com.ticketbooking.repository.ShowRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class BookingService {

    private static final Logger log = LoggerFactory.getLogger(BookingService.class);

    private final BookingRepository bookingRepository;
    private final SeatRepository seatRepository;
    private final ShowRepository showRepository;
    private final UserService userService;
    private final SeatLockingService seatLockingService;
    private final PaymentProducer paymentProducer;

    public BookingService(BookingRepository bookingRepository,
                          SeatRepository seatRepository,
                          ShowRepository showRepository,
                          UserService userService,
                          SeatLockingService seatLockingService,
                          PaymentProducer paymentProducer) {
        this.bookingRepository = bookingRepository;
        this.seatRepository = seatRepository;
        this.showRepository = showRepository;
        this.userService = userService;
        this.seatLockingService = seatLockingService;
        this.paymentProducer = paymentProducer;
    }

    /**
     * Step 1: Lock seat + create PENDING booking.
     * Step 2: Push to RabbitMQ for async payment processing.
     */
    public BookingResponseDTO initiateBooking(BookingRequestDTO request, String userEmail) {
        User user = userService.findByEmail(userEmail);

        Seat seat = seatRepository.findById(request.getSeatId())
                .orElseThrow(() -> new IllegalStateException("Seat not found: " + request.getSeatId()));

        Show show = showRepository.findById(request.getShowId())
                .orElseThrow(() -> new IllegalStateException("Show not found: " + request.getShowId()));

        // Validate seat belongs to show
        if (!seat.getShow().getId().equals(show.getId())) {
            throw new IllegalStateException("Seat does not belong to this show");
        }

        // Validate seat is available
        if (seat.getStatus() != SeatStatus.AVAILABLE) {
            throw new IllegalStateException("Seat " + seat.getSeatLabel() + " is not available");
        }

        // Check no confirmed booking for this seat
        if (bookingRepository.existsBySeatIdAndStatus(seat.getId(), BookingStatus.CONFIRMED)) {
            throw new IllegalStateException("Seat " + seat.getSeatLabel() + " is already booked");
        }

        // Acquire Redis lock
        if (!seatLockingService.acquireLock(seat.getId(), user.getId())) {
            throw new IllegalStateException("Seat " + seat.getSeatLabel() +
                    " is temporarily locked by another user. Please try another seat.");
        }

        try {
            // Mark seat as LOCKED in DB
            seat.setStatus(SeatStatus.LOCKED);
            seatRepository.save(seat);

            // Create PENDING booking
            Booking booking = Booking.builder()
                    .user(user)
                    .show(show)
                    .seat(seat)
                    .totalAmount(seat.getPrice())
                    .status(BookingStatus.PENDING)
                    .build();
            booking = bookingRepository.save(booking);

            // Send payment request to RabbitMQ (simulate SUCCESS by default)
            PaymentMessage paymentMessage = PaymentMessage.builder()
                    .bookingId(booking.getId())
                    .userId(user.getId())
                    .amount(booking.getTotalAmount())
                    .bookingReference(booking.getBookingReference())
                    .simulateResult("SUCCESS") // In real system, this comes from payment gateway
                    .build();
            paymentProducer.sendPaymentRequest(paymentMessage);

            log.info("Booking initiated: ref={} seat={}", booking.getBookingReference(), seat.getSeatLabel());
            return mapToResponse(booking);

        } catch (Exception e) {
            // Release lock on failure
            seatLockingService.releaseLock(seat.getId(), user.getId());
            seat.setStatus(SeatStatus.AVAILABLE);
            seatRepository.save(seat);
            throw e;
        }
    }

    /**
     * Simulate payment from UI: SUCCESS or FAILURE
     */
    public BookingResponseDTO processPaymentSimulation(Long bookingId, String simulateResult, String userEmail) {
        User user = userService.findByEmail(userEmail);
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new IllegalStateException("Booking not found: " + bookingId));

        if (!booking.getUser().getId().equals(user.getId())) {
            throw new IllegalStateException("Unauthorized access to booking");
        }

        PaymentMessage msg = PaymentMessage.builder()
                .bookingId(booking.getId())
                .userId(user.getId())
                .amount(booking.getTotalAmount())
                .bookingReference(booking.getBookingReference())
                .simulateResult(simulateResult)
                .build();
        paymentProducer.sendPaymentRequest(msg);

        return mapToResponse(booking);
    }

    /**
     * Cancel a booking (user-initiated)
     */
    public BookingResponseDTO cancelBooking(Long bookingId, String userEmail) {
        User user = userService.findByEmail(userEmail);
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new IllegalStateException("Booking not found: " + bookingId));

        if (!booking.getUser().getId().equals(user.getId())) {
            throw new IllegalStateException("Unauthorized");
        }

        if (booking.getStatus() == BookingStatus.CANCELLED) {
            throw new IllegalStateException("Booking is already cancelled");
        }

        booking.setStatus(BookingStatus.CANCELLED);
        booking.setCancelledAt(LocalDateTime.now());
        bookingRepository.save(booking);

        // Free the seat
        Seat seat = booking.getSeat();
        seat.setStatus(SeatStatus.AVAILABLE);
        seatRepository.save(seat);

        // Release Redis lock
        seatLockingService.forceReleaseLock(seat.getId());

        // Update show available seat count
        Show show = booking.getShow();
        show.setAvailableSeats((show.getAvailableSeats() == null ? 0 : show.getAvailableSeats()) + 1);
        showRepository.save(show);

        log.info("Booking cancelled: ref={}", booking.getBookingReference());
        return mapToResponse(booking);
    }

    @Transactional(readOnly = true)
    public List<BookingResponseDTO> getUserBookings(String userEmail) {
        User user = userService.findByEmail(userEmail);
        return bookingRepository.findByUserIdOrderByBookedAtDesc(user.getId())
                .stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public BookingResponseDTO getBookingById(Long id, String userEmail) {
        User user = userService.findByEmail(userEmail);
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new IllegalStateException("Booking not found"));
        if (!booking.getUser().getId().equals(user.getId()) &&
            user.getRole().name().equals("USER")) {
            throw new IllegalStateException("Unauthorized");
        }
        return mapToResponse(booking);
    }

    @Transactional(readOnly = true)
    public List<BookingResponseDTO> getAllBookings() {
        return bookingRepository.findAll().stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    private BookingResponseDTO mapToResponse(Booking b) {
        return BookingResponseDTO.builder()
                .id(b.getId())
                .bookingReference(b.getBookingReference())
                .eventTitle(b.getShow().getEvent().getTitle())
                .venueName(b.getShow().getVenue().getName())
                .showTime(b.getShow().getShowTime())
                .seatLabel(b.getSeat().getSeatLabel())
                .totalAmount(b.getTotalAmount())
                .status(b.getStatus())
                .bookedAt(b.getBookedAt())
                .build();
    }
}

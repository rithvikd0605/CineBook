package com.ticketbooking.controller;

import com.ticketbooking.dto.BookingRequestDTO;
import com.ticketbooking.dto.BookingResponseDTO;
import com.ticketbooking.service.BookingService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/bookings")
public class BookingApiController {

    private final BookingService bookingService;

    public BookingApiController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @PostMapping
    public ResponseEntity<BookingResponseDTO> initiateBooking(@Valid @RequestBody BookingRequestDTO request,
                                                              Authentication auth) {
        BookingResponseDTO response = bookingService.initiateBooking(request, auth.getName());
        return ResponseEntity.ok(response);
    }

    @PostMapping("/{id}/pay")
    public ResponseEntity<BookingResponseDTO> simulatePayment(@PathVariable Long id,
                                                               @RequestBody Map<String, String> body,
                                                               Authentication auth) {
        String result = body.getOrDefault("simulateResult", "SUCCESS");
        BookingResponseDTO response = bookingService.processPaymentSimulation(id, result, auth.getName());
        return ResponseEntity.ok(response);
    }

    @PostMapping("/{id}/cancel")
    public ResponseEntity<BookingResponseDTO> cancelBooking(@PathVariable Long id, Authentication auth) {
        BookingResponseDTO response = bookingService.cancelBooking(id, auth.getName());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/my")
    public ResponseEntity<List<BookingResponseDTO>> myBookings(Authentication auth) {
        return ResponseEntity.ok(bookingService.getUserBookings(auth.getName()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<BookingResponseDTO> getBooking(@PathVariable Long id, Authentication auth) {
        return ResponseEntity.ok(bookingService.getBookingById(id, auth.getName()));
    }
}

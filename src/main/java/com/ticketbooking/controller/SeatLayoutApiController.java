package com.ticketbooking.controller;

import com.ticketbooking.dto.SeatLayoutDTO;
import com.ticketbooking.model.Seat;
import com.ticketbooking.service.ShowService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * REST API Controller for Seat Layout
 * Provides seat map data for the booking module (Member 3)
 */
@RestController
@RequestMapping("/api/shows")
public class SeatLayoutApiController {

    private final ShowService showService;

    public SeatLayoutApiController(ShowService showService) {
        this.showService = showService;
    }

    /**
     * Get complete seat layout for a show
     * Used by booking module to display seat selection
     */
    @GetMapping("/{showId}/seats")
    public ResponseEntity<SeatLayoutDTO> getSeatLayout(@PathVariable Long showId) {
        SeatLayoutDTO layout = showService.getCompleteSeatLayout(showId);
        return ResponseEntity.ok(layout);
    }

    /**
     * Get only available seats for a show
     */
    @GetMapping("/{showId}/seats/available")
    public ResponseEntity<List<Seat>> getAvailableSeats(@PathVariable Long showId) {
        List<Seat> availableSeats = showService.getAvailableSeats(showId);
        return ResponseEntity.ok(availableSeats);
    }

    /**
     * Get available seat count
     */
    @GetMapping("/{showId}/seats/count")
    public ResponseEntity<Integer> getAvailableSeatCount(@PathVariable Long showId) {
        int count = showService.getAvailableSeatCount(showId);
        return ResponseEntity.ok(count);
    }
}

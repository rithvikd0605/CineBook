package com.ticketbooking.controller;

import com.ticketbooking.dto.AnalyticsDTO;
import com.ticketbooking.dto.EventDTO;
import com.ticketbooking.dto.ShowDTO;
import com.ticketbooking.model.Event;
import com.ticketbooking.model.Show;
import com.ticketbooking.model.Venue;
import com.ticketbooking.service.AnalyticsService;
import com.ticketbooking.service.EventService;
import com.ticketbooking.service.ShowService;
import com.ticketbooking.service.VenueService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminRestController {

    private final EventService eventService;
    private final VenueService venueService;
    private final ShowService showService;
    private final AnalyticsService analyticsService;

    public AdminRestController(EventService eventService, VenueService venueService,
                                ShowService showService, AnalyticsService analyticsService) {
        this.eventService    = eventService;
        this.venueService    = venueService;
        this.showService     = showService;
        this.analyticsService = analyticsService;
    }

    // ── Analytics ─────────────────────────────────────────────────
    @GetMapping("/analytics")
    public ResponseEntity<AnalyticsDTO> analytics() {
        try {
            return ResponseEntity.ok(analyticsService.getAnalytics());
        } catch (Exception e) {
            return ResponseEntity.ok(new AnalyticsDTO());
        }
    }

    // ── Events ─────────────────────────────────────────────────────
    @GetMapping("/events")
    public ResponseEntity<List<Event>> allEvents() {
        return ResponseEntity.ok(eventService.getAllEvents());
    }

    @PostMapping("/events")
    public ResponseEntity<Event> createEvent(@RequestBody EventDTO dto) {
        return ResponseEntity.ok(eventService.createEvent(dto));
    }

    @PutMapping("/events/{id}")
    public ResponseEntity<Event> updateEvent(@PathVariable Long id, @RequestBody EventDTO dto) {
        return ResponseEntity.ok(eventService.updateEvent(id, dto));
    }

    @DeleteMapping("/events/{id}")
    public ResponseEntity<Void> deleteEvent(@PathVariable Long id) {
        eventService.deleteEvent(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/events/{id}/publish")
    public ResponseEntity<Event> publishEvent(@PathVariable Long id) {
        return ResponseEntity.ok(eventService.publishEvent(id));
    }

    @PostMapping("/events/{id}/cancel")
    public ResponseEntity<Event> cancelEvent(@PathVariable Long id) {
        return ResponseEntity.ok(eventService.cancelEvent(id));
    }

    // ── Venues ─────────────────────────────────────────────────────
    @GetMapping("/venues")
    public ResponseEntity<List<Venue>> allVenues() {
        return ResponseEntity.ok(venueService.getAllVenues());
    }

    @PostMapping("/venues")
    public ResponseEntity<Venue> createVenue(@RequestBody Venue venue) {
        return ResponseEntity.ok(venueService.createVenue(venue));
    }

    @PutMapping("/venues/{id}")
    public ResponseEntity<Venue> updateVenue(@PathVariable Long id, @RequestBody Venue venue) {
        return ResponseEntity.ok(venueService.updateVenue(id, venue));
    }

    @DeleteMapping("/venues/{id}")
    public ResponseEntity<Void> deleteVenue(@PathVariable Long id) {
        venueService.deleteVenue(id);
        return ResponseEntity.noContent().build();
    }

    // ── Shows ───────────────────────────────────────────────────────
    @GetMapping("/shows")
    public ResponseEntity<List<Show>> allShows() {
        return ResponseEntity.ok(showService.getAllShows());
    }

    @PostMapping("/shows")
    public ResponseEntity<Show> createShow(@RequestBody ShowDTO dto) {
        return ResponseEntity.ok(showService.createShow(dto));
    }

    @DeleteMapping("/shows/{id}")
    public ResponseEntity<Void> deleteShow(@PathVariable Long id) {
        showService.deleteShow(id);
        return ResponseEntity.noContent().build();
    }
}

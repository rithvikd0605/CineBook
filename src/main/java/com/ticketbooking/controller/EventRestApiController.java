package com.ticketbooking.controller;

import com.ticketbooking.model.Event;
import com.ticketbooking.model.Show;
import com.ticketbooking.model.enums.EventType;
import com.ticketbooking.service.EventService;
import com.ticketbooking.service.ShowService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/events")
public class EventRestApiController {

    private final EventService eventService;
    private final ShowService showService;

    public EventRestApiController(EventService eventService, ShowService showService) {
        this.eventService = eventService;
        this.showService = showService;
    }

    @GetMapping
    public ResponseEntity<List<Event>> browseEvents(
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String search) {
        if (search != null && !search.isBlank()) {
            return ResponseEntity.ok(eventService.searchPublishedEvents(search));
        }
        if (type != null && !type.isBlank()) {
            try {
                return ResponseEntity.ok(eventService.getPublishedEventsByType(EventType.valueOf(type.toUpperCase())));
            } catch (IllegalArgumentException ignored) {}
        }
        return ResponseEntity.ok(eventService.getPublishedEvents());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Event> getEvent(@PathVariable Long id) {
        return ResponseEntity.ok(eventService.getEventById(id));
    }

    @GetMapping("/{id}/shows")
    public ResponseEntity<List<Show>> getShowsForEvent(@PathVariable Long id) {
        return ResponseEntity.ok(showService.getUpcomingShowsForEvent(id, LocalDateTime.now()));
    }
}

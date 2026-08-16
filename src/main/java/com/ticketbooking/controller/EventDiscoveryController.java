package com.ticketbooking.controller;

import com.ticketbooking.model.Seat;
import com.ticketbooking.model.Show;
import com.ticketbooking.model.enums.EventType;
import com.ticketbooking.service.EventService;
import com.ticketbooking.service.ShowService;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Controller
public class EventDiscoveryController {

    private final EventService eventService;
    private final ShowService showService;

    public EventDiscoveryController(EventService eventService, ShowService showService) {
        this.eventService = eventService;
        this.showService = showService;
    }

    @GetMapping("/events")
    public String browseEvents(@RequestParam(required = false) String type,
                               @RequestParam(required = false) String search,
                               Model model) {
        if (search != null && !search.isBlank()) {
            model.addAttribute("events", eventService.searchPublishedEvents(search));
            model.addAttribute("searchQuery", search);
        } else if (type != null && !type.isBlank()) {
            try {
                EventType et = EventType.valueOf(type.toUpperCase());
                model.addAttribute("events", eventService.getPublishedEventsByType(et));
                model.addAttribute("selectedType", type);
            } catch (IllegalArgumentException e) {
                model.addAttribute("events", eventService.getPublishedEvents());
            }
        } else {
            model.addAttribute("events", eventService.getPublishedEvents());
        }
        model.addAttribute("eventTypes", EventType.values());
        return "events/browse";
    }

    @GetMapping("/events/{id}")
    public String eventDetail(@PathVariable Long id, Model model) {
        model.addAttribute("event", eventService.getEventById(id));
        model.addAttribute("upcomingShows",
                showService.getUpcomingShowsForEvent(id, LocalDateTime.now()));
        return "events/detail";
    }

    @GetMapping("/shows/{id}/seats")
    public String seatLayout(@PathVariable Long id, Model model) {
        try {
            Show show = showService.getShowById(id);
            if (!showService.isShowBookable(show)) {
                model.addAttribute("error", "This show is not available for booking.");
                return "error";
            }
            List<Seat> seats = showService.getSeatLayoutForShow(id);

            // Group seats by row number for grid rendering
            Map<Integer, List<Seat>> seatsByRow = seats.stream()
                    .collect(Collectors.groupingBy(Seat::getRowNumber,
                             TreeMap::new, Collectors.toList()));
            // Sort each row by seat number
            seatsByRow.values().forEach(list ->
                    list.sort(Comparator.comparingInt(Seat::getSeatNumber)));

            model.addAttribute("show", show);
            model.addAttribute("seats", seats);
            model.addAttribute("seatsByRow", seatsByRow);
            return "events/seat-layout";
        } catch (Exception e) {
            model.addAttribute("error", "Error loading seat layout: " + e.getMessage());
            return "error";
        }
    }
}

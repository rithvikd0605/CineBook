package com.ticketbooking.controller;

import com.ticketbooking.dto.ShowDTO;
import com.ticketbooking.model.Event;
import com.ticketbooking.model.Venue;
import com.ticketbooking.model.enums.ShowStatus;
import com.ticketbooking.service.EventService;
import com.ticketbooking.service.ShowService;
import com.ticketbooking.service.VenueService;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;

import java.util.Collections;
import java.util.List;

@Controller
@RequestMapping("/admin/shows")
public class AdminShowController {

    private final ShowService showService;
    private final EventService eventService;
    private final VenueService venueService;

    public AdminShowController(ShowService showService, EventService eventService,
                               VenueService venueService) {
        this.showService = showService;
        this.eventService = eventService;
        this.venueService = venueService;
    }

    @GetMapping
    public String listShows(Model model) {
        try {
            model.addAttribute("shows", showService.getAllShows());
        } catch (Exception e) {
            model.addAttribute("shows", Collections.emptyList());
            model.addAttribute("error", "Error loading shows: " + e.getMessage());
        }
        return "admin/shows/list";
    }

    @GetMapping("/create")
    public String showCreateForm(Model model) {
        try {
            List<Event> events = eventService.getAllEvents();
            List<Venue> venues = venueService.getAllVenues();
            model.addAttribute("showDTO", new ShowDTO());
            model.addAttribute("events", events);
            model.addAttribute("venues", venues);
            model.addAttribute("showStatuses", ShowStatus.values());
        } catch (Exception e) {
            model.addAttribute("showDTO", new ShowDTO());
            model.addAttribute("events", Collections.emptyList());
            model.addAttribute("venues", Collections.emptyList());
            model.addAttribute("showStatuses", ShowStatus.values());
            model.addAttribute("error", "Error loading form data: " + e.getMessage());
            e.printStackTrace();
        }
        return "admin/shows/create";
    }

    @PostMapping("/create")
    public String createShow(@ModelAttribute ShowDTO showDTO) {
        showService.createShow(showDTO);
        return "redirect:/admin/shows";
    }

    @GetMapping("/{id}/edit")
    public String showEditForm(@PathVariable Long id, Model model) {
        ShowDTO showDTO = mapToDTO(showService.getShowById(id));
        model.addAttribute("showDTO", showDTO);
        model.addAttribute("events", eventService.getAllEvents());
        model.addAttribute("venues", venueService.getAllVenues());
        model.addAttribute("showStatuses", ShowStatus.values());
        return "admin/shows/edit";
    }

    @PostMapping("/{id}/edit")
    public String updateShow(@PathVariable Long id, @ModelAttribute ShowDTO showDTO) {
        showService.updateShow(id, showDTO);
        return "redirect:/admin/shows";
    }

    @PostMapping("/{id}/delete")
    public String deleteShow(@PathVariable Long id) {
        showService.deleteShow(id);
        return "redirect:/admin/shows";
    }

    private ShowDTO mapToDTO(com.ticketbooking.model.Show show) {
        return ShowDTO.builder()
                .id(show.getId())
                .eventId(show.getEvent() != null ? show.getEvent().getId() : null)
                .venueId(show.getVenue() != null ? show.getVenue().getId() : null)
                .showTime(show.getShowTime())
                .basePrice(show.getBasePrice())
                .availableSeats(show.getAvailableSeats())
                .status(show.getStatus())
                .build();
    }
}

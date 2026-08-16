package com.ticketbooking.controller;

import com.ticketbooking.dto.BookingRequestDTO;
import com.ticketbooking.dto.BookingResponseDTO;
import com.ticketbooking.service.BookingService;
import com.ticketbooking.service.ShowService;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

@Controller
@RequestMapping("/bookings")
public class BookingController {

    private final BookingService bookingService;
    private final ShowService showService;

    public BookingController(BookingService bookingService, ShowService showService) {
        this.bookingService = bookingService;
        this.showService = showService;
    }

    @GetMapping
    public String myBookings(Authentication auth, Model model) {
        model.addAttribute("bookings", bookingService.getUserBookings(auth.getName()));
        return "booking/my-bookings";
    }

    @PostMapping("/book")
    public String bookSeat(@RequestParam Long showId, @RequestParam Long seatId,
                           Authentication auth, RedirectAttributes redirectAttributes) {
        try {
            BookingRequestDTO req = new BookingRequestDTO();
            req.setShowId(showId);
            req.setSeatId(seatId);
            BookingResponseDTO booking = bookingService.initiateBooking(req, auth.getName());
            redirectAttributes.addFlashAttribute("success",
                "Booking initiated! Reference: " + booking.getBookingReference() +
                ". Processing payment...");
            return "redirect:/bookings/" + booking.getId();
        } catch (Exception e) {
            redirectAttributes.addFlashAttribute("error", e.getMessage());
            return "redirect:/shows/" + showId + "/seats";
        }
    }

    @GetMapping("/{id}")
    public String bookingDetail(@PathVariable Long id, Authentication auth, Model model) {
        BookingResponseDTO booking = bookingService.getBookingById(id, auth.getName());
        model.addAttribute("booking", booking);
        return "booking/booking-detail";
    }

    @PostMapping("/{id}/cancel")
    public String cancelBooking(@PathVariable Long id, Authentication auth,
                                RedirectAttributes redirectAttributes) {
        try {
            bookingService.cancelBooking(id, auth.getName());
            redirectAttributes.addFlashAttribute("success", "Booking cancelled successfully.");
        } catch (Exception e) {
            redirectAttributes.addFlashAttribute("error", e.getMessage());
        }
        return "redirect:/bookings";
    }
}

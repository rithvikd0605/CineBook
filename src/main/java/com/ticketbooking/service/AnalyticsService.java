package com.ticketbooking.service;

import com.ticketbooking.dto.AnalyticsDTO;
import com.ticketbooking.model.enums.BookingStatus;
import com.ticketbooking.model.enums.EventStatus;
import com.ticketbooking.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.*;

@Service
@Transactional(readOnly = true)
public class AnalyticsService {

    private final EventRepository eventRepository;
    private final ShowRepository showRepository;
    private final VenueRepository venueRepository;
    private final SeatRepository seatRepository;
    private final BookingRepository bookingRepository;

    public AnalyticsService(EventRepository eventRepository, ShowRepository showRepository,
                            VenueRepository venueRepository, SeatRepository seatRepository,
                            BookingRepository bookingRepository) {
        this.eventRepository = eventRepository;
        this.showRepository = showRepository;
        this.venueRepository = venueRepository;
        this.seatRepository = seatRepository;
        this.bookingRepository = bookingRepository;
    }

    public AnalyticsDTO getAnalytics() {
        AnalyticsDTO dto = new AnalyticsDTO();
        dto.setTotalVenues(venueRepository.count());
        dto.setTotalEvents(eventRepository.count());
        dto.setTotalShows(showRepository.count());
        dto.setTotalSeats(seatRepository.count());
        dto.setPublishedEvents(eventRepository.findByStatus(EventStatus.PUBLISHED).size());
        dto.setDraftEvents(eventRepository.findByStatus(EventStatus.DRAFT).size());
        dto.setCancelledEvents(eventRepository.findByStatus(EventStatus.CANCELLED).size());
        dto.setTotalBookings(bookingRepository.count());
        dto.setConfirmedBookings(bookingRepository.countByStatus(BookingStatus.CONFIRMED));
        dto.setPendingBookings(bookingRepository.countByStatus(BookingStatus.PENDING));
        dto.setCancelledBookings(bookingRepository.countByStatus(BookingStatus.CANCELLED));

        try {
            BigDecimal rev = bookingRepository.getTotalRevenue();
            dto.setTotalRevenue(rev != null ? rev : BigDecimal.ZERO);
        } catch (Exception e) {
            dto.setTotalRevenue(BigDecimal.ZERO);
        }

        // Top events
        try {
            List<Object[]> rows = bookingRepository.getTopEventsByBookings();
            List<Map<String, Object>> topEvents = new ArrayList<>();
            for (Object[] row : rows) {
                Map<String, Object> m = new LinkedHashMap<>();
                m.put("eventId", row[0]);
                m.put("eventTitle", row[1]);
                m.put("bookingCount", row[2]);
                topEvents.add(m);
            }
            dto.setTopEvents(topEvents);
        } catch (Exception e) {
            dto.setTopEvents(Collections.emptyList());
        }

        return dto;
    }
}

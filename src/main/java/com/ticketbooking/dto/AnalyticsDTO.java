package com.ticketbooking.dto;

import lombok.Data;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Data
public class AnalyticsDTO {
    private long totalVenues;
    private long totalEvents;
    private long totalShows;
    private long totalSeats;
    private long publishedEvents;
    private long draftEvents;
    private long cancelledEvents;
    private long totalBookings;
    private long confirmedBookings;
    private long pendingBookings;
    private long cancelledBookings;
    private BigDecimal totalRevenue;
    private List<Map<String, Object>> topEvents;
    private List<Map<String, Object>> recentBookings;
}

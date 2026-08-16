package com.ticketbooking.dto;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Data @Builder
public class SeatLayoutDTO {
    private Long showId;
    private LocalDateTime showTime;
    private BigDecimal basePrice;
    private Long eventId;
    private String eventTitle;
    private String eventType;
    private Long venueId;
    private String venueName;
    private String venueCity;
    private Integer totalRows;
    private Integer seatsPerRow;
    private Integer totalCapacity;
    private Integer availableSeats;
    private Integer bookedSeats;
    private Integer lockedSeats;
    private Map<Integer, List<SeatDTO>> seatsByRow;
    private List<SeatDTO> allSeats;
}

package com.ticketbooking.dto;

import com.ticketbooking.model.enums.SeatStatus;
import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;

@Data @Builder
public class SeatDTO {
    private Long id;
    private Long showId;
    private Long venueId;
    private Integer rowNumber;
    private Integer seatNumber;
    private String seatLabel;
    private SeatStatus status;
    private BigDecimal price;
    private String seatTier;   // RECLINER | PREMIUM | REGULAR
}

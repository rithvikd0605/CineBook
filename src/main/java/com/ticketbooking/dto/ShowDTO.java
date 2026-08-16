package com.ticketbooking.dto;

import com.ticketbooking.model.enums.ShowStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class ShowDTO {
    private Long id;
    private Long eventId;
    private Long venueId;
    private LocalDateTime showTime;
    private BigDecimal basePrice;
    private Integer availableSeats;
    private ShowStatus status;
}

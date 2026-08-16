package com.ticketbooking.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class BookingRequestDTO {
    @NotNull(message = "Show ID is required")
    private Long showId;
    @NotNull(message = "Seat ID is required")
    private Long seatId;
}

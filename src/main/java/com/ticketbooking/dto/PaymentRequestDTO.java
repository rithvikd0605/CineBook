package com.ticketbooking.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class PaymentRequestDTO {
    @NotNull
    private Long bookingId;
    // simulate: "SUCCESS" or "FAILURE"
    private String simulateResult;
}

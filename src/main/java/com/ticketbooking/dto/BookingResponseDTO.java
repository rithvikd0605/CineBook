package com.ticketbooking.dto;

import com.ticketbooking.model.enums.BookingStatus;
import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data @Builder
public class BookingResponseDTO {
    private Long id;
    private String bookingReference;
    private String eventTitle;
    private String venueName;
    private LocalDateTime showTime;
    private String seatLabel;
    private BigDecimal totalAmount;
    private BookingStatus status;
    private LocalDateTime bookedAt;
    private String paymentTransactionId;
}

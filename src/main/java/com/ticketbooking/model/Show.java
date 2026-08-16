package com.ticketbooking.model;

import com.ticketbooking.model.enums.ShowStatus;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "show_times")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Show {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "event_id")
    private Event event;

    @ManyToOne
    @JoinColumn(name = "venue_id")
    private Venue venue;

    private LocalDateTime showTime;
    private BigDecimal basePrice;
    private Integer availableSeats;

    @Enumerated(EnumType.STRING)
    private ShowStatus status;

    private LocalDateTime createdAt;

    @PrePersist
    public void prePersist() {
        applyDefaultStatus();
        if (this.createdAt == null) this.createdAt = LocalDateTime.now();
    }

    @PreUpdate
    @PostLoad
    public void applyDefaultStatus() {
        if (this.status == null) this.status = ShowStatus.SCHEDULED;
    }
}

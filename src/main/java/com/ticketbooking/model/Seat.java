package com.ticketbooking.model;

import com.ticketbooking.model.enums.SeatStatus;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

@Entity
@Table(name = "seats")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Seat {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "show_id")
    private Show show;

    @ManyToOne
    @JoinColumn(name = "venue_id")
    private Venue venue;

    @Column(name = "seat_row")
    private Integer rowNumber;
    
    @Column(name = "seat_number")
    private Integer seatNumber;
    
    @Column(name = "seat_label")
    private String seatLabel;

    @Enumerated(EnumType.STRING)
    @Column(name = "seat_status")
    private SeatStatus status;

    private BigDecimal price;
}

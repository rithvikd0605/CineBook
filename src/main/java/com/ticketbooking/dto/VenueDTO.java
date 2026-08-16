package com.ticketbooking.dto;
import lombok.Data;
@Data
public class VenueDTO {
    private String name;
    private String city;
    private String address;
    private Integer totalRows;
    private Integer seatsPerRow;
}

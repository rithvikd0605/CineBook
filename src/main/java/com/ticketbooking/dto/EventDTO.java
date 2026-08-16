package com.ticketbooking.dto;

import com.ticketbooking.model.enums.EventType;
import lombok.Data;

@Data
public class EventDTO {
    private String title;
    private String description;
    private EventType eventType;
    private Integer durationMins;
    private String language;
    private String genre;
    private String posterUrl;
}

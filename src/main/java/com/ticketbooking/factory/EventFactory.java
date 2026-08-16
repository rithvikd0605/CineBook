package com.ticketbooking.factory;

import com.ticketbooking.model.Event;
import com.ticketbooking.model.enums.EventType;

public class EventFactory {
    public static Event createEvent(EventType type, String title, String description,
                                    Integer durationMins, String language, String genre) {
        return Event.builder()
                .title(title)
                .description(description)
                .eventType(type != null ? type : EventType.MOVIE)
                .durationMins(durationMins)
                .language(language)
                .genre(genre)
                .build();
    }
}

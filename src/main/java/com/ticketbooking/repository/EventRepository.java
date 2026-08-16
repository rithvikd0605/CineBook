package com.ticketbooking.repository;

import com.ticketbooking.model.Event;
import com.ticketbooking.model.enums.EventStatus;
import com.ticketbooking.model.enums.EventType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface EventRepository extends JpaRepository<Event, Long> {
    List<Event> findByStatus(EventStatus status);
    List<Event> findByEventType(EventType eventType);
    List<Event> findByTitleContainingIgnoreCase(String title);
    
    // For event discovery
    List<Event> findByStatusAndEventType(EventStatus status, EventType eventType);
    List<Event> findByStatusAndTitleContainingIgnoreCase(EventStatus status, String title);
    List<Event> findByStatusOrderByCreatedAtDesc(EventStatus status);
}

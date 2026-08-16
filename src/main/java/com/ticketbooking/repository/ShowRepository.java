package com.ticketbooking.repository;

import com.ticketbooking.model.Show;
import com.ticketbooking.model.enums.ShowStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface ShowRepository extends JpaRepository<Show, Long> {
    List<Show> findByEventId(Long eventId);
    List<Show> findByVenueId(Long venueId);
    List<Show> findByEventIdAndShowTimeAfterOrderByShowTimeAsc(Long eventId, LocalDateTime dateTime);
    List<Show> findByEventIdAndStatusAndShowTimeAfterOrderByShowTimeAsc(Long eventId, ShowStatus status, LocalDateTime dateTime);
}

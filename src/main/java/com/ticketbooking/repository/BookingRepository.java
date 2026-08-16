package com.ticketbooking.repository;

import com.ticketbooking.model.Booking;
import com.ticketbooking.model.enums.BookingStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {
    List<Booking> findByUserId(Long userId);
    List<Booking> findByShowId(Long showId);
    List<Booking> findByUserIdOrderByBookedAtDesc(Long userId);
    Optional<Booking> findByBookingReference(String bookingReference);
    List<Booking> findByStatus(BookingStatus status);
    List<Booking> findByUserIdAndStatus(Long userId, BookingStatus status);

    @Query("SELECT COALESCE(SUM(b.totalAmount), 0) FROM Booking b WHERE b.status = 'CONFIRMED'")
    BigDecimal getTotalRevenue();

    @Query("SELECT b.show.event.id, b.show.event.title, COUNT(b) as bookingCount FROM Booking b " +
           "WHERE b.status = 'CONFIRMED' GROUP BY b.show.event.id, b.show.event.title ORDER BY bookingCount DESC")
    List<Object[]> getTopEventsByBookings();

    @Query("SELECT COUNT(b) FROM Booking b WHERE b.status = :status")
    long countByStatus(@Param("status") BookingStatus status);

    boolean existsBySeatIdAndStatus(Long seatId, BookingStatus status);
}

package com.ticketbooking.service;

import com.ticketbooking.dto.SeatDTO;
import com.ticketbooking.dto.SeatLayoutDTO;
import com.ticketbooking.dto.ShowDTO;
import com.ticketbooking.exception.EventNotFoundException;
import com.ticketbooking.exception.ShowNotFoundException;
import com.ticketbooking.exception.VenueNotFoundException;
import com.ticketbooking.model.Event;
import com.ticketbooking.model.Seat;
import com.ticketbooking.model.Show;
import com.ticketbooking.model.Venue;
import com.ticketbooking.model.enums.SeatStatus;
import com.ticketbooking.model.enums.EventStatus;
import com.ticketbooking.model.enums.ShowStatus;
import com.ticketbooking.repository.EventRepository;
import com.ticketbooking.repository.SeatRepository;
import com.ticketbooking.repository.ShowRepository;
import com.ticketbooking.repository.VenueRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@Transactional
public class ShowService {

    private final ShowRepository showRepository;
    private final SeatRepository seatRepository;
    private final EventRepository eventRepository;
    private final VenueRepository venueRepository;

    public ShowService(ShowRepository showRepository, SeatRepository seatRepository,
                       EventRepository eventRepository, VenueRepository venueRepository) {
        this.showRepository = showRepository;
        this.seatRepository = seatRepository;
        this.eventRepository = eventRepository;
        this.venueRepository = venueRepository;
    }

    @Transactional(readOnly = true)
    public List<Show> getAllShows() {
        return showRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Show getShowById(Long id) {
        return showRepository.findById(id)
                .orElseThrow(() -> new ShowNotFoundException(id));
    }

    public Show createShow(ShowDTO dto) {
        Event event = eventRepository.findById(dto.getEventId())
                .orElseThrow(() -> new EventNotFoundException(dto.getEventId()));
        Venue venue = venueRepository.findById(dto.getVenueId())
                .orElseThrow(() -> new VenueNotFoundException(dto.getVenueId()));

        Show show = Show.builder()
                .event(event)
                .venue(venue)
                .showTime(dto.getShowTime())
                .basePrice(dto.getBasePrice())
                .availableSeats(venue.getTotalCapacity())
                .status(dto.getStatus() != null ? dto.getStatus() : ShowStatus.SCHEDULED)
                .build();

        Show savedShow = showRepository.save(show);
        generateSeatsForShow(savedShow);
        return savedShow;
    }

    public Show updateShow(Long id, ShowDTO dto) {
        Show existing = getShowById(id);
        Event event = eventRepository.findById(dto.getEventId())
                .orElseThrow(() -> new EventNotFoundException(dto.getEventId()));
        Venue venue = venueRepository.findById(dto.getVenueId())
                .orElseThrow(() -> new VenueNotFoundException(dto.getVenueId()));

        existing.setEvent(event);
        existing.setVenue(venue);
        existing.setShowTime(dto.getShowTime());
        existing.setBasePrice(dto.getBasePrice());
        existing.setStatus(dto.getStatus() != null ? dto.getStatus() : existing.getStatus());
        return showRepository.save(existing);
    }

    public void deleteShow(Long id) {
        // Check if show has any booked seats
        List<Seat> bookedSeats = seatRepository.findByShowIdAndStatus(id, SeatStatus.BOOKED);
        if (!bookedSeats.isEmpty()) {
            throw new IllegalStateException("Cannot delete show: it has booked seats.");
        }
        seatRepository.deleteByShowId(id);
        showRepository.deleteById(id);
    }

    /**
     * Generate seats for a show based on venue layout
     */
    /**
     * Tier pricing:
     *  Row 1..20% of rows → RECLINER  (2.0× base)
     *  Row 21%..50%        → PREMIUM  (1.5× base)
     *  Rest                → REGULAR  (1.0× base)
     */
    public void generateSeatsForShow(Show show) {
        Venue venue = show.getVenue();
        int totalRows = venue.getTotalRows();
        List<Seat> seats = new ArrayList<>();

        for (int row = 1; row <= totalRows; row++) {
            java.math.BigDecimal rowPrice;
            if (row <= Math.max(1, (int) Math.ceil(totalRows * 0.20))) {
                rowPrice = show.getBasePrice().multiply(new java.math.BigDecimal("2.0"));
            } else if (row <= Math.max(2, (int) Math.ceil(totalRows * 0.50))) {
                rowPrice = show.getBasePrice().multiply(new java.math.BigDecimal("1.5"));
            } else {
                rowPrice = show.getBasePrice();
            }

            for (int seatNum = 1; seatNum <= venue.getSeatsPerRow(); seatNum++) {
                String label = (char) ('A' + row - 1) + String.valueOf(seatNum);
                Seat seat = Seat.builder()
                        .show(show)
                        .venue(venue)
                        .rowNumber(row)
                        .seatNumber(seatNum)
                        .seatLabel(label)
                        .status(SeatStatus.AVAILABLE)
                        .price(rowPrice)
                        .build();
                seats.add(seat);
            }
        }
        seatRepository.saveAll(seats);
    }

    @Transactional(readOnly = true)
    public List<Show> getUpcomingShowsForEvent(Long eventId, LocalDateTime after) {
        return showRepository.findByEventIdAndShowTimeAfterOrderByShowTimeAsc(eventId, after);
    }

    @Transactional(readOnly = true)
    public List<Show> getBookableShowsForEvent(Long eventId, LocalDateTime after) {
        return showRepository.findByEventIdAndStatusAndShowTimeAfterOrderByShowTimeAsc(
                eventId, ShowStatus.SCHEDULED, after);
    }

    /**
     * Get seat layout for a show - basic list
     */
    @Transactional(readOnly = true)
    public List<Seat> getSeatLayoutForShow(Long showId) {
        return seatRepository.findByShowId(showId);
    }

    /**
     * Get complete seat layout with all details - for booking module (Member 3)
     */
    @Transactional(readOnly = true)
    public SeatLayoutDTO getCompleteSeatLayout(Long showId) {
        Show show = getShowById(showId);
        List<Seat> seats = seatRepository.findByShowId(showId);
        
        // Convert seats to DTOs
        List<SeatDTO> seatDTOs = seats.stream()
                .map(this::convertToSeatDTO)
                .collect(Collectors.toList());
        
        // Group by row
        Map<Integer, List<SeatDTO>> seatsByRow = seatDTOs.stream()
                .collect(Collectors.groupingBy(SeatDTO::getRowNumber));
        
        // Count by status
        long available = seats.stream().filter(s -> s.getStatus() == SeatStatus.AVAILABLE).count();
        long booked = seats.stream().filter(s -> s.getStatus() == SeatStatus.BOOKED).count();
        long locked = seats.stream().filter(s -> s.getStatus() == SeatStatus.LOCKED).count();
        
        Venue venue = show.getVenue();
        Event event = show.getEvent();
        
        return SeatLayoutDTO.builder()
                .showId(show.getId())
                .showTime(show.getShowTime())
                .basePrice(show.getBasePrice())
                .eventId(event.getId())
                .eventTitle(event.getTitle())
                .eventType(event.getEventType().name())
                .venueId(venue.getId())
                .venueName(venue.getName())
                .venueCity(venue.getCity())
                .totalRows(venue.getTotalRows())
                .seatsPerRow(venue.getSeatsPerRow())
                .totalCapacity(venue.getTotalCapacity())
                .availableSeats((int) available)
                .bookedSeats((int) booked)
                .lockedSeats((int) locked)
                .seatsByRow(seatsByRow)
                .allSeats(seatDTOs)
                .build();
    }

    /**
     * Get available seats for a show
     */
    @Transactional(readOnly = true)
    public List<Seat> getAvailableSeats(Long showId) {
        return seatRepository.findByShowIdAndStatus(showId, SeatStatus.AVAILABLE);
    }

    /**
     * Get seat availability count for a show
     */
    @Transactional(readOnly = true)
    public int getAvailableSeatCount(Long showId) {
        return seatRepository.findByShowIdAndStatus(showId, SeatStatus.AVAILABLE).size();
    }

    /**
     * Update available seats count on the show
     */
    public void updateAvailableSeatsCount(Long showId) {
        Show show = getShowById(showId);
        int availableCount = getAvailableSeatCount(showId);
        show.setAvailableSeats(availableCount);
        if (availableCount == 0 && show.getStatus() == ShowStatus.SCHEDULED) {
            show.setStatus(ShowStatus.SOLD_OUT);
        } else if (availableCount > 0 && show.getStatus() == ShowStatus.SOLD_OUT) {
            show.setStatus(ShowStatus.SCHEDULED);
        }
        showRepository.save(show);
    }

    @Transactional(readOnly = true)
    public boolean isShowBookable(Show show) {
        return show != null
                && show.getEvent() != null
                && show.getEvent().getStatus() == EventStatus.PUBLISHED
                && (show.getStatus() == null || show.getStatus() == ShowStatus.SCHEDULED)
                && (show.getAvailableSeats() == null || show.getAvailableSeats() > 0);
    }

    private String getSeatTier(int rowNumber, int totalRows) {
        if (rowNumber <= Math.max(1, (int) Math.ceil(totalRows * 0.20))) return "RECLINER";
        if (rowNumber <= Math.max(2, (int) Math.ceil(totalRows * 0.50))) return "PREMIUM";
        return "REGULAR";
    }

    private SeatDTO convertToSeatDTO(Seat seat) {
        int totalRows = seat.getVenue() != null ? seat.getVenue().getTotalRows() : 10;
        return SeatDTO.builder()
                .id(seat.getId())
                .showId(seat.getShow().getId())
                .venueId(seat.getVenue().getId())
                .rowNumber(seat.getRowNumber())
                .seatNumber(seat.getSeatNumber())
                .seatLabel(seat.getSeatLabel())
                .status(seat.getStatus())
                .price(seat.getPrice())
                .seatTier(getSeatTier(seat.getRowNumber(), totalRows))
                .build();
    }

    @Transactional(readOnly = true)
    public List<Show> getShowsByVenue(Long venueId) {
        return showRepository.findByVenueId(venueId);
    }

    @Transactional(readOnly = true)
    public List<Show> getShowsByEvent(Long eventId) {
        return showRepository.findByEventId(eventId);
    }
}

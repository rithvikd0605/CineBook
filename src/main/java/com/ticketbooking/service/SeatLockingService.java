package com.ticketbooking.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;

/**
 * Redis-based seat locking to prevent double booking.
 * A seat lock is held for 10 minutes while user completes payment.
 */
@Service
public class SeatLockingService {

    private static final Logger log = LoggerFactory.getLogger(SeatLockingService.class);
    private static final Duration LOCK_TTL = Duration.ofMinutes(10);
    private static final String LOCK_PREFIX = "seat:lock:";

    private final RedisTemplate<String, String> redisTemplate;

    public SeatLockingService(RedisTemplate<String, String> redisTemplate) {
        this.redisTemplate = redisTemplate;
    }

    private String lockKey(Long seatId) {
        return LOCK_PREFIX + seatId;
    }

    /**
     * Atomically acquire lock on a seat for a given user.
     * Returns true if lock acquired, false if seat is already locked.
     */
    public boolean acquireLock(Long seatId, Long userId) {
        String key = lockKey(seatId);
        Boolean acquired = redisTemplate.opsForValue()
                .setIfAbsent(key, String.valueOf(userId), LOCK_TTL);
        if (Boolean.TRUE.equals(acquired)) {
            log.info("Seat lock acquired: seatId={} userId={}", seatId, userId);
            return true;
        }
        log.warn("Failed to acquire seat lock: seatId={} userId={}", seatId, userId);
        return false;
    }

    /**
     * Release the lock only if the same user holds it.
     */
    public void releaseLock(Long seatId, Long userId) {
        String key = lockKey(seatId);
        String holder = redisTemplate.opsForValue().get(key);
        if (String.valueOf(userId).equals(holder)) {
            redisTemplate.delete(key);
            log.info("Seat lock released: seatId={} userId={}", seatId, userId);
        }
    }

    /**
     * Force-release lock (for admin or after booking confirmed/cancelled).
     */
    public void forceReleaseLock(Long seatId) {
        redisTemplate.delete(lockKey(seatId));
        log.info("Seat lock force-released: seatId={}", seatId);
    }

    public boolean isSeatLocked(Long seatId) {
        return Boolean.TRUE.equals(redisTemplate.hasKey(lockKey(seatId)));
    }

    public Long getLockHolder(Long seatId) {
        String val = redisTemplate.opsForValue().get(lockKey(seatId));
        return val != null ? Long.valueOf(val) : null;
    }
}

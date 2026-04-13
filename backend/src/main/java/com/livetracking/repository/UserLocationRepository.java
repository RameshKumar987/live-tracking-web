package com.livetracking.repository;

import com.livetracking.entity.UserLocation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserLocationRepository extends JpaRepository<UserLocation, Long> {
    
    /**
     * Finds the most recent location for a specific user.
     * @param userId the unique identifier of the user
     * @return the latest UserLocation if found
     */
    Optional<UserLocation> findTopByUserIdOrderByTimestampDesc(String userId);

    /**
     * Custom query to get a list of unique user IDs and their latest activity timestamp.
     */
    @org.springframework.data.jpa.repository.Query("SELECT u.userId, MAX(u.timestamp) as lastSeen FROM UserLocation u GROUP BY u.userId ORDER BY lastSeen DESC")
    java.util.List<Object[]> findAllActiveUsers();
}

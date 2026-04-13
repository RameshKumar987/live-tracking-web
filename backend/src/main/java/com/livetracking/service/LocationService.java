package com.livetracking.service;

import com.livetracking.entity.UserLocation;
import com.livetracking.repository.UserLocationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.livetracking.controller.LocationController.UserSummary;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class LocationService {

    private final UserLocationRepository repository;
    private final SimpMessagingTemplate messagingTemplate;

    /**
     * Updates the user's location, saves it to the database, 
     * and broadcasts the update via WebSocket.
     */
    @Transactional
    public UserLocation updateLocation(String userId, Double latitude, Double longitude) {
        UserLocation location = UserLocation.builder()
                .userId(userId)
                .latitude(latitude)
                .longitude(longitude)
                .timestamp(LocalDateTime.now())
                .build();

        UserLocation savedLocation = repository.save(location);

        // Broadcast to WebSocket topic: /topic/location/{userId}
        messagingTemplate.convertAndSend("/topic/location/" + userId, savedLocation);

        return savedLocation;
    }

    /**
     * Fetches the latest location for a user.
     */
    public Optional<UserLocation> getLatestLocation(String userId) {
        return repository.findTopByUserIdOrderByTimestampDesc(userId);
    }

    /**
     * Fetches all unique users and their last seen timestamp.
     */
    public List<UserSummary> getAllActiveUsers() {
        return repository.findAllActiveUsers().stream()
                .map(obj -> new UserSummary((String) obj[0], (LocalDateTime) obj[1]))
                .collect(Collectors.toList());
    }
}

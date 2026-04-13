package com.livetracking.controller;

import com.livetracking.entity.UserLocation;
import com.livetracking.service.LocationService;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

@RestController
@RequestMapping("/api/location")
@RequiredArgsConstructor
public class LocationController {

    private final LocationService locationService;

    /**
     * POST /api/location/update
     * Receives location update from the frontend.
     */
    @PostMapping("/update")
    public ResponseEntity<UserLocation> updateLocation(@RequestBody LocationUpdateRequest request) {
        UserLocation updated = locationService.updateLocation(
                request.getUserId(),
                request.getLatitude(),
                request.getLongitude()
        );
        return ResponseEntity.ok(updated);
    }

    /**
     * GET /api/location/{userId}
     * Fetches historical latest location for a specific user ID.
     */
    @GetMapping("/{userId}")
    public ResponseEntity<UserLocation> getLatestLocation(@PathVariable String userId) {
        Optional<UserLocation> location = locationService.getLatestLocation(userId);
        return location.map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    /**
     * GET /api/location/users
     * Returns a list of all unique users and their last seen timestamp.
     */
    @GetMapping("/users")
    public ResponseEntity<java.util.List<UserSummary>> getAllUsers() {
        return ResponseEntity.ok(locationService.getAllActiveUsers());
    }

    @Data
    public static class LocationUpdateRequest {
        private String userId;
        private Double latitude;
        private Double longitude;
    }

    @Data
    @lombok.AllArgsConstructor
    public static class UserSummary {
        private String userId;
        private java.time.LocalDateTime lastSeen;
    }
}

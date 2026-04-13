const urlParams = new URLSearchParams(window.location.search);
const userId = urlParams.get('userId');

if (!userId) {
    alert('No userId found in URL! Usage: track.html?userId=YOUR_ID');
    window.location.href = '/index.html';
}

document.getElementById('user-display').innerText = `ID: ${userId}`;

// Initialize Leaflet Map
const map = L.map('map').setView([0, 0], 2);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors'
}).addTo(map);

let marker = null;
let lastUpdateTimestamp = 0;

function updateMarker(lat, lng, timestamp) {
    const pos = [lat, lng];
    lastUpdateTimestamp = Date.now();
    document.getElementById('last-updated').innerText = new Date(timestamp).toLocaleTimeString();
    document.getElementById('offline-warning').style.display = 'none';

    if (marker) {
        marker.setLatLng(pos);
    } else {
        marker = L.marker(pos).addTo(map);
        map.setView(pos, 15);
    }
    
    // Smoothly pan to new location
    map.panTo(pos);
}

// 1. Fetch Latest Location via REST (for initial load)
fetch(`/api/location/${userId}`)
    .then(response => {
        if(response.ok) return response.json();
        throw new Error('User location not found');
    })
    .then(data => {
        updateMarker(data.latitude, data.longitude, data.timestamp);
        document.getElementById('status-display').innerText = 'Connected';
        document.getElementById('status-display').className = 'status-badge status-active';
    })
    .catch(err => {
        console.log('Initial location fetch failed:', err.message);
    });

// 2. Connect via WebSocket for Real-time Updates
const socket = new SockJS('/ws');
const stompClient = Stomp.over(socket);
stompClient.debug = null; // Disable debug logging in console

stompClient.connect({}, (frame) => {
    document.getElementById('status-display').innerText = 'Live';
    document.getElementById('status-display').className = 'status-badge status-active';

    stompClient.subscribe(`/topic/location/${userId}`, (message) => {
        const data = JSON.parse(message.body);
        updateMarker(data.latitude, data.longitude, data.timestamp);
    });
}, (error) => {
    console.error('WebSocket Error:', error);
    document.getElementById('status-display').innerText = 'Disconnected';
    document.getElementById('status-display').className = 'status-badge status-stopped';
});

// 3. Offline Detection (Constraint 8)
setInterval(() => {
    if (lastUpdateTimestamp > 0 && (Date.now() - lastUpdateTimestamp > 30000)) {
        document.getElementById('offline-warning').style.display = 'block';
    }
}, 5000);

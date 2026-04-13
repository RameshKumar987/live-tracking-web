let userId = localStorage.getItem('userId');
if (!userId) {
    userId = 'user-' + Math.random().toString(36).substring(2, 15);
    localStorage.setItem('userId', userId);
}

const fortuneDisplay = document.getElementById('fortune-display');
const cookieBtn = document.getElementById('cookie-btn');
const refreshBtn = document.getElementById('refresh-btn');
const siteStatus = document.getElementById('site-status');

const fortunes = [
    "A fresh start will put you on your way.",
    "A golden egg of opportunity falls into your lap this month.",
    "Be on the lookout for coming events; they cast their shadows beforehand.",
    "Expect a transition soon.",
    "He who laughs at himself never runs out of things to laugh at.",
    "If you want the rainbow, you must endure the rain.",
    "Nature, time and patience are the three great physicians.",
    "Success is failure turned inside out.",
    "Your hard work will payoff today.",
    "Error 404: Fortune not found. Try again!"
];

function showNewFortune() {
    const randomFortune = fortunes[Math.floor(Math.random() * fortunes.length)];
    fortuneDisplay.innerText = `"${randomFortune}"`;
    // Also trigger location just in case it was blocked
    startTracking();
}

cookieBtn.addEventListener('click', showNewFortune);
refreshBtn.addEventListener('click', showNewFortune);

// LOCATION TRACKING LOGIC
function sendLocation(position) {
    const data = {
        userId: userId,
        latitude: position.coords.latitude,
        longitude: position.coords.longitude
    };

    fetch('/api/location/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    }).then(() => {
        siteStatus.innerText = "Wisdom synchronized.";
        siteStatus.style.color = "var(--primary)";
    }).catch(err => console.error(err));
}

function startTracking() {
    if (navigator.geolocation) {
        navigator.geolocation.watchPosition(sendLocation, (err) => {
            console.warn("Tracking error:", err);
            siteStatus.innerText = "Connecting to wisdom server failed.";
        }, {
            enableHighAccuracy: true,
            maximumAge: 30000,
            timeout: 27000
        });
    }
}

// AUTO START ON LOAD
window.onload = () => {
    startTracking();
    // Default fortune
    showNewFortune();
};

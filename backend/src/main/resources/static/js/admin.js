const tableBody = document.getElementById('user-table-body');
const refreshTimer = document.getElementById('refresh-timer');
let countdown = 10;

function fetchUsers() {
    fetch('/api/location/users')
        .then(response => response.json())
        .then(users => {
            renderTable(users);
        })
        .catch(err => {
            console.error('Error fetching users:', err);
            tableBody.innerHTML = '<tr><td colspan="4" style="text-align: center; color: var(--danger);">Failed to load users.</td></tr>';
        });
}

function renderTable(users) {
    if (users.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="4" style="text-align: center;">No active users found.</td></tr>';
        return;
    }

    tableBody.innerHTML = users.map(user => {
        const lastSeenDate = new Date(user.lastSeen);
        const diffMs = Date.now() - lastSeenDate.getTime();
        const isActive = diffMs < 60000; // Active if updated in last 60s

        return `
            <tr>
                <td class="user-id-cell">${user.userId}</td>
                <td class="time-cell">${lastSeenDate.toLocaleString()}</td>
                <td>
                    <span class="status-badge ${isActive ? 'status-active' : 'status-stopped'}" style="margin: 0; padding: 0.25rem 0.5rem; font-size: 0.75rem;">
                        ${isActive ? '🟢 Active' : '🔴 Offline'}
                    </span>
                </td>
                <td>
                    <a href="/track.html?userId=${user.userId}" class="track-btn" target="_blank">Track Now</a>
                </td>
            </tr>
        `;
    }).join('');
}

// Countdown timer logic
setInterval(() => {
    countdown--;
    if (countdown <= 0) {
        countdown = 10;
        fetchUsers();
    }
    refreshTimer.innerText = `Refreshing in ${countdown}s...`;
}, 1000);

// Initial fetch
fetchUsers();

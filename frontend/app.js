// Modern Venue Booking System - Frontend JavaScript
const API_BASE_URL = 'http://127.0.0.1:8000';

// State Management
let currentUser = null;
let accessToken = null;
let venues = [];
let requests = [];

// Initialize Application
document.addEventListener('DOMContentLoaded', async () => {
    console.log('🚀 Initializing Venue Booking System...');
    await checkAuth();
    setupEventListeners();
    
    // Auto-refresh data every 30 seconds
    setInterval(() => {
        if (currentUser && document.getElementById('appScreen').classList.contains('active')) {
            refreshData();
        }
    }, 30000);
});

// Authentication Functions
async function checkAuth() {
    accessToken = localStorage.getItem('accessToken');
    const userStr = localStorage.getItem('currentUser');

    if (accessToken && userStr) {
        currentUser = JSON.parse(userStr);
        try {
            await apiCall('/health');
            hideLoading();
            showApp();
        } catch (error) {
            console.log('Token expired, clearing...');
            logout();
        }
    } else {
        hideLoading();
        showLogin();
    }
}

async function handleTestLogin(event) {
    event.preventDefault();
    
    const email = document.getElementById('testEmail').value;
    const name = document.getElementById('testName').value;
    const role = document.getElementById('testRole').value;
    
    if (!email.endsWith('@anurag.edu.in')) {
        showToast('Please use an @anurag.edu.in email address', 'error');
        return;
    }
    
    showLoading();
    
    try {
        const testToken = 'test_token_' + btoa(JSON.stringify({ email, name }));
        const response = await fetch(`${API_BASE_URL}/auth/google`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ token: testToken })
        });
        
        if (!response.ok) throw new Error('Login failed');
        
        const data = await response.json();
        accessToken = data.access_token;
        currentUser = { ...data.user, role };
        
        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        
        showToast(`Welcome back, ${currentUser.name}! 🎉`, 'success');
        hideLoading();
        showApp();
    } catch (error) {
        hideLoading();
        showToast('Login failed: ' + error.message, 'error');
        console.error('Login error:', error);
    }
}

// UI Navigation Functions
function showLogin() {
    document.getElementById('loginScreen').classList.add('active');
    document.getElementById('appScreen').classList.remove('active');
}

async function showApp() {
    document.getElementById('loginScreen').classList.remove('active');
    document.getElementById('appScreen').classList.add('active');
    
    // Update user info in sidebar
    document.getElementById('userName').textContent = currentUser.name;
    document.getElementById('userRole').textContent = currentUser.role;
    document.getElementById('welcomeName').textContent = currentUser.name.split(' ')[0];
    
    // Set avatar initials
    const initials = currentUser.name.split(' ').map(n => n[0]).join('').toUpperCase();
    document.getElementById('userAvatarInitials').textContent = initials;
    
    // Show/hide admin features
    const adminElements = document.querySelectorAll('.admin-only');
    adminElements.forEach(el => {
        el.style.display = currentUser.role === 'admin' ? '' : 'none';
    });
    
    // Load initial data
    await refreshData();
}

function logout() {
    const wasLoggedIn = currentUser !== null;
    localStorage.removeItem('accessToken');
    localStorage.removeItem('currentUser');
    accessToken = null;
    currentUser = null;
    
    if (wasLoggedIn) {
        showToast('Logged out successfully', 'info');
    }
    showLogin();
}

// View Switching
function switchView(viewName) {
    // Update nav items
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
        if (item.dataset.view === viewName) {
            item.classList.add('active');
        }
    });
    
    // Update views
    document.querySelectorAll('.view').forEach(view => {
        view.classList.remove('active');
    });
    document.getElementById(viewName + 'View').classList.add('active');
    
    // Load view-specific data
    if (viewName === 'venues') loadVenues();
    if (viewName === 'requests') loadRequests();
    if (viewName === 'admin' && currentUser.role === 'admin') loadAdminData();
}

// Data Loading Functions
async function refreshData() {
    try {
        await Promise.all([
            loadDashboardData(),
            loadVenues(),
            loadRequests()
        ]);
    } catch (error) {
        console.error('Error refreshing data:', error);
    }
}

async function loadDashboardData() {
    try {
        // Load venues
        venues = await apiCall('/venues/');
        document.getElementById('totalVenues').textContent = venues.length;
        renderVenues(venues.slice(0, 3), 'dashboardVenues');
        
        // Load requests
        requests = await apiCall('/requests/');
        document.getElementById('myRequests').textContent = requests.length;
        const pendingCount = requests.filter(r => r.status === 'pending').length;
        document.getElementById('pendingRequests').textContent = pendingCount;
        
        // Render recent requests
        const recentRequests = requests.slice(0, 5);
        renderRequests(recentRequests, 'recentRequests');
        
        // Admin stats
        if (currentUser.role === 'admin') {
            const allRequests = await apiCall('/requests/');
            const adminPending = allRequests.filter(r => r.status === 'pending').length;
            document.getElementById('adminPending').textContent = adminPending;
        }
    } catch (error) {
        console.error('Dashboard error:', error);
    }
}

async function loadVenues() {
    try {
        venues = await apiCall('/venues/');
        renderVenues(venues, 'venuesList');
        
        // Update venue dropdown in request form
        const venueSelect = document.getElementById('requestVenue');
        if (venueSelect) {
            venueSelect.innerHTML = '<option value="">Choose a venue...</option>' +
                venues.map(v => `<option value="${v.id}">${v.name}</option>`).join('');
        }
    } catch (error) {
        console.error('Error loading venues:', error);
    }
}

async function loadRequests() {
    try {
        requests = await apiCall('/requests/');
        renderRequests(requests, 'requestsList');
    } catch (error) {
        console.error('Error loading requests:', error);
    }
}

async function loadAdminData() {
    try {
        // Load all data for admin
        const [allVenues, allRequests, allUsers] = await Promise.all([
            apiCall('/venues/'),
            apiCall('/requests/'),
            apiCall('/users/').catch(() => []) // Users endpoint might not exist
        ]);
        
        document.getElementById('adminTotalVenues').textContent = allVenues.length;
        document.getElementById('adminTotalRequests').textContent = allRequests.length;
        document.getElementById('adminTotalUsers').textContent = allUsers.length || 'N/A';
        
        const pendingCount = allRequests.filter(r => r.status === 'pending').length;
        document.getElementById('adminPendingCount').textContent = pendingCount;
        
        // Render all pending requests
        const pendingRequests = allRequests.filter(r => r.status === 'pending');
        renderRequests(pendingRequests, 'adminRequestsList', true);
    } catch (error) {
        console.error('Admin data error:', error);
    }
}

// Rendering Functions
function renderVenues(venueList, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    if (venueList.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">🏢</div>
                <div class="empty-state-title">No venues available</div>
                <div class="empty-state-text">Check back later for available venues.</div>
            </div>
        `;
        return;
    }
    
    container.innerHTML = venueList.map(venue => `
        <div class="venue-card">
            <div class="venue-image">
                🏢
                <div class="venue-status ${venue.status}">${venue.status}</div>
            </div>
            <div class="venue-content">
                <div class="venue-name">${venue.name}</div>
                <div class="venue-location">
                    <i class="fas fa-map-marker-alt"></i> ${venue.location}
                </div>
                <div class="venue-capacity">
                    <i class="fas fa-users"></i> Capacity: ${venue.capacity} people
                </div>
                <div class="venue-actions">
                    <button class="btn btn-secondary" onclick="viewVenue(${venue.id})">
                        <i class="fas fa-eye"></i> View
                    </button>
                    ${currentUser.role === 'admin' ? `
                        <button class="btn btn-primary" onclick="editVenue(${venue.id})" title="Edit Venue">
                            <i class="fas fa-edit"></i>
                        </button>
                    ` : ''}
                </div>
            </div>
        </div>
    `).join('');
}

function renderRequests(requestList, containerId, isAdmin = false) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    if (requestList.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📋</div>
                <div class="empty-state-title">No requests yet</div>
                <div class="empty-state-text">${isAdmin ? 'All requests have been reviewed!' : 'Create your first venue request.'}</div>
            </div>
        `;
        return;
    }
    
    container.innerHTML = requestList.map(request => `
        <div class="request-card ${!request.seen_by_admin && isAdmin ? 'unseen' : ''}">
            <div class="request-header">
                <div>
                    <div class="request-title">${request.event_name}</div>
                    <div class="request-department">${request.department}</div>
                </div>
                <span class="request-status ${request.status}">${request.status}</span>
            </div>
            <div class="request-details">
                <div class="request-detail">
                    <i class="fas fa-calendar"></i> ${request.requested_date}
                </div>
                <div class="request-detail">
                    <i class="fas fa-clock"></i> ${request.start_time} - ${request.end_time}
                </div>
                <div class="request-detail">
                    <i class="fas fa-building"></i> Venue #${request.venue_id}
                </div>
            </div>
            <div class="request-purpose">${request.purpose}</div>
            ${isAdmin && request.status === 'pending' ? `
                <div class="request-actions">
                    <button class="btn btn-success" onclick="approveRequest(${request.id})">
                        <i class="fas fa-check"></i> Approve
                    </button>
                    <button class="btn btn-danger" onclick="rejectRequest(${request.id})">
                        <i class="fas fa-times"></i> Reject
                    </button>
                </div>
            ` : ''}
            ${request.admin_comment ? `
                <div style="margin-top: 10px; padding: 10px; background: var(--bg-glass); border-radius: 8px; font-size: 0.85rem;">
                    <strong>Admin Comment:</strong> ${request.admin_comment}
                </div>
            ` : ''}
        </div>
    `).join('');
}

// API Helper Function
async function apiCall(endpoint, options = {}) {
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers
    };
    
    if (accessToken) {
        headers['Authorization'] = `Bearer ${accessToken}`;
    }
    
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers
    });
    
    if (!response.ok) {
        if (response.status === 401) {
            if (currentUser) {
                showToast('Session expired. Please log in again.', 'error');
                logout();
            }
            throw new Error('Unauthorized');
        }
        throw new Error(`API Error: ${response.status}`);
    }
    
    return await response.json();
}

// Modal Functions
function openNewRequestModal() {
    document.getElementById('newRequestModal').classList.add('active');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

async function submitNewRequest() {
    const eventName = document.getElementById('requestEventName').value;
    const department = document.getElementById('requestDepartment').value;
    const venueId = document.getElementById('requestVenue').value;
    const date = document.getElementById('requestDate').value;
    const startTime = document.getElementById('requestStartTime').value;
    const endTime = document.getElementById('requestEndTime').value;
    const purpose = document.getElementById('requestPurpose').value;
    
    if (!eventName || !department || !venueId || !date || !startTime || !endTime || !purpose) {
        showToast('Please fill in all fields', 'warning');
        return;
    }
    
    try {
        showLoading();
        await apiCall('/requests/', {
            method: 'POST',
            body: JSON.stringify({
                event_name: eventName,
                department: department,
                venue_id: parseInt(venueId),
                requested_date: date,
                start_time: startTime,
                end_time: endTime,
                purpose: purpose
            })
        });
        
        showToast('Request submitted successfully! 📋', 'success');
        closeModal('newRequestModal');
        document.getElementById('newRequestForm').reset();
        await refreshData();
        hideLoading();
    } catch (error) {
        hideLoading();
        showToast('Failed to submit request', 'error');
        console.error(error);
    }
}

// Admin Actions
async function approveRequest(requestId) {
    const comment = prompt('Add a comment (optional):');
    try {
        showLoading();
        await apiCall(`/requests/${requestId}/approve`, {
            method: 'POST',
            body: JSON.stringify({ admin_comment: comment || '' })
        });
        showToast('Request approved! ✅', 'success');
        await refreshData();
        hideLoading();
    } catch (error) {
        hideLoading();
        showToast('Failed to approve request', 'error');
    }
}

async function rejectRequest(requestId) {
    const comment = prompt('Add a rejection reason:');
    if (!comment) return;
    
    try {
        showLoading();
        await apiCall(`/requests/${requestId}/reject`, {
            method: 'POST',
            body: JSON.stringify({ admin_comment: comment })
        });
        showToast('Request rejected', 'info');
        await refreshData();
        hideLoading();
    } catch (error) {
        hideLoading();
        showToast('Failed to reject request', 'error');
    }
}

// Toast Notifications
function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icons = {
        success: '✅',
        error: '❌',
        warning: '⚠️',
        info: 'ℹ️'
    };
    
    toast.innerHTML = `
        <div class="toast-icon">${icons[type]}</div>
        <div class="toast-content">
            <div class="toast-title">${type.charAt(0).toUpperCase() + type.slice(1)}</div>
            <div class="toast-message">${message}</div>
        </div>
    `;
    
    container.appendChild(toast);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        toast.classList.add('hide');
        setTimeout(() => toast.remove(), 300);
    }, 5000);
    
    // Click to dismiss
    toast.addEventListener('click', () => {
        toast.classList.add('hide');
        setTimeout(() => toast.remove(), 300);
    });
}

// Loading Functions
function showLoading() {
    document.getElementById('loadingScreen').classList.remove('hidden');
}

function hideLoading() {
    document.getElementById('loadingScreen').classList.add('hidden');
}

// Event Listeners
function setupEventListeners() {
    // Navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', () => switchView(item.dataset.view));
    });
    
    // Logout
    document.getElementById('logoutBtn').addEventListener('click', logout);
    
    // Login form
    document.getElementById('testLoginForm').addEventListener('submit', handleTestLogin);
    
    // Add Venue button (if it exists)
    const addVenueBtn = document.getElementById('addVenueBtn');
    if (addVenueBtn) {
        addVenueBtn.addEventListener('click', openAddVenueModal);
    }
    
    // Close modals on backdrop click
    document.querySelectorAll('.modal-overlay').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('active');
            }
        });
    });
}

// Venue Management Functions

// View Venue Details
function viewVenue(venueId) {
    const venue = venues.find(v => v.id === venueId);
    if (!venue) return;
    
    document.getElementById('venueModalBody').innerHTML = `
        <div class="form-group">
            <label class="form-label">Venue Name</label>
            <div style="padding: 12px; background: var(--bg-glass); border-radius: 8px;">${venue.name}</div>
        </div>
        <div class="form-group">
            <label class="form-label">Location</label>
            <div style="padding: 12px; background: var(--bg-glass); border-radius: 8px;">${venue.location}</div>
        </div>
        <div class="form-group">
            <label class="form-label">Capacity</label>
            <div style="padding: 12px; background: var(--bg-glass); border-radius: 8px;">${venue.capacity} people</div>
        </div>
        <div class="form-group">
            <label class="form-label">Status</label>
            <div style="padding: 12px; background: var(--bg-glass); border-radius: 8px; text-transform: capitalize;">${venue.status}</div>
        </div>
        ${venue.logistics ? `
        <div class="form-group">
            <label class="form-label">Facilities</label>
            <div style="padding: 12px; background: var(--bg-glass); border-radius: 8px;">
                ${formatLogistics(venue.logistics)}
            </div>
        </div>
        ` : ''}
    `;
    document.getElementById('venueModal').classList.add('active');
}

// Format logistics for display
function formatLogistics(logistics) {
    try {
        const facilities = JSON.parse(logistics);
        return Object.entries(facilities)
            .filter(([_, value]) => value === true || value === 'true')
            .map(([key]) => key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()))
            .join(', ');
    } catch (e) {
        return logistics || 'N/A';
    }
}

// Open Add Venue Modal
function openAddVenueModal() {
    if (currentUser.role !== 'admin') {
        showToast('Admin access required', 'error');
        return;
    }
    document.getElementById('addVenueForm').reset();
    document.getElementById('addVenueModal').classList.add('active');
}

// Submit New Venue
async function submitNewVenue() {
    const name = document.getElementById('newVenueName').value.trim();
    const location = document.getElementById('newVenueLocation').value.trim();
    const capacity = parseInt(document.getElementById('newVenueCapacity').value);
    let logistics = document.getElementById('newVenueLogistics').value.trim();
    
    // Validation
    if (!name || !location || !capacity) {
        showToast('Please fill in all required fields', 'error');
        return;
    }
    
    if (capacity < 1) {
        showToast('Capacity must be at least 1', 'error');
        return;
    }
    
    // Validate JSON if provided
    if (logistics) {
        try {
            JSON.parse(logistics);
        } catch (e) {
            showToast('Invalid JSON format for logistics', 'error');
            return;
        }
    } else {
        logistics = null;
    }
    
    try {
        showLoading();
        await apiCall('/venues/', {
            method: 'POST',
            body: JSON.stringify({
                name: name,
                location: location,
                capacity: capacity,
                logistics: logistics
            })
        });
        
        showToast('Venue created successfully! 🎉', 'success');
        closeModal('addVenueModal');
        await loadVenues();
        hideLoading();
    } catch (error) {
        hideLoading();
        showToast('Failed to create venue: ' + error.message, 'error');
        console.error('Create venue error:', error);
    }
}

// Current venue being edited (for delete operation)
let currentEditVenueId = null;

// Open Edit Venue Modal
function editVenue(venueId) {
    if (currentUser.role !== 'admin') {
        showToast('Admin access required', 'error');
        return;
    }
    
    const venue = venues.find(v => v.id === venueId);
    if (!venue) {
        showToast('Venue not found', 'error');
        return;
    }
    
    currentEditVenueId = venueId;
    
    // Populate form
    document.getElementById('editVenueId').value = venue.id;
    document.getElementById('editVenueName').value = venue.name;
    document.getElementById('editVenueLocation').value = venue.location;
    document.getElementById('editVenueCapacity').value = venue.capacity;
    document.getElementById('editVenueStatus').value = venue.status;
    document.getElementById('editVenueLogistics').value = venue.logistics || '';
    
    document.getElementById('editVenueModal').classList.add('active');
}

// Submit Edit Venue
async function submitEditVenue() {
    const venueId = document.getElementById('editVenueId').value;
    const name = document.getElementById('editVenueName').value.trim();
    const location = document.getElementById('editVenueLocation').value.trim();
    const capacity = parseInt(document.getElementById('editVenueCapacity').value);
    const status = document.getElementById('editVenueStatus').value;
    let logistics = document.getElementById('editVenueLogistics').value.trim();
    
    // Validation
    if (!name || !location || !capacity) {
        showToast('Please fill in all required fields', 'error');
        return;
    }
    
    if (capacity < 1) {
        showToast('Capacity must be at least 1', 'error');
        return;
    }
    
    // Validate JSON if provided
    if (logistics) {
        try {
            JSON.parse(logistics);
        } catch (e) {
            showToast('Invalid JSON format for logistics', 'error');
            return;
        }
    } else {
        logistics = null;
    }
    
    try {
        showLoading();
        await apiCall(`/venues/${venueId}`, {
            method: 'PUT',
            body: JSON.stringify({
                name: name,
                location: location,
                capacity: capacity,
                status: status,
                logistics: logistics
            })
        });
        
        showToast('Venue updated successfully! ✏️', 'success');
        closeModal('editVenueModal');
        await loadVenues();
        await loadDashboardData();
        hideLoading();
    } catch (error) {
        hideLoading();
        showToast('Failed to update venue: ' + error.message, 'error');
        console.error('Update venue error:', error);
    }
}

// Delete Current Venue (from edit modal)
function deleteCurrentVenue() {
    if (!currentEditVenueId) return;
    
    const venue = venues.find(v => v.id === currentEditVenueId);
    if (venue) {
        document.getElementById('deleteVenueName').textContent = venue.name;
    }
    
    closeModal('editVenueModal');
    document.getElementById('deleteConfirmModal').classList.add('active');
}

// Confirm Delete Venue
async function confirmDeleteVenue() {
    if (!currentEditVenueId) return;
    
    try {
        showLoading();
        await apiCall(`/venues/${currentEditVenueId}`, {
            method: 'DELETE'
        });
        
        showToast('Venue deleted successfully! 🗑️', 'success');
        closeModal('deleteConfirmModal');
        currentEditVenueId = null;
        await loadVenues();
        await loadDashboardData();
        hideLoading();
    } catch (error) {
        hideLoading();
        showToast('Failed to delete venue: ' + error.message, 'error');
        console.error('Delete venue error:', error);
    }
}

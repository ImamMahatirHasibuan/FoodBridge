class DashboardManager {
    constructor() {
        this.currentUser = null;
        this.donations = [];
        this.apiBaseUrl = 'http://localhost/AOL/backend';
        this.authToken = localStorage.getItem('foodbridge_token');
        
        // Pagination properties - 2 cards across, 4 rows down = 8 items
        this.itemsPerPage = 8;
        this.currentPage = 1;
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        setTimeout(() => {
            this.checkAuthStatus();
        }, 100);
    }

    setupEventListeners() {
        document.getElementById('loginBtn')?.addEventListener('click', () => this.showModal('loginModal'));
        document.getElementById('registerBtn')?.addEventListener('click', () => this.showModal('registerModal'));
        document.getElementById('welcomeLogin')?.addEventListener('click', () => this.showModal('loginModal'));
        document.getElementById('welcomeRegister')?.addEventListener('click', () => this.showModal('registerModal'));
        document.getElementById('logoutBtn')?.addEventListener('click', () => this.logout());

        document.querySelectorAll('.close').forEach(closeBtn => {
            closeBtn.addEventListener('click', (e) => {
                e.target.closest('.modal').style.display = 'none';
            });
        });

        document.getElementById('loginForm')?.addEventListener('submit', (e) => this.handleLogin(e));
        document.getElementById('registerForm')?.addEventListener('submit', (e) => this.handleRegister(e));
        document.getElementById('donationForm')?.addEventListener('submit', (e) => this.handleDonation(e));

        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                e.target.style.display = 'none';
            }
        });
    }

    isTokenValid() {
    if (!this.authToken) return false;
    
    try {
        const tokenParts = this.authToken.split('.');
        if (tokenParts.length !== 3) return false;
        
        const payload = JSON.parse(atob(tokenParts[1]));
        const currentTime = Math.floor(Date.now() / 1000);
        
        console.log('Token exp:', payload.exp);
        console.log('Current time:', currentTime);
        console.log('Token valid:', payload.exp > currentTime);
        
        return payload.exp > currentTime;
    } catch (error) {
        console.error('Error validating token:', error);
        return false;
    }
}

    async checkAuthStatus() {
    console.log('Mengecek status auth...');
    const userData = localStorage.getItem('foodbridge_user');
    const token = localStorage.getItem('foodbridge_token');
    
    console.log('Raw user data:', userData);
    console.log('Raw token:', token);
    
    if (userData && token) {
        try {
            this.currentUser = JSON.parse(userData);
            this.authToken = token;
            console.log('Current user:', this.currentUser);
            console.log('Current token:', this.authToken);
            
            await this.loadDonations();
            this.showDashboard();
        } catch (error) {
            console.error('Error parsing user data:', error);
            this.clearAuthData();
            this.showWelcome();
        }
    } else {
        console.log('Tidak ada data auth, menampilkan welcome');
        this.showWelcome();
    }
}

    clearAuthData() {
        localStorage.removeItem('foodbridge_user');
        localStorage.removeItem('foodbridge_token');
        this.currentUser = null;
        this.authToken = null;
    }

    showWelcome() {
        console.log('Showing welcome section');
        const welcomeSection = document.getElementById('welcomeSection');
        const dashboardSection = document.getElementById('dashboard');
        const donationSection = document.getElementById('donationSection');
        
        if (welcomeSection) welcomeSection.style.display = 'block';
        if (dashboardSection) dashboardSection.style.display = 'none';
        if (donationSection) donationSection.style.display = 'none';
        
        // Show auth buttons in nav
        const loginBtn = document.getElementById('loginBtn');
        const registerBtn = document.getElementById('registerBtn');
        const userMenu = document.getElementById('userMenu');
        
        if (loginBtn) loginBtn.style.display = 'block';
        if (registerBtn) registerBtn.style.display = 'block';
        if (userMenu) userMenu.style.display = 'none';
    }

    showDashboard() {
        console.log('Showing dashboard for user:', this.currentUser);
        const welcomeSection = document.getElementById('welcomeSection');
        const dashboardSection = document.getElementById('dashboard');
        const donationSection = document.getElementById('donationSection');
        
        if (welcomeSection) welcomeSection.style.display = 'none';
        if (dashboardSection) dashboardSection.style.display = 'block';
        
        if (this.currentUser && this.currentUser.role === 'food_donor' && donationSection) {
            donationSection.style.display = 'block';
        }

        this.updateAuthUI();
        this.loadDashboard();
    }

    updateAuthUI() {
        if (this.currentUser) {
            const loginBtn = document.getElementById('loginBtn');
            const registerBtn = document.getElementById('registerBtn');
            const userMenu = document.getElementById('userMenu');
            const userGreeting = document.getElementById('userGreeting');
            
            if (loginBtn) loginBtn.style.display = 'none';
            if (registerBtn) registerBtn.style.display = 'none';
            if (userMenu) userMenu.style.display = 'flex';
            if (userGreeting) userGreeting.textContent = `Hello, ${this.currentUser.name}!`;
        }
    }

    loadDashboard() {
        const dashboardContent = document.getElementById('dashboardContent');
        if (!dashboardContent || !this.currentUser) {
            console.error('Dashboard content element not found or no user');
            return;
        }

        let dashboardHTML = '';

        switch (this.currentUser.role) {
            case 'food_donor':
                dashboardHTML = this.generateDonorDashboard();
                break;
            case 'food_recipient':
                dashboardHTML = this.generateRecipientDashboard();
                break;
            case 'volunteer':
                dashboardHTML = this.generateVolunteerDashboard();
                break;
            default:
                dashboardHTML = '<p>Invalid user role</p>';
        }

        dashboardContent.innerHTML = dashboardHTML;
    }

    getPaginatedItems(items, page = 1) {
        const startIndex = (page - 1) * this.itemsPerPage;
        const endIndex = startIndex + this.itemsPerPage;
        return items.slice(startIndex, endIndex);
    }

    getTotalPages(totalItems) {
        return Math.ceil(totalItems / this.itemsPerPage);
    }

    generatePaginationHTML(totalItems, currentPage, sectionId) {
        const totalPages = this.getTotalPages(totalItems);
        
        if (totalPages <= 1) return '';
        
        let paginationHTML = `<div class="pagination" data-section="${sectionId}">`;
        
        // Previous button
        if (currentPage > 1) {
            paginationHTML += `<button class="pagination-btn" onclick="dashboardManager.changePage('${sectionId}', ${currentPage - 1})">&laquo; Previous</button>`;
        }
        
        // Page numbers
        for (let i = 1; i <= totalPages; i++) {
            if (i === currentPage) {
                paginationHTML += `<button class="pagination-btn active">${i}</button>`;
            } else {
                paginationHTML += `<button class="pagination-btn" onclick="dashboardManager.changePage('${sectionId}', ${i})">${i}</button>`;
            }
        }
        
        // Next button
        if (currentPage < totalPages) {
            paginationHTML += `<button class="pagination-btn" onclick="dashboardManager.changePage('${sectionId}', ${currentPage + 1})">Next &raquo;</button>`;
        }
        
        paginationHTML += '</div>';
        return paginationHTML;
    }

    changePage(sectionId, page) {
        this.currentPage = page;
        this.loadDashboard();
    }

    generateDonorDashboard() {
        const myDonations = this.donations.filter(d => d.donor_id == this.currentUser.id);
        const activeDonations = myDonations.filter(d => d.status === 'available');
        const claimedDonations = myDonations.filter(d => ['claimed', 'pickup_assigned', 'picked_up', 'delivered'].includes(d.status));
        const completedDonations = myDonations.filter(d => d.status === 'completed');
        
        // Get paginated donations
        const paginatedDonations = this.getPaginatedItems(myDonations, this.currentPage);
        
        return `
            <div class="dashboard-grid">
                <div class="dashboard-card">
                    <h3>📦 Active Donations</h3>
                    <p class="card-count">${activeDonations.length}</p>
                    <p>Available for pickup</p>
                </div>
                <div class="dashboard-card">
                    <h3>🚚 In Progress</h3>
                    <p class="card-count">${claimedDonations.length}</p>
                    <p>Being processed</p>
                </div>
                <div class="dashboard-card">
                    <h3>✅ Completed</h3>
                    <p class="card-count">${completedDonations.length}</p>
                    <p>Successfully delivered</p>
                </div>
            </div>
            
            <div class="donations-section">
                <div class="section-header">
                    <h3>Your Food Donations</h3>
                    <p class="pagination-info">Showing ${((this.currentPage - 1) * this.itemsPerPage) + 1}-${Math.min(this.currentPage * this.itemsPerPage, myDonations.length)} of ${myDonations.length} donations</p>
                </div>
                <div class="donations-grid">
                    ${paginatedDonations.length > 0 ? 
                        paginatedDonations.map(donation => `
                            <div class="donation-card ${donation.status}">
                                <h4>${donation.title}</h4>
                                <p><strong>Status:</strong> ${this.getStatusText(donation.status)}</p>
                                <p><strong>Food Type:</strong> ${donation.food_type?.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase()) || 'N/A'}</p>
                                <p><strong>Quantity:</strong> ${donation.quantity} servings</p>
                                <p><strong>Pickup Time:</strong> ${new Date(donation.pickup_start_time).toLocaleString()}</p>
                                <p><strong>Pickup Window:</strong> 2 hours</p>
                                <p><strong>Expires:</strong> ${donation.expiry_time ? new Date(donation.expiry_time).toLocaleString() : 'Not specified'}</p>
                                ${this.isExpiringSoon(donation.expiry_time) ? '<p class="expiry-warning">⚠️ Expiring soon!</p>' : ''}
                                ${donation.claimed_by_name ? `<p><strong>Claimed by:</strong> ${donation.claimed_by_name}</p>` : ''}
                                ${donation.volunteer_name ? `<p><strong>Volunteer:</strong> ${donation.volunteer_name}</p>` : ''}
                                <p class="description">${donation.description}</p>
                            </div>
                        `).join('') 
                        : '<p class="no-donations">No donations listed yet. Use the form below to list your first donation!</p>'
                    }
                </div>
                ${this.generatePaginationHTML(myDonations.length, this.currentPage, 'donor')}
            </div>
        `;
    }

    generateRecipientDashboard() {
        const availableDonations = this.donations.filter(d => d.status === 'available' && !this.isExpired(d.expiry_time));
        const claimedDonations = this.donations.filter(d => d.claimed_by == this.currentUser.id);
        const inProgressDonations = claimedDonations.filter(d => ['claimed', 'pickup_assigned', 'picked_up', 'delivered'].includes(d.status));
        
        // Get paginated available donations
        const paginatedAvailable = this.getPaginatedItems(availableDonations, this.currentPage);
        
        return `
            <div class="dashboard-grid">
                <div class="dashboard-card">
                    <h3>📦 Available Donations</h3>
                    <p class="card-count">${availableDonations.length}</p>
                    <p>Ready to claim</p>
                </div>
                <div class="dashboard-card">
                    <h3>✅ Your Claims</h3>
                    <p class="card-count">${claimedDonations.length}</p>
                    <p>Total claimed</p>
                </div>
                <div class="dashboard-card">
                    <h3>🚚 In Progress</h3>
                    <p class="card-count">${inProgressDonations.length}</p>
                    <p>Being delivered</p>
                </div>
            </div>
            
            <div class="donations-section">
                <div class="section-header">
                    <h3>Available Food Donations</h3>
                    <p class="pagination-info">Showing ${((this.currentPage - 1) * this.itemsPerPage) + 1}-${Math.min(this.currentPage * this.itemsPerPage, availableDonations.length)} of ${availableDonations.length} donations</p>
                </div>
                <div class="donations-grid">
                    ${paginatedAvailable.length > 0 ? 
                        paginatedAvailable.map(donation => `
                            <div class="donation-card">
                                <h4>${donation.title}</h4>
                                <p><strong>Food Type:</strong> ${donation.food_type?.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase()) || 'N/A'}</p>
                                <p><strong>Quantity:</strong> ${donation.quantity} servings</p>
                                <p><strong>Pickup Time:</strong> ${new Date(donation.pickup_start_time).toLocaleString()}</p>
                                <p><strong>Pickup Window:</strong> 2 hours</p>
                                <p><strong>From:</strong> ${donation.donor_name}</p>
                                <p><strong>Expires:</strong> ${donation.expiry_time ? new Date(donation.expiry_time).toLocaleString() : 'Not specified'}</p>
                                ${this.isExpiringSoon(donation.expiry_time) ? '<p class="expiry-warning">⚠️ Pick up soon - expiring!</p>' : ''}
                                <p><strong>Location:</strong> ${donation.pickup_address}</p>
                                <p class="description">${donation.description}</p>
                                <button onclick="dashboardManager.claimDonation(${donation.id})" class="claim-btn">Claim This Donation</button>
                            </div>
                        `).join('') 
                        : '<p class="no-donations">No available donations at the moment.</p>'
                    }
                </div>
                ${this.generatePaginationHTML(availableDonations.length, this.currentPage, 'available')}
            </div>
            
            ${claimedDonations.length > 0 ? `
                <div class="donations-section">
                    <h3>Your Claimed Donations</h3>
                    <div class="donations-grid">
                        ${claimedDonations.map(donation => `
                            <div class="donation-card ${donation.status}">
                                <h4>${donation.title}</h4>
                                <p><strong>Status:</strong> ${this.getStatusText(donation.status)}</p>
                                <p><strong>Quantity:</strong> ${donation.quantity} servings</p>
                                <p><strong>Pickup Time:</strong> ${new Date(donation.pickup_start_time).toLocaleString()}</p>
                                <p><strong>From:</strong> ${donation.donor_name}</p>
                                <p><strong>Expires:</strong> ${donation.expiry_time ? new Date(donation.expiry_time).toLocaleString() : 'Not specified'}</p>
                                ${this.isExpiringSoon(donation.expiry_time) ? '<p class="expiry-warning">⚠️ Expiring soon!</p>' : ''}
                                ${donation.volunteer_name ? `<p><strong>Volunteer:</strong> ${donation.volunteer_name} (${donation.volunteer_phone || 'Phone TBD'})</p>` : ''}
                                ${donation.status === 'delivered' ? `
                                    <button onclick="dashboardManager.confirmDelivery(${donation.id})" class="confirm-btn">Confirm Delivery Received</button>
                                ` : ''}
                                ${donation.status === 'claimed' ? '<p class="status-text">🕐 Waiting for volunteer assignment</p>' : ''}
                                ${donation.status === 'pickup_assigned' ? '<p class="status-text">🚚 Volunteer assigned, waiting for pickup</p>' : ''}
                                ${donation.status === 'picked_up' ? '<p class="status-text">🚛 Food picked up, on the way to you!</p>' : ''}
                                ${donation.status === 'delivered' ? '<p class="status-text">📦 Food delivered! Please confirm receipt.</p>' : ''}
                            </div>
                        `).join('')
                    }
                    </div>
                </div>
            ` : ''}
        `;
    }

    generateVolunteerDashboard() {
        const availableDeliveries = this.donations.filter(d => d.status === 'claimed' && !d.volunteer_id);
        const myDeliveries = this.donations.filter(d => d.volunteer_id == this.currentUser.id);
        const activeDeliveries = myDeliveries.filter(d => ['pickup_assigned', 'picked_up'].includes(d.status));
        const completedDeliveries = myDeliveries.filter(d => d.status === 'completed');

        // Get paginated deliveries
        const paginatedAvailableDeliveries = this.getPaginatedItems(availableDeliveries, this.currentPage);

        return `
            <div class="dashboard-grid">
                <div class="dashboard-card">
                    <h3>🚚 Available Deliveries</h3>
                    <p class="card-count">${availableDeliveries.length}</p>
                    <p>Need volunteers</p>
                </div>
                <div class="dashboard-card">
                    <h3>📦 Active Deliveries</h3>
                    <p class="card-count">${activeDeliveries.length}</p>
                    <p>In progress</p>
                </div>
                <div class="dashboard-card">
                    <h3>✅ Completed</h3>
                    <p class="card-count">${completedDeliveries.length}</p>
                    <p>Total deliveries</p>
                </div>
            </div>
            
            <div class="donations-section">
                <div class="section-header">
                    <h3>Available Deliveries</h3>
                    <p class="pagination-info">Showing ${((this.currentPage - 1) * this.itemsPerPage) + 1}-${Math.min(this.currentPage * this.itemsPerPage, availableDeliveries.length)} of ${availableDeliveries.length} deliveries</p>
                </div>
                <div class="donations-grid">
                    ${paginatedAvailableDeliveries.length > 0 ? 
                        paginatedAvailableDeliveries.map(donation => {
                            console.log('Donation data:', donation);
                            const pickupAddress = donation.pickup_address || donation.donor_address || 'Address not available';
                            const deliveryAddress = donation.claimed_by_address || 'Delivery address not available';
                            
                            return `
                                <div class="donation-card">
                                    <h4>${donation.title}</h4>
                                    <p><strong>Food Type:</strong> ${this.formatFoodType(donation.food_type)}</p>
                                    <p><strong>Quantity:</strong> ${donation.quantity} servings</p>
                                    
                                    <div class="contact-section">
                                        <p><strong>👤 From:</strong> ${donation.donor_name || 'Unknown Donor'}</p>
                                        ${donation.donor_phone ? `<p><strong>📞 Donor:</strong> ${donation.donor_phone}</p>` : ''}
                                        <p><strong>📍 Pickup Location:</strong> ${pickupAddress}</p>
                                    </div>
                                    
                                    <div class="contact-section">
                                        <p><strong>👤 To:</strong> ${donation.claimed_by_name || 'Unknown Recipient'}</p>
                                        ${donation.claimed_by_phone ? `<p><strong>📞 Recipient:</strong> ${donation.claimed_by_phone}</p>` : ''}
                                        <p><strong>🏠 Delivery Location:</strong> ${deliveryAddress}</p>
                                    </div>
                                    
                                    <p><strong>⏰ Pickup by:</strong> ${new Date(donation.pickup_end_time).toLocaleString()}</p>
                                    ${this.isExpiringSoon(donation.expiry_time) ? '<p class="expiry-warning">⚠️ Urgent - expiring soon!</p>' : ''}
                                    <button onclick="dashboardManager.acceptDelivery(${donation.id})" class="accept-btn">Accept Delivery</button>
                                </div>
                            `;
                        }).join('') 
                        : '<p class="no-donations">No deliveries available at the moment.</p>'
                    }
                </div>
                ${this.generatePaginationHTML(availableDeliveries.length, this.currentPage, 'available-deliveries')}
            </div>
            
            ${myDeliveries.length > 0 ? `
                <div class="donations-section">
                    <h3>My Deliveries</h3>
                    <div class="donations-grid">
                        ${myDeliveries.map(donation => {
                            const pickupAddress = donation.pickup_address || donation.donor_address || 'Address not available';
                            const deliveryAddress = donation.claimed_by_address || 'Delivery address not available';
                            
                            return `
                                <div class="donation-card ${donation.status}">
                                    <h4>${donation.title}</h4>
                                    <p><strong>Status:</strong> ${this.getStatusText(donation.status)}</p>
                                    <p><strong>Food Type:</strong> ${this.formatFoodType(donation.food_type)}</p>
                                    
                                    <div class="contact-section">
                                        <p><strong>👤 Donor:</strong> ${donation.donor_name || 'Unknown Donor'}</p>
                                        <p><strong>📞 Donor Phone:</strong> ${donation.donor_phone ? donation.donor_phone : 'Phone not available'}</p>
                                        <p><strong>📍 Pickup Location:</strong> ${pickupAddress}</p>
                                    </div>
                                    
                                    <div class="contact-section">
                                        <p><strong>👤 Recipient:</strong> ${donation.claimed_by_name || 'Unknown Recipient'}</p>
                                        <p><strong>📞 Recipient Phone:</strong> ${donation.claimed_by_phone ? donation.claimed_by_phone : 'Phone not available'}</p>
                                        <p><strong>🏠 Delivery Location:</strong> ${deliveryAddress}</p>
                                    </div>
                                    
                                    <p><strong>⏰ Pickup:</strong> ${new Date(donation.pickup_start_time).toLocaleString()}</p>
                                    ${this.isExpiringSoon(donation.expiry_time) ? '<p class="expiry-warning">⚠️ Expiring soon!</p>' : ''}
                                    
                                    ${donation.status === 'pickup_assigned' ? `
                                        <button onclick="dashboardManager.markPickedUp(${donation.id})" class="pickup-btn">Mark as Picked Up</button>
                                    ` : ''}
                                    
                                    ${donation.status === 'picked_up' ? `
                                        <button onclick="dashboardManager.markDelivered(${donation.id})" class="deliver-btn">Mark as Delivered</button>
                                    ` : ''}
                                    
                                    ${donation.status === 'delivered' ? '<p class="status-text">✅ Waiting for recipient confirmation</p>' : ''}
                                </div>
                            `;
                        }).join('')
                        }
                    </div>
                </div>
            ` : ''}
        `;
    }

    formatFoodType(foodType) {
        if (!foodType || foodType === 'Not specified' || foodType === '') {
            return 'Not specified';
        }
        return foodType.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    }

    getStatusText(status) {
        const statusMap = {
            'available': 'Available for Claim',
            'claimed': 'Claimed - Waiting for Volunteer',
            'pickup_assigned': 'Volunteer Assigned',
            'picked_up': 'Picked Up - In Transit',
            'delivered': 'Delivered - Awaiting Confirmation',
            'completed': 'Completed',
            'expired': 'Expired',
            'cancelled': 'Cancelled'
        };
        return statusMap[status] || status;
    }

    async makeApiRequest(endpoint, method = 'GET', data = null) {
        if (!this.isTokenValid()) {
        this.showNotification('Sesi sudah berakhir, silakan login ulang', 'error');
        this.logout();
        return;
    }
        const url = `${this.apiBaseUrl}/api.php/${endpoint}`;
        const options = {
            method,
            headers: {
                'Content-Type': 'application/json',
            }
        };

        if (this.authToken) {
            options.headers['Authorization'] = `Bearer ${this.authToken}`;
        }

        if (data && (method === 'POST' || method === 'PUT')) {
            options.body = JSON.stringify(data);
        }

        try {
            const response = await fetch(url, options);
            const responseText = await response.text();
            
            if (!responseText) {
                throw new Error('Empty response from server');
            }
            
            let responseData;
            try {
                responseData = JSON.parse(responseText);
            } catch (jsonError) {
                throw new Error('Invalid JSON response from server');
            }
            
            if (!response.ok) {
                throw new Error(responseData.error || `HTTP ${response.status}: ${response.statusText}`);
            }
            
            return responseData;
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    }

    async loadDonations() {
        try {
            const response = await this.makeApiRequest('donations');
            if (response.success) {
                this.donations = response.donations;
                console.log('Loaded donations:', this.donations);
            } else {
                console.error('Failed to load donations:', response);
                this.donations = [];
            }
        } catch (error) {
            console.error('Failed to load donations:', error);
            this.donations = [];
        }
    }

    async handleLogin(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const loginData = {
            email: formData.get('email'),
            password: formData.get('password')
        };

        try {
            this.showNotification('Logging in...', 'info');
            const response = await this.makeApiRequest('auth/login', 'POST', loginData);
            
            if (response.success) {
                this.currentUser = response.user;
                this.authToken = response.token;
                
                // Pastikan disimpan sebagai string JSON yang terpisah
                localStorage.setItem('foodbridge_user', JSON.stringify(response.user));
                localStorage.setItem('foodbridge_token', response.token);
                
                console.log('Token tersimpan:', localStorage.getItem('foodbridge_token'));
                console.log('User tersimpan:', localStorage.getItem('foodbridge_user'));
                
                // Reset form dan tutup modal
                e.target.reset();
                document.getElementById('loginModal').style.display = 'none';
                
                await this.loadDonations();
                this.showDashboard();
                this.showNotification('Login berhasil!', 'success');
            } else {
                this.showNotification('Login failed', 'error');
            }
        } catch (error) {
            this.showNotification(error.message || 'Login failed. Please try again.', 'error');
        }
    }

    async handleRegister(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const registerData = {
            name: formData.get('name'),
            email: formData.get('email'),
            password: formData.get('password'),
            role: formData.get('role'),
            phone: formData.get('phone'),
            address: formData.get('address')
        };

        try {
            this.showNotification('Creating account...', 'info');
            const response = await this.makeApiRequest('auth/register', 'POST', registerData);
            
            if (response.success) {
                this.currentUser = response.user;
                this.authToken = response.token;
                
                localStorage.setItem('foodbridge_user', JSON.stringify(response.user));
                localStorage.setItem('foodbridge_token', response.token);
                
                e.target.reset();
                document.getElementById('registerModal').style.display = 'none';
                
                await this.loadDonations();
                this.showDashboard();
                this.showNotification('Registration successful!', 'success');
            } else {
                this.showNotification('Registration failed', 'error');
            }
        } catch (error) {
            this.showNotification(error.message || 'Registration failed. Please try again.', 'error');
        }
    }

    async handleDonation(e) {
        e.preventDefault();
        if (!this.currentUser || this.currentUser.role !== 'food_donor') {
            this.showNotification('Please login as a food donor to create listings', 'error');
            return;
        }

        const formData = new FormData(e.target);
        const title = formData.get('donationTitle')?.trim();
        const pickupTime = formData.get('pickupTime');
        const expiryTime = formData.get('expiryTime');
        
        console.log('Form data:', {
            title,
            pickupTime,
            expiryTime,
            foodType: formData.get('foodType'),
            quantity: formData.get('quantity')
        });
        
        // Validation
        if (!title) {
            this.showNotification('Please enter a donation title', 'error');
            return;
        }
        
        if (!formData.get('foodType')) {
            this.showNotification('Please select a food type', 'error');
            return;
        }
        
        if (!formData.get('quantity')) {
            this.showNotification('Please enter the quantity', 'error');
            return;
        }
        
        if (!pickupTime || pickupTime === '') {
            this.showNotification('Please select a pickup time', 'error');
            return;
        }
        
        if (!expiryTime || expiryTime === '') {
            this.showNotification('Please select an expiry time', 'error');
            return;
        }
        
        const pickup = new Date(pickupTime);
        const expiry = new Date(expiryTime);
        const now = new Date();
        
        if (isNaN(pickup.getTime())) {
            this.showNotification('Invalid pickup time format', 'error');
            return;
        }
        
        if (isNaN(expiry.getTime())) {
            this.showNotification('Invalid expiry time format', 'error');
            return;
        }
        
        const pickupEnd = new Date(pickup.getTime() + (2 * 60 * 60 * 1000));
        
        if (pickup <= now) {
            this.showNotification('Pickup time must be in the future', 'error');
            return;
        }
        
        if (expiry <= pickupEnd) {
            this.showNotification('Food expiry date must be at least more than 2 hours after the pickup time', 'error');
            return;
        }
        
        const maxDaysFromNow = 30;
        const maxExpiryDate = new Date(now.getTime() + (maxDaysFromNow * 24 * 60 * 60 * 1000));
        if (expiry > maxExpiryDate) {
            this.showNotification(`Food expiry date cannot be more than ${maxDaysFromNow} days from now`, 'error');
            return;
        }

        const donationData = {
            title: title,
            food_type: formData.get('foodType'),
            quantity: parseInt(formData.get('quantity')),
            description: formData.get('description') || '',
            pickup_start_time: pickupTime,
            expiry_time: expiryTime,
            dietary_info: '',
            storage_requirements: ''
        };

        console.log('Sending donation data:', donationData);

        try {
            this.showNotification('Creating donation listing...', 'info');
            const response = await this.makeApiRequest('donations', 'POST', donationData);
            
            console.log('API Response:', response);
            
            if (response.success) {
                e.target.reset();
                await this.loadDonations();
                this.loadDashboard();
                this.showNotification('Donation listed successfully! Organizations will be notified.', 'success');
            } else {
                this.showNotification('Failed to create donation listing', 'error');
            }
        } catch (error) {
            console.error('Error creating donation:', error);
            this.showNotification(error.message || 'Failed to create donation listing. Please try again.', 'error');
        }
    }

    async claimDonation(donationId) {
        if (this.currentUser.role !== 'food_recipient') {
            this.showNotification('Only food recipients can claim donations', 'error');
            return;
        }

        try {
            const response = await this.makeApiRequest(`donations/${donationId}`, 'PUT', {
                action: 'claim'
            });
            
            if (response.success) {
                await this.loadDonations();
                this.loadDashboard();
                this.showNotification('Donation claimed successfully!', 'success');
            }
        } catch (error) {
            this.showNotification(error.message || 'Failed to claim donation', 'error');
        }
    }

    async assignVolunteer(donationId) {
        if (this.currentUser.role !== 'volunteer') {
            this.showNotification('Only volunteers can be assigned to donations', 'error');
            return;
        }

        try {
            const response = await this.makeApiRequest(`donations/${donationId}`, 'PUT', {
                action: 'assign_volunteer'
            });
            
            if (response.success) {
                await this.loadDonations();
                this.loadDashboard();
                this.showNotification('Delivery accepted! Please coordinate pickup with the donor.', 'success');
            }
        } catch (error) {
            this.showNotification(error.message || 'Failed to accept delivery', 'error');
        }
    }

    async acceptDelivery(donationId) {
        if (this.currentUser.role !== 'volunteer') {
            this.showNotification('Only volunteers can accept deliveries', 'error');
            return;
        }

        try {
            const response = await this.makeApiRequest(`donations/${donationId}`, 'PUT', {
                action: 'assign_volunteer'
            });
            
            if (response.success) {
                await this.loadDonations();
                this.loadDashboard();
                this.showNotification('Delivery accepted! Please coordinate pickup with the donor.', 'success');
            }
        } catch (error) {
            this.showNotification(error.message || 'Failed to accept delivery', 'error');
        }
    }

    async markPickedUp(donationId) {
        if (this.currentUser.role !== 'volunteer') {
            this.showNotification('Only volunteers can mark pickups', 'error');
            return;
        }

        try {
            const response = await this.makeApiRequest(`donations/${donationId}`, 'PUT', {
                action: 'pickup'
            });
            
            if (response.success) {
                await this.loadDonations();
                this.loadDashboard();
                this.showNotification('Marked as picked up! Now delivering to recipient.', 'success');
            }
        } catch (error) {
            this.showNotification(error.message || 'Failed to mark as picked up', 'error');
        }
    }

    async markDelivered(donationId) {
        if (this.currentUser.role !== 'volunteer') {
            this.showNotification('Only volunteers can mark deliveries', 'error');
            return;
        }

        try {
            const response = await this.makeApiRequest(`donations/${donationId}`, 'PUT', {
                action: 'deliver'
            });
            
            if (response.success) {
                await this.loadDonations();
                this.loadDashboard();
                this.showNotification('Marked as delivered! Waiting for recipient confirmation.', 'success');
            }
        } catch (error) {
            this.showNotification(error.message || 'Failed to mark as delivered', 'error');
        }
    }

    async confirmDelivery(donationId) {
        if (this.currentUser.role !== 'food_recipient') {
            this.showNotification('Only food recipients can confirm deliveries', 'error');
            return;
        }

        try {
            const response = await this.makeApiRequest(`donations/${donationId}`, 'PUT', {
                action: 'confirm_delivery'
            });
            
            if (response.success) {
                await this.loadDonations();
                this.loadDashboard();
                this.showNotification('Delivery confirmed! Thank you for completing this food rescue.', 'success');
            }
        } catch (error) {
            this.showNotification(error.message || 'Failed to confirm delivery', 'error');
        }
    }

    isExpired(expiryTime) {
        if (!expiryTime) return false;
        return new Date(expiryTime) <= new Date();
    }

    isExpiringSoon(expiryTime) {
        if (!expiryTime) return false;
        const expiry = new Date(expiryTime);
        const now = new Date();
        const hoursUntilExpiry = (expiry - now) / (1000 * 60 * 60);
        return hoursUntilExpiry <= 24 && hoursUntilExpiry > 0;
    }

    logout() {
        this.currentUser = null;
        this.authToken = null;
        localStorage.removeItem('foodbridge_user');
        localStorage.removeItem('foodbridge_token');
        
        this.showWelcome();
        this.showNotification('Logged out successfully', 'success');
    }

    showModal(modalId) {
        document.getElementById(modalId).style.display = 'block';
    }

    showNotification(message, type) {
        const existingNotifications = document.querySelectorAll('.notification');
        existingNotifications.forEach(n => n.remove());

        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        setTimeout(() => notification.remove(), 3000);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.dashboardManager = new DashboardManager();
});
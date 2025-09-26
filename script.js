class FoodBridge {
    constructor() {
        this.currentUser = null;
        this.apiBaseUrl = 'http://localhost/AOL/backend';
        this.authToken = localStorage.getItem('foodbridge_token');
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.setupSmoothScrolling();
        this.setupAnimations();
        this.checkAuthStatus();
    }

    setupEventListeners() {
        document.getElementById('loginBtn').addEventListener('click', () => this.showModal('loginModal'));
        document.getElementById('registerBtn').addEventListener('click', () => this.showModal('registerModal'));
        document.getElementById('logoutBtn')?.addEventListener('click', () => this.logout());

        document.querySelectorAll('.close').forEach(closeBtn => {
            closeBtn.addEventListener('click', (e) => {
                e.target.closest('.modal').style.display = 'none';
            });
        });

        document.getElementById('loginForm').addEventListener('submit', (e) => this.handleLogin(e));
        document.getElementById('registerForm').addEventListener('submit', (e) => this.handleRegister(e));

        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                e.target.style.display = 'none';
            }
        });
    }

    setupSmoothScrolling() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth' });
                }
            });
        });
    }

    setupAnimations() {
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }
            });
        }, observerOptions);

        document.querySelectorAll('.stat-card, .step, .contact-card').forEach(el => {
            el.style.opacity = '0';
            el.style.transform = 'translateY(20px)';
            el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
            observer.observe(el);
        });
    }

    showModal(modalId) {
        document.getElementById(modalId).style.display = 'block';
    }

    async checkAuthStatus() {
        const userData = localStorage.getItem('foodbridge_user');
        const token = localStorage.getItem('foodbridge_token');
        
        if (userData && token) {
            this.currentUser = JSON.parse(userData);
            this.authToken = token;
            this.updateAuthUI();
        }
    }

    updateAuthUI() {
        if (this.currentUser) {
            document.getElementById('loginBtn').style.display = 'none';
            document.getElementById('registerBtn').style.display = 'none';
            document.getElementById('userMenu').style.display = 'flex';
            document.getElementById('userGreeting').textContent = `Hello, ${this.currentUser.name}!`;
        } else {
            document.getElementById('loginBtn').style.display = 'block';
            document.getElementById('registerBtn').style.display = 'block';
            document.getElementById('userMenu').style.display = 'none';
        }
    }

    async makeApiRequest(endpoint, method = 'GET', data = null) {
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
                
                localStorage.setItem('foodbridge_user', JSON.stringify(response.user));
                localStorage.setItem('foodbridge_token', response.token);
                
                e.target.reset();
                document.getElementById('loginModal').style.display = 'none';
                this.updateAuthUI();
                this.showNotification('Login successful! Redirecting...', 'success');
                
                // Redirect to dashboard
                setTimeout(() => {
                    window.location.href = 'dashboard.html';
                }, 1500);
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
                this.updateAuthUI();
                this.showNotification('Registration successful! Redirecting...', 'success');
                
                // Redirect to dashboard
                setTimeout(() => {
                    window.location.href = 'dashboard.html';
                }, 1500);
            } else {
                this.showNotification('Registration failed', 'error');
            }
        } catch (error) {
            this.showNotification(error.message || 'Registration failed. Please try again.', 'error');
        }
    }

    logout() {
        this.currentUser = null;
        this.authToken = null;
        localStorage.removeItem('foodbridge_user');
        localStorage.removeItem('foodbridge_token');
        
        this.updateAuthUI();
        this.showNotification('Logged out successfully', 'success');
        
        // Redirect to home if on dashboard
        if (window.location.pathname.includes('dashboard.html')) {
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1000);
        }
    }

    showNotification(message, type) {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        
        // Add to page
        document.body.appendChild(notification);
        
        // Remove after 3 seconds
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }
}

const foodbridge = new FoodBridge();
// Authentication handling
class Auth {
    constructor() {
        this.isAuthenticated = !!localStorage.getItem('user');
        this.checkAuth();
    }

    checkAuth() {
        if (!this.isAuthenticated && !window.location.pathname.includes('farmer-login.html') && !window.location.pathname.includes('login.html') && !window.location.pathname.includes('login-success.html') && !window.location.pathname.includes('index.html')) {
            window.location.href = 'farmer-login.html';
        }
    }

    login(email, password) {
        // Demo: accept any credentials
        const user = {
            email,
            name: email.split('@')[0],
            lastLogin: new Date()
        };
        localStorage.setItem('user', JSON.stringify(user));
        this.isAuthenticated = true;
        window.location.href = 'login-success.html';
    }

    logout() {
        localStorage.removeItem('user');
        this.isAuthenticated = false;
        window.location.href = 'index.html';
    }

    getCurrentUser() {
        return JSON.parse(localStorage.getItem('user'));
    }
}

// Initialize auth
const auth = new Auth();

// Handle login form submission
document.addEventListener('DOMContentLoaded', () => {
    // Only attach login handler on the login page(s)
    if (window.location.pathname.includes('farmer-login.html') || window.location.pathname.includes('login.html')) {
        const loginForm = document.querySelector('form');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const email = document.getElementById('email').value;
                const password = document.getElementById('password').value;
                auth.login(email, password);
            });
        }
    }

    // Add logout button functionality
    const logoutBtn = document.querySelector('.logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => auth.logout());
    }
});
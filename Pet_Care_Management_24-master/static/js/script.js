/**
 * Pet Care Management System - JavaScript
 * Handles client-side interactivity and form validations
 */

// ==================== DOCUMENT READY ====================

document.addEventListener('DOMContentLoaded', function() {
    console.log('Pet Care Management System loaded');
    initializeApp();
    const navToggle = document.querySelector('.nav-toggle');
    const navMenu = document.querySelector('.nav-menu');
    if (navToggle && navMenu) {
        navToggle.addEventListener('click', function() {
            const open = navMenu.classList.toggle('open');
            navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        });
    }
});

// ==================== INITIALIZATION ====================

/**
 * Initialize application features
 */
function initializeApp() {
    // Set minimum date for appointment booking
    setMinimumDate();
    
    // Add form validation
    setupFormValidation();
    
    // Setup confirmation dialogs
    setupConfirmationDialogs();
}

// ==================== DATE FUNCTIONS ====================

/**
 * Set minimum date for appointment date input to today
 */
function setMinimumDate() {
    const dateInput = document.getElementById('appointment_date');
    if (dateInput) {
        const today = new Date().toISOString().split('T')[0];
        dateInput.min = today;
    }
}

/**
 * Format date to readable format
 * @param {string} dateString - Date string (YYYY-MM-DD)
 * @returns {string} Formatted date
 */
function formatDate(dateString) {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString + 'T00:00:00').toLocaleDateString('en-US', options);
}

/**
 * Format time to readable format
 * @param {string} timeString - Time string (HH:MM)
 * @returns {string} Formatted time
 */
function formatTime(timeString) {
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
}

// ==================== FORM VALIDATION ====================

/**
 * Setup form validation for all forms
 */
function setupFormValidation() {
    const forms = document.querySelectorAll('form');
    forms.forEach(form => {
        form.addEventListener('submit', function(e) {
            if (!validateForm(this)) {
                e.preventDefault();
            }
        });
    });
}

/**
 * Validate form inputs
 * @param {HTMLFormElement} form - Form to validate
 * @returns {boolean} True if form is valid
 */
function validateForm(form) {
    const inputs = form.querySelectorAll('input[type="text"], input[type="email"], input[type="password"], select, textarea');
    let isValid = true;

    inputs.forEach(input => {
        if (!input.value.trim() && input.hasAttribute('required')) {
            showFieldError(input, 'This field is required');
            isValid = false;
        } else {
            clearFieldError(input);
        }

        // Email validation
        if (input.type === 'email' && input.value.trim()) {
            if (!isValidEmail(input.value.trim())) {
                showFieldError(input, 'Please enter a valid email');
                isValid = false;
            }
        }

        // Password validation
        if (input.name === 'password' && input.value) {
            if (input.value.length < 6) {
                showFieldError(input, 'Password must be at least 6 characters');
                isValid = false;
            }
        }

        // Confirm password validation
        if (input.name === 'confirm_password') {
            const passwordInput = form.querySelector('input[name="password"]');
            if (input.value !== passwordInput.value) {
                showFieldError(input, 'Passwords do not match');
                isValid = false;
            }
        }
    });

    return isValid;
}

/**
 * Validate email format
 * @param {string} email - Email to validate
 * @returns {boolean} True if email is valid
 */
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

/**
 * Show error message for a field
 * @param {HTMLElement} field - Input field
 * @param {string} message - Error message
 */
function showFieldError(field, message) {
    field.style.borderColor = '#FF6B6B';
    
    // Remove existing error message if any
    const existingError = field.parentElement.querySelector('.field-error');
    if (existingError) {
        existingError.remove();
    }
    
    // Add new error message
    const errorElement = document.createElement('div');
    errorElement.className = 'field-error';
    errorElement.textContent = message;
    errorElement.style.color = '#FF6B6B';
    errorElement.style.fontSize = '0.85rem';
    errorElement.style.marginTop = '0.25rem';
    
    field.parentElement.appendChild(errorElement);
}

/**
 * Clear error message from a field
 * @param {HTMLElement} field - Input field
 */
function clearFieldError(field) {
    field.style.borderColor = '#BDC3C7';
    
    const errorElement = field.parentElement.querySelector('.field-error');
    if (errorElement) {
        errorElement.remove();
    }
}

// ==================== CONFIRMATION DIALOGS ====================

/**
 * Setup confirmation for delete and destructive actions
 */
function setupConfirmationDialogs() {
    // This is handled by inline onclick in HTML templates
    // But we can enhance it here if needed
}

/**
 * Show custom confirmation dialog
 * @param {string} message - Confirmation message
 * @returns {boolean} User's choice
 */
function showConfirmation(message) {
    return confirm(message);
}

// ==================== LOCAL STORAGE UTILITIES ====================

/**
 * Save user preference to local storage
 * @param {string} key - Preference key
 * @param {*} value - Preference value
 */
function savePreference(key, value) {
    try {
        localStorage.setItem('petcare_' + key, JSON.stringify(value));
    } catch (e) {
        console.error('Error saving preference:', e);
    }
}

/**
 * Get user preference from local storage
 * @param {string} key - Preference key
 * @returns {*} Stored value or null
 */
function getPreference(key) {
    try {
        const item = localStorage.getItem('petcare_' + key);
        return item ? JSON.parse(item) : null;
    } catch (e) {
        console.error('Error retrieving preference:', e);
        return null;
    }
}

/**
 * Remove user preference from local storage
 * @param {string} key - Preference key
 */
function removePreference(key) {
    try {
        localStorage.removeItem('petcare_' + key);
    } catch (e) {
        console.error('Error removing preference:', e);
    }
}

// ==================== API UTILITIES ====================

/**
 * Fetch user's appointments via API
 * @returns {Promise<Array>} List of appointments
 */
async function fetchAppointments() {
    try {
        const response = await fetch('/api/appointments');
        if (!response.ok) {
            throw new Error('Failed to fetch appointments');
        }
        return await response.json();
    } catch (error) {
        console.error('Error fetching appointments:', error);
        return [];
    }
}

/**
 * Fetch user's pets via API
 * @returns {Promise<Array>} List of pets
 */
async function fetchPets() {
    try {
        const response = await fetch('/api/pets');
        if (!response.ok) {
            throw new Error('Failed to fetch pets');
        }
        return await response.json();
    } catch (error) {
        console.error('Error fetching pets:', error);
        return [];
    }
}

// ==================== UI UTILITIES ====================

/**
 * Show loading state on an element
 * @param {HTMLElement} element - Element to show loading state
 */
function showLoading(element) {
    element.classList.add('loading');
    element.disabled = true;
}

/**
 * Hide loading state on an element
 * @param {HTMLElement} element - Element to hide loading state
 */
function hideLoading(element) {
    element.classList.remove('loading');
    element.disabled = false;
}

/**
 * Show notification to user
 * @param {string} message - Notification message
 * @param {string} type - Notification type (success, error, warning, info)
 * @param {number} duration - Duration in milliseconds
 */
function showNotification(message, type = 'info', duration = 3000) {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    // Style notification
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        background-color: ${getNotificationColor(type)};
        color: white;
        font-weight: 600;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        z-index: 1000;
        animation: slideInRight 0.3s ease;
    `;
    
    // Add to page
    document.body.appendChild(notification);
    
    // Remove after duration
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, duration);
}

/**
 * Get notification background color based on type
 * @param {string} type - Notification type
 * @returns {string} Color value
 */
function getNotificationColor(type) {
    const colors = {
        success: '#95E1D3',
        error: '#FF6B6B',
        warning: '#FFE66D',
        info: '#4ECDC4'
    };
    return colors[type] || colors.info;
}

// ==================== ANIMATIONS ====================

/**
 * Add fade-in animation to elements
 * @param {HTMLElement} element - Element to animate
 * @param {number} delay - Delay in milliseconds
 */
function fadeIn(element, delay = 0) {
    element.style.animation = `fadeIn 0.5s ease ${delay}ms forwards`;
}

/**
 * Add fade-out animation to elements
 * @param {HTMLElement} element - Element to animate
 * @param {number} delay - Delay in milliseconds
 */
function fadeOut(element, delay = 0) {
    element.style.animation = `fadeOut 0.5s ease ${delay}ms forwards`;
}

// ==================== UTILITY FUNCTIONS ====================

/**
 * Debounce function for expensive operations
 * @param {Function} func - Function to debounce
 * @param {number} wait - Wait time in milliseconds
 * @returns {Function} Debounced function
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * Throttle function to limit function execution
 * @param {Function} func - Function to throttle
 * @param {number} limit - Limit in milliseconds
 * @returns {Function} Throttled function
 */
function throttle(func, limit) {
    let inThrottle;
    return function(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// ==================== PAGE READY CHECKS ====================

/**
 * Check if page is ready for DOM operations
 * @returns {boolean} True if DOM is ready
 */
document.addEventListener('DOMContentLoaded', function() {
    console.log('✅ Pet Care Management System is ready');
});

// ==================== KEYBOARD SHORTCUTS ====================

/**
 * Setup keyboard shortcuts
 */
document.addEventListener('keydown', function(event) {
    // Alt + D: Dashboard
    if (event.altKey && event.key === 'd') {
        const dashboardLink = document.querySelector('a[href*="dashboard"]');
        if (dashboardLink) {
            dashboardLink.click();
        }
    }
    
    // Alt + L: Logout
    if (event.altKey && event.key === 'l') {
        const logoutLink = document.querySelector('a[href*="logout"]');
        if (logoutLink) {
            if (confirm('Are you sure you want to logout?')) {
                logoutLink.click();
            }
        }
    }
});

// ==================== CSS ANIMATIONS ====================

// Add animation styles dynamically
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
    
    @keyframes fadeIn {
        from {
            opacity: 0;
        }
        to {
            opacity: 1;
        }
    }
    
    @keyframes fadeOut {
        from {
            opacity: 1;
        }
        to {
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

console.log('📦 Pet Care Management System v1.0');

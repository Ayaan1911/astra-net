// API Configuration
const API_BASE_URL = 'http://localhost:3000/api'; // Change this to your backend URL

class AuthManager {
    constructor() {
        this.currentStep = 1;
        this.otpTimer = null;
        this.email = '';
        this.initializeEventListeners();
    }

    initializeEventListeners() {
        // Send OTP Button
        document.getElementById('sendOtpBtn').addEventListener('click', () => this.sendOtp());

        // Back Button
        document.getElementById('backBtn').addEventListener('click', () => this.nextStep(1));

        // Step 2 Form Submission
        document.getElementById('step2Form').addEventListener('submit', (e) => this.verifyOtp(e));

        // OTP Inputs Auto-tab
        this.setupOtpInputs();
    }

    nextStep(step) {
        document.querySelectorAll('.step-content').forEach(s => s.classList.remove('active'));
        document.getElementById(`step${step}`).classList.add('active');
        this.currentStep = step;
    }

    async sendOtp() {
        const emailInput = document.getElementById('emailAddr');
        this.email = emailInput.value.trim();

        // Validation
        if (!this.email) {
            this.showError('Please enter email');
            return;
        }

        if (!this.isValidEmail(this.email)) {
            this.showError('Please enter valid email');
            return;
        }

        const sendOtpBtn = document.getElementById('sendOtpBtn');
        sendOtpBtn.disabled = true;
        sendOtpBtn.textContent = 'Sending...';

        try {
            // Call your backend API to send OTP
            const response = await fetch(`${API_BASE_URL}/send-otp`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email: this.email })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to send OTP');
            }

            // Success - show timer and move to step 2
            sendOtpBtn.textContent = 'OTP Sent!';
            this.startOtpTimer();
            this.nextStep(2);
        } catch (error) {
            console.error('Error sending OTP:', error);
            this.showError(error.message || 'Error sending OTP. Please try again.');
            sendOtpBtn.disabled = false;
            sendOtpBtn.textContent = 'Send OTP';
        }
    }

    startOtpTimer() {
        let timeLeft = 60;
        const timerDiv = document.getElementById('timer');

        if (this.otpTimer) clearInterval(this.otpTimer);

        this.otpTimer = setInterval(() => {
            timeLeft--;
            timerDiv.textContent = `Resend OTP in ${timeLeft}s`;

            if (timeLeft <= 0) {
                clearInterval(this.otpTimer);
                const sendOtpBtn = document.getElementById('sendOtpBtn');
                sendOtpBtn.disabled = false;
                sendOtpBtn.textContent = 'Send OTP';
            }
        }, 1000);
    }

    async verifyOtp(e) {
        e.preventDefault();

        const otpInputs = document.querySelectorAll('.otp-input');
        const otp = Array.from(otpInputs).map(o => o.value).join('');

        // Validation
        if (otp.length !== 6) {
            this.showError('Please enter all 6 digits');
            return;
        }

        const submitBtn = document.querySelector('#step2Form .signin-btn');
        submitBtn.disabled = true;
        submitBtn.textContent = 'Verifying...';

        try {
            // Call your backend API to verify OTP
            const response = await fetch(`${API_BASE_URL}/verify-otp`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    email: this.email,
                    otp: otp
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to verify OTP');
            }

            // Success!
            this.showSuccess(`✓ Login successful! Welcome ${this.email}`);

            // Store token if provided by backend
            if (data.token) {
                localStorage.setItem('authToken', data.token);
            }

            // Reset and go back to step 1
            setTimeout(() => {
                this.resetForm();
            }, 2000);
        } catch (error) {
            console.error('Error verifying OTP:', error);
            this.showError(error.message || 'Invalid OTP. Please try again.');
            submitBtn.disabled = false;
            submitBtn.textContent = 'Login';
        }
    }

    resetForm() {
        document.querySelectorAll('form').forEach(f => f.reset());
        document.querySelectorAll('.step-content').forEach(s => s.classList.remove('active'));
        document.getElementById('step1').classList.add('active');

        const sendOtpBtn = document.getElementById('sendOtpBtn');
        sendOtpBtn.disabled = false;
        sendOtpBtn.textContent = 'Send OTP';

        document.getElementById('timer').textContent = '';
        document.getElementById('successMessage').classList.remove('show');
        this.clearErrors();

        this.currentStep = 1;
    }

    showSuccess(message) {
        const successDiv = document.getElementById('successMessage');
        successDiv.textContent = message;
        successDiv.classList.add('show');
    }

    showError(message) {
        alert(message); // You can replace this with a better error display
        // Or create an error div like success message
    }

    clearErrors() {
        const errorElements = document.querySelectorAll('.error-message');
        errorElements.forEach(el => el.remove());
    }

    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    setupOtpInputs() {
        const otpInputs = document.querySelectorAll('.otp-input');

        otpInputs.forEach((input, idx, arr) => {
            // Auto-advance to next input
            input.addEventListener('input', () => {
                if (input.value && idx < arr.length - 1) {
                    arr[idx + 1].focus();
                }
            });

            // Auto-focus previous on backspace
            input.addEventListener('keydown', (e) => {
                if (e.key === 'Backspace' && !input.value && idx > 0) {
                    arr[idx - 1].focus();
                }
            });
        });
    }
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', () => {
    new AuthManager();
});

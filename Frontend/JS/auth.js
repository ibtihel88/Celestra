// ============================================================
//  CELESTRA1 — AUTH.JS  (Login / Register / Google OAuth)
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
    // If already logged in, redirect to profile
    if (Auth.isLoggedIn() && (
        window.location.pathname.includes('login.html') ||
        window.location.pathname.includes('signup.html')
    )) {
        window.location.href = 'profile.html';
        return;
    }

    setupLoginForm();
    setupSignupForm();
    setupGoogleButton();
});

// ─── LOGIN FORM ───────────────────────────────────────────
function setupLoginForm() {
    const form = document.querySelector('.login-form');
    if (!form || !document.getElementById('Login-Header')) return;
    if (window.location.pathname.includes('signup.html')) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const emailEl = form.querySelector('input[type="email"]');
        const passwordEl = form.querySelector('input[type="password"]');
        const btn = form.querySelector('button[type="submit"]');

        if (!emailEl || !passwordEl) return;
        btn.disabled = true;
        btn.textContent = 'Logging in...';

        try {
            await AuthAPI.login(emailEl.value.trim(), passwordEl.value);
            showToast('Welcome back!');
            setTimeout(() => window.location.href = 'profile.html', 800);
        } catch (err) {
            showToast(err.data?.detail || 'Invalid email or password', 'error');
            btn.disabled = false;
            btn.textContent = 'Log in';
        }
    });
}

// ─── SIGNUP FORM ──────────────────────────────────────────
function setupSignupForm() {
    const form = document.querySelector('.login-form');
    if (!form || !window.location.pathname.includes('signup.html')) return;

    const nameEl = form.querySelector('#fullname');
    const emailEl = form.querySelector('#email');
    const passEl = form.querySelector('#password');
    const confirmEl = form.querySelector('#confirmPassword');
    const phoneEl = form.querySelector('#phone');
    const btn = form.querySelector('button[type="submit"]');

    const validators = {
        email: (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
        phone: (val) => /^0[0-9]{9}$/.test(val), // 10 digits, MUST start with 0
        name: (val) => val.trim().length >= 2,
        password: (val) => val.length >= 6,
        confirm: (val) => val === passEl.value && val !== ''
    };

    const setError = (el, message) => {
        const group = el.closest('.input-group');
        group.classList.add('error');
        group.querySelector('.validation-message').textContent = message;
    };

    const clearError = (el) => {
        const group = el.closest('.input-group');
        group.classList.remove('error');
        group.querySelector('.validation-message').textContent = '';
    };

    const validateForm = () => {
        const isNameValid = validators.name(nameEl.value);
        const isEmailValid = validators.email(emailEl.value);
        const isPhoneValid = validators.phone(phoneEl.value);
        const isPassValid = validators.password(passEl.value);
        const isConfirmValid = validators.confirm(confirmEl.value);

        btn.disabled = !(isNameValid && isEmailValid && isPhoneValid && isPassValid && isConfirmValid);
    };

    // Initial state
    btn.disabled = true;

    // Listeners
    nameEl.oninput = () => {
        if (validators.name(nameEl.value)) clearError(nameEl);
        else setError(nameEl, 'Name must be at least 2 characters');
        validateForm();
    };

    emailEl.oninput = () => {
        if (validators.email(emailEl.value)) clearError(emailEl);
        else setError(emailEl, 'Please enter a valid email address');
        validateForm();
    };

    phoneEl.oninput = () => {
        const val = phoneEl.value;
        if (validators.phone(val)) clearError(phoneEl);
        else if (!val.startsWith('0')) setError(phoneEl, 'Phone must start with 0');
        else if (val.length !== 10) setError(phoneEl, 'Phone must be exactly 10 digits');
        else if (!/^\d+$/.test(val)) setError(phoneEl, 'Phone must contain numbers only');
        else setError(phoneEl, 'Invalid phone format (10 digits starting with 0)');
        validateForm();
    };

    passEl.oninput = () => {
        if (validators.password(passEl.value)) clearError(passEl);
        else setError(passEl, 'Password must be at least 6 characters');
        if (confirmEl.value) confirmEl.oninput();
        validateForm();
    };

    confirmEl.oninput = () => {
        if (validators.confirm(confirmEl.value)) clearError(confirmEl);
        else setError(confirmEl, 'Passwords do not match');
        validateForm();
    };

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        if (btn.disabled) return;

        const username = nameEl.value.trim();
        const email = emailEl.value.trim();
        const password = passEl.value;
        const phone = phoneEl.value.trim();

        btn.disabled = true;
        btn.textContent = 'Creating account...';

        try {
            await AuthAPI.register(username, email, password, phone);
            showToast('Account created successfully'); // Using the exact message requested by user
            setTimeout(() => window.location.href = 'profile.html', 900);
        } catch (err) {
            showToast(err.data?.detail || err.data?.username?.[0] || 'Registration failed', 'error');
            btn.disabled = false;
            btn.textContent = 'Create';
        }
    });
}

// ─── GOOGLE SIGN-IN ───────────────────────────────────────
function setupGoogleButton() {
    const container = document.getElementById('google-signin-btn');
    if (!container) return;

    // Load Google Identity Services
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => {
        google.accounts.id.initialize({
            client_id: '440182723781-gni8hss1e98j5pj1odut5jane7brkflu.apps.googleusercontent.com',
            callback: handleGoogleCredential
        });
        google.accounts.id.renderButton(container, {
            theme: 'outline',
            size: 'large',
            width: 300,
            text: 'continue_with'
        });
    };
    document.head.appendChild(script);
}

async function handleGoogleCredential(response) {
    try {
        await AuthAPI.googleLogin(response.credential);
        showToast('Logged in with Google!');
        setTimeout(() => window.location.href = 'profile.html', 800);
    } catch (err) {
        showToast(err?.data?.detail || 'Google login failed. Please try again.', 'error');
    }
}

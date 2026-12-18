// ============================================================
//  CELESTRA — PROFILE CONTROLLER
// ============================================================
// 1. التحقق من تسجيل الدخول باستخدام نظام Auth الموجود في api.js
// Execute immediately to avoid white screen flash
if (!Auth.isLoggedIn()) {
    console.log("No active session found, redirecting to login...");
    window.location.replace('login.html');
}

document.addEventListener('DOMContentLoaded', () => {
    if (!Auth.isLoggedIn()) return;

    const user = Auth.getUser();

    const helloEl = document.querySelector('.hello-text');
    const emailEl = document.querySelector('.user-email');

    if (user) {
        if (helloEl) helloEl.textContent = `Hello, ${user.username || user.first_name || 'User'}`;
        if (emailEl) emailEl.textContent = user.email || '';
    }

    const logoutBtn = document.querySelector('.logout-link');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();

            Auth.clear();

            if (typeof window.showToast === 'function') {
                window.showToast('Logged out successfully');
            }

            setTimeout(() => {
                window.location.replace('index.html');
            }, 800);
        });
    }
});
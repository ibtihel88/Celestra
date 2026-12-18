// ============================================================
//  CELESTRA — API SERVICE LAYER
//  Base URL: http://localhost:8000
// ============================================================
const API_BASE = 'http://localhost:8000';
const GOOGLE_CLIENT_ID = '440182723781-gni8hss1e98j5pj1odut5jane7brkflu.apps.googleusercontent.com';

// ─── TOKEN HELPERS ────────────────────────────────────────
const Auth = {
    getAccess: () => localStorage.getItem('c1_access'),
    getRefresh: () => localStorage.getItem('c1_refresh'),
    getUser: () => JSON.parse(localStorage.getItem('c1_user') || 'null'),
    isLoggedIn: () => !!localStorage.getItem('c1_access'),

    save(access, refresh, user) {
        localStorage.setItem('c1_access', access);
        localStorage.setItem('c1_refresh', refresh);
        localStorage.setItem('c1_user', JSON.stringify(user));
    },

    clear() {
        localStorage.removeItem('c1_access');
        localStorage.removeItem('c1_refresh');
        localStorage.removeItem('c1_user');
    }
};
window.Auth = Auth;

// ─── FETCH WRAPPER ────────────────────────────────────────
async function apiFetch(path, options = {}) {
    const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
    if (Auth.isLoggedIn()) headers['Authorization'] = `Bearer ${Auth.getAccess()}`;

    let res = await fetch(`${API_BASE}${path}`, { ...options, headers });

    // Auto-refresh token on 401
    if (res.status === 401 && Auth.getRefresh()) {
        const refreshRes = await fetch(`${API_BASE}/api/auth/refresh/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refresh: Auth.getRefresh() })
        });
        if (refreshRes.ok) {
            const data = await refreshRes.json();
            const user = Auth.getUser();
            Auth.save(data.access, Auth.getRefresh(), user);
            headers['Authorization'] = `Bearer ${data.access}`;
            res = await fetch(`${API_BASE}${path}`, { ...options, headers });
        } else {
            Auth.clear();
            return null;
        }
    }
    if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw Object.assign(new Error(err.detail || 'Request failed'), { status: res.status, data: err });
    }
    return res.status === 204 ? null : res.json();
}

// ─── AUTH API ─────────────────────────────────────────────
const AuthAPI = {
    async login(email, password) {
        const data = await apiFetch('/api/auth/login/', {
            method: 'POST',
            body: JSON.stringify({ email, password })
        });
        Auth.save(data.access, data.refresh, data.user);
        return data;
    },

    async register(username, email, password, phone) {
        const data = await apiFetch('/api/auth/register/', {
            method: 'POST',
            body: JSON.stringify({ username, email, password, phone })
        });
        Auth.save(data.access, data.refresh, data.user);
        return data;
    },

    async googleLogin(credential) {
        const data = await apiFetch('/api/auth/google/', {
            method: 'POST',
            body: JSON.stringify({ credential })
        });
        Auth.save(data.access, data.refresh, data.user);
        return data;
    },

    logout() {
        Auth.clear();
        window.location.href = 'login.html';
    }
};
window.AuthAPI = AuthAPI;

// ─── CATALOG API ──────────────────────────────────────────
const CatalogAPI = {
    getProducts(params = {}) {
        const qs = new URLSearchParams(params).toString();
        return apiFetch(`/api/catalog/products/${qs ? '?' + qs : ''}`);
    },
    getProduct(id) {
        return apiFetch(`/api/catalog/products/${id}/`);
    },
    getCategories() {
        return apiFetch('/api/catalog/categories/');
    },
    getCategory(id) {
        return apiFetch(`/api/catalog/categories/${id}/`);
    },
    getCollections() {
        return apiFetch('/api/catalog/collections/');
    }
};

window.CatalogAPI = CatalogAPI;

// ─── CART API ─────────────────────────────────────────────
const CartAPI = {
    getCart() { return apiFetch('/api/cart/current/'); },
    addItem(product_id, quantity = 1, variant_id = null) {
        return apiFetch('/api/cart/add/', {
            method: 'POST',
            body: JSON.stringify({ product_id, quantity, variant_id })
        });
    },
    updateItem(item_id, quantity) {
        return apiFetch('/api/cart/update/', {
            method: 'POST',
            body: JSON.stringify({ item_id, quantity })
        });
    },
    removeItem(item_id) {
        return apiFetch('/api/cart/remove/', {
            method: 'POST',
            body: JSON.stringify({ item_id })
        });
    }
};
window.CartAPI = CartAPI;

// ─── ORDERS API ───────────────────────────────────────────
const OrderAPI = {
    checkout(payload) {
        return apiFetch('/api/orders/checkout/', {
            method: 'POST',
            body: JSON.stringify(payload)
        });
    },
    getOrders() { return apiFetch('/api/orders/'); },
    cancelOrder(id) {
        return apiFetch(`/api/orders/${id}/`, {
            method: 'PUT'
        });
    }
};
window.OrderAPI = OrderAPI;

// ─── ADDRESSES API ────────────────────────────────────────
const AddressAPI = {
    list() {
        return apiFetch('/api/users/addresses/');
    },
    create(payload) {
        return apiFetch('/api/users/addresses/', {
            method: 'POST',
            body: JSON.stringify(payload)
        });
    },
    update(addressId, payload) {
        return apiFetch(`/api/users/addresses/${addressId}/`, {
            method: 'PUT',
            body: JSON.stringify(payload)
        });
    },
    remove(addressId) {
        return apiFetch(`/api/users/addresses/${addressId}/`, {
            method: 'DELETE'
        });
    }
};
window.AddressAPI = AddressAPI;

// ─── CHATBOT API ──────────────────────────────────────────
const ChatbotAPI = {
    send(message, history = [], page_context = {}, memory = {}) {
        return apiFetch('/api/chatbot/message/', {
            method: 'POST',
            body: JSON.stringify({ message, history, page_context, memory })
        });
    }
};
window.ChatbotAPI = ChatbotAPI;

// ─── CART BADGE UPDATER ───────────────────────────────────
async function updateCartBadge() {
    if (!Auth.isLoggedIn()) return;
    try {
        const cart = await CartAPI.getCart();
        const total = (cart?.items || []).reduce((s, i) => s + i.quantity, 0);
        document.querySelectorAll('.cart-badge').forEach(b => {
            b.textContent = total;
            b.style.display = total > 0 ? 'flex' : 'none';
        });
    } catch (_) { }
}
window.updateCartBadge = updateCartBadge;

// ─── TOAST NOTIFICATION ───────────────────────────────────
function showToast(message, type = 'success') {
    const existing = document.querySelector('.c1-toast');
    if (existing) existing.remove();
    const toast = document.createElement('div');
    toast.className = `c1-toast c1-toast--${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.classList.add('show'), 10);
    setTimeout(() => { toast.classList.remove('show'); setTimeout(() => toast.remove(), 400); }, 3500);
}
window.showToast = showToast;

// ─── HEADER AUTH STATE ────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
    updateCartBadge();
    updateAuthHeader();
});

function updateAuthHeader() {
    const isLoggedIn = Auth.isLoggedIn();
    const user = isLoggedIn ? Auth.getUser() : null;

    const profileLinks = document.querySelectorAll('a[href="profile.html"], a[href="login.html"]');
    profileLinks.forEach(link => {
        // Target only the user icon links
        if (link.querySelector('img[src*="user.svg"]')) {
            if (isLoggedIn) {
                link.href = 'profile.html';
                if (user) {
                    link.setAttribute('title', user.username || user.email);
                }
            } else {
                link.href = 'login.html';
                link.removeAttribute('title');
            }
        }
    });
}

// ============================================================
//  CELESTRA1 — CHECKOUT.JS  (API-connected)
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
    if (!Auth.isLoggedIn()) {
        showToast('Please log in to checkout', 'info');
        setTimeout(() => window.location.href = 'login.html', 1200);
        return;
    }
    loadCheckoutSummary();
    populateUserInfo();

    const form = document.querySelector('form');
    if (form) form.addEventListener('submit', handleCheckout);
    setupBaridiMobUI();
});

async function populateUserInfo() {
    const user = Auth.getUser();
    if (user) {
        const form = document.querySelector('form');
        if (!form) return;

        const fullNameInput = form.querySelector('input[placeholder="Celestra1"]');
        const emailInput = form.querySelector('input[type="email"]');
        const phoneInput = document.getElementById('checkout-phone');
        if (fullNameInput) fullNameInput.value = user.full_name || user.username || user.first_name || '';
        if (emailInput) emailInput.value = user.email || '';
        if (phoneInput) phoneInput.value = user.phone || '';

        try {
            const addresses = await AddressAPI.list();
            const addressSelect = document.getElementById('address-selector');
            if (addressSelect) {
                addressSelect.innerHTML = '<option value="">-- Another Address --</option>';
                if (addresses && addresses.length > 0) {
                    addresses.forEach((addr, index) => {
                        const option = document.createElement('option');
                        option.value = index;
                        option.textContent = `${addr.label ? addr.label + ' - ' : ''}${addr.street}, ${addr.city}`;
                        addressSelect.appendChild(option);
                    });

                    addressSelect.addEventListener('change', (e) => {
                        const idx = e.target.value;
                        const wilayaInput = document.getElementById('checkout-wilaya');
                        const streetInput = document.getElementById('checkout-street');

                        if (idx !== "") {
                            const addr = addresses[idx];
                            if (wilayaInput) wilayaInput.value = addr.city || '';
                            if (streetInput) streetInput.value = addr.street || '';
                        } else {
                            if (wilayaInput) wilayaInput.value = '';
                            if (streetInput) streetInput.value = '';
                        }
                    });

                    // Auto-select the first one by default
                    addressSelect.value = "0";
                    addressSelect.dispatchEvent(new Event('change'));
                } else {
                    addressSelect.innerHTML = '<option value="">No saved addresses found. Please add one in your profile.</option>';
                }
            }
        } catch (e) {
            console.error('Failed to fetch addresses:', e);
        }
    }
}

let baridiMobValidated = false;

function setupBaridiMobUI() {
    const radios = document.querySelectorAll('input[name="payment-method"]');
    const hint = document.getElementById('baridimob-hint');
    const modal = document.getElementById('baridimob-modal');
    const cancel = document.getElementById('bm-cancel');
    const bmForm = document.getElementById('baridimob-form');

    radios.forEach(radio => {
        radio.addEventListener('change', () => {
            const isBaridiMob = getPaymentMethod() === 'baridimob';
            hint.style.display = isBaridiMob ? 'block' : 'none';
            if (!isBaridiMob) baridiMobValidated = false;
        });
    });

    cancel?.addEventListener('click', () => {
        modal.style.display = 'none';
    });

    bmForm?.addEventListener('submit', (e) => {
        e.preventDefault();
        const card = document.getElementById('bm-card-number')?.value?.replace(/\s+/g, '');
        const name = document.getElementById('bm-card-name')?.value?.trim();
        const expiry = document.getElementById('bm-expiry')?.value?.trim();
        const cvv = document.getElementById('bm-cvv')?.value?.trim();

        if (!/^\d{16}$/.test(card || '')) {
            showToast('Invalid card number (must be 16 digits)', 'error');
            return;
        }
        if (!name || name.length < 3) {
            showToast('Please enter card holder name', 'error');
            return;
        }
        if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry || '')) {
            showToast('Invalid expiry format (MM/YY)', 'error');
            return;
        }
        if (!/^\d{3}$/.test(cvv || '')) {
            showToast('Invalid CVV (3 digits)', 'error');
            return;
        }

        baridiMobValidated = true;
        modal.style.display = 'none';
        showToast('BaridiMob payment info confirmed');
    });
}

function getPaymentMethod() {
    return document.querySelector('input[name="payment-method"]:checked')?.value || 'cash';
}

async function loadCheckoutSummary() {
    const container = document.getElementById('checkout-items-container');
    const totalEl = document.getElementById('checkout-total-amount');
    if (!container) return;

    container.innerHTML = '<div class="order-item">Loading...</div>';

    try {
        const cart = await CartAPI.getCart();
        const items = cart?.items || [];

        if (!items.length) {
            container.innerHTML = '<div class="order-item">Your cart is empty</div>';
            if (totalEl) totalEl.innerText = '0 DA';
            return;
        }

        let grand = 0;
        let html = '';
        items.forEach(item => {
            const price = parseFloat(item.unit_price_snapshot || item.product_price || 0);
            const sub = price * item.quantity;
            grand += sub;
            html += `<div class="order-item">
                <span class="p-name">${item.product_name || 'Product'}</span>
                <span class="p-qty">${item.quantity}</span>
                <span class="p-sub">${sub.toLocaleString('fr-DZ')} DA</span>
            </div>`;
        });

        container.innerHTML = html;
        if (totalEl) totalEl.innerText = `${grand.toLocaleString('fr-DZ')} DA`;
    } catch (e) {
        container.innerHTML = `<div class="order-item" style="color:red;">Error: ${e.message}</div>`;
    }
}

async function handleCheckout(e) {
    e.preventDefault();
    const btn = e.target.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.textContent = 'Placing order...';

    const form = e.target;
    const city = document.getElementById('checkout-wilaya')?.value?.trim() || form.querySelector('input[placeholder="Constantine"]')?.value?.trim();
    const street = document.getElementById('checkout-street')?.value?.trim() || form.querySelector('input[placeholder="Université Constantine 2"]')?.value?.trim();
    const fullName = form.querySelector('input[placeholder="Celestra1"]')?.value?.trim();
    const email = form.querySelector('input[type="email"]')?.value?.trim();
    const phone = document.getElementById('checkout-phone')?.value?.trim();
    const notes = form.querySelector('textarea')?.value?.trim();
    const delivery = form.querySelector('input[name="delivery"]:checked')?.nextSibling?.textContent?.trim();
    const paymentMethod = getPaymentMethod();

    if (paymentMethod === 'baridimob' && !baridiMobValidated) {
        const modal = document.getElementById('baridimob-modal');
        if (modal) modal.style.display = 'flex';
        showToast('Enter your BaridiMob card info first', 'info');
        btn.disabled = false;
        btn.textContent = 'Complete Order';
        return;
    }

    if (!city || !street) {
        showToast('Please fill in your address', 'error');
        btn.disabled = false;
        btn.textContent = 'Complete Order';
        return;
    }

    try {
        const order = await OrderAPI.checkout({
            city,
            street,
            zip: '25000',
            country: 'Algeria',
            label: delivery || 'Checkout Address',
            notes: `${notes || ''}${notes ? ' | ' : ''}Payment: ${paymentMethod} | Phone: ${phone || 'N/A'}`
        });

        // Success page
        document.querySelector('.checkout-container').innerHTML = `
            <div style="text-align:center;padding:60px 20px;">
                <div style="font-size:4rem;margin-bottom:20px;">✅</div>
                <h2 style="font-family:'Lavishly Yours',cursive;font-size:2.5rem;margin-bottom:15px;">Order Placed!</h2>
                <p style="font-size:1.1rem;color:#555;margin-bottom:10px;">Thank you, ${fullName || 'valued customer'}!</p>
                <p style="color:#888;margin-bottom:30px;">Order #${order.id?.substring(0, 8).toUpperCase() || 'N/A'} has been confirmed.</p>
                <a href="index.html" style="display:inline-block;background:#2c1a0e;color:#fff;padding:14px 32px;border-radius:8px;text-decoration:none;font-weight:600;">Continue Shopping</a>
            </div>`;
    } catch (err) {
        showToast(err.data?.detail || 'Checkout failed. Please try again.', 'error');
        btn.disabled = false;
        btn.textContent = 'Complete Order';
    }
}
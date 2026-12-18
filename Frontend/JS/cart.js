// ============================================================
//  CELESTRA1 — CART.JS  (API-connected)
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
    renderCart();
});

async function renderCart() {
    const body   = document.querySelector('.cart-table tbody');
    const total  = document.querySelector('.total-amount');
    if (!body) return;

    if (!Auth.isLoggedIn()) {
        body.innerHTML = `<tr><td colspan="6" style="text-align:center;padding:30px;">
            <p>Please <a href="login.html" style="color:#8B6914;font-weight:600;">log in</a> to view your cart.</p>
        </td></tr>`;
        if (total) total.innerText = '0 DA';
        return;
    }

    body.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:20px;">Loading cart...</td></tr>';

    try {
        const cart = await CartAPI.getCart();
        const items = cart?.items || [];

        if (!items.length) {
            body.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:30px;">Your cart is empty</td></tr>';
            if (total) total.innerText = '0 DA';
            return;
        }

        let grand = 0;
        let html  = '';

        items.forEach(item => {
            const price    = parseFloat(item.unit_price_snapshot || item.product_price || 0);
            const qty      = item.quantity;
            const sub      = price * qty;
            grand         += sub;
            const img      = item.product_image || 'img/Interface/H.Catalog.png';
            const name     = item.product_name || 'Product';
            const variant  = item.variant_size ? ` — ${item.variant_color || ''} ${item.variant_size}`.trim() : '';

            html += `
            <tr>
                <td><button class="remove-btn" onclick="removeItem('${item.id}')">
                    <img src="Icons/croix-cercle.svg" alt="Remove" width="20">
                </button></td>
                <td><img src="${img}" class="cart-product-img" width="80" style="border-radius:8px;object-fit:cover;"></td>
                <td class="product-name">${name}<br><small style="color:#999">${variant}</small></td>
                <td class="price">${price.toLocaleString('fr-DZ')} DA</td>
                <td>
                    <div class="qty-box">
                        <input type="number" value="${qty}" min="1"
                               onchange="updateQty('${item.id}', this.value)"
                               style="width:55px;text-align:center;">
                    </div>
                </td>
                <td class="subtotal">${sub.toLocaleString('fr-DZ')} DA</td>
            </tr>`;
        });

        body.innerHTML = html;
        if (total) total.innerText = `${grand.toLocaleString('fr-DZ')} DA`;
    } catch (e) {
        body.innerHTML = `<tr><td colspan="6" style="text-align:center;color:red;padding:20px;">Failed to load cart. ${e.message}</td></tr>`;
    }
}

window.removeItem = async function(itemId) {
    try {
        await CartAPI.removeItem(itemId);
        showToast('Item removed from cart');
        renderCart();
        updateCartBadge();
    } catch (e) {
        showToast('Failed to remove item', 'error');
    }
};

window.updateQty = async function(itemId, qty) {
    qty = parseInt(qty);
    if (qty < 1) return;
    try {
        await CartAPI.updateItem(itemId, qty);
        renderCart();
        updateCartBadge();
    } catch (e) {
        showToast('Failed to update quantity', 'error');
    }
};

window.goToCheckout = function() {
    if (!Auth.isLoggedIn()) {
        showToast('Please log in first', 'info');
        setTimeout(() => window.location.href = 'login.html', 1200);
        return;
    }
    window.location.href = 'checkout.html';
};
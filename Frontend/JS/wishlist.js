// ============================================================
//  CELESTRA1 — WISHLIST.JS
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
    renderWishlist();
});

function renderWishlist() {
    const body = document.getElementById('wishlist-items');
    if (!body) return;

    let wl = JSON.parse(localStorage.getItem('Celestra1Wishlist') || '[]');

    if (!wl.length) {
        body.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:40px;">Your wishlist is empty</td></tr>';
        return;
    }

    body.innerHTML = wl.map((item, idx) => {
        const img   = item.images?.[0]?.url || item.image || 'img/Interface/H.Catalog.png';
        const price = parseFloat(item.base_price || item.price || 0).toLocaleString('fr-DZ');
        return `<tr>
            <td><button class="remove-btn" onclick="removeFromWishlist(${idx})">
                <img src="Icons/croix-cercle.svg" alt="Remove" width="25">
            </button></td>
            <td><img src="${img}" class="cart-product-img" width="100" style="border-radius:8px;object-fit:cover;"></td>
            <td class="product-name">${item.name}</td>
            <td class="price">${price} DA</td>
            <td class="stock-status in-stock">In Stock</td>
            <td><button class="add-to-cart-btn" onclick="moveToCart(${idx})">Add to Cart</button></td>
        </tr>`;
    }).join('');
}

window.removeFromWishlist = function(idx) {
    let wl = JSON.parse(localStorage.getItem('Celestra1Wishlist') || '[]');
    wl.splice(idx, 1);
    localStorage.setItem('Celestra1Wishlist', JSON.stringify(wl));
    renderWishlist();
};

window.moveToCart = async function(idx) {
    let wl = JSON.parse(localStorage.getItem('Celestra1Wishlist') || '[]');
    const item = wl[idx];
    if (!item) return;

    if (!Auth.isLoggedIn()) {
        showToast('Please log in to add items to cart', 'info');
        setTimeout(() => window.location.href = 'login.html', 1200);
        return;
    }

    try {
        await CartAPI.addItem(item.id);
        showToast(`${item.name} added to cart!`);
        updateCartBadge();
    } catch (e) {
        showToast('Failed to add to cart', 'error');
    }
};
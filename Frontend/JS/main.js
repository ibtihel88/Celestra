// ============================================================
//  CELESTRA — MAIN.JS  (API-connected)
// ============================================================

// ─── CAROUSEL IMAGES (static – from local Products folder) ─
const carouselImages = [
    'Products/Images/Armchair, Djurmo gray-white 1.avif',
    'Products/Images/3-seat sofa, Djurmo gray-white 1.avif',
    'Products/Images/Table, oak veneer-oak veneer 1.jpg'
];
let currentCarouselIndex = 0;

// ─── PAGE STATE ───────────────────────────────────────────
let allProducts    = [];
let allCollections = [];
let currentPage    = 1;
const ITEMS_HOME   = 4;
const ITEMS_PAGE   = 12;
const isHomePage   = window.location.pathname.includes('index.html') || window.location.pathname.endsWith('/');
const isCatalogPage= window.location.pathname.includes('catalog.html');

// ─── DOM READY ────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', async () => {
    if (typeof setupCarousel === 'function') setupCarousel();
    
    if (isHomePage || isCatalogPage) {
        await loadProducts();
    }
    
    if (typeof loadCollections === 'function' && !window.location.pathname.includes('collections.html')) {
        await loadCollections();
    }
    
    if (typeof setupSearch === 'function') setupSearch();

    if (document.getElementById('featured-collections-container')) {
        if (typeof renderFeaturedCollections === 'function') renderFeaturedCollections();
    }
});

// ─── PRODUCTS ─────────────────────────────────────────────
async function loadProducts() {
    try {
        const data = await CatalogAPI.getProducts();
        allProducts = data.results || data || [];
        updateDisplay();
    } catch (e) {
        console.error('Failed to load products:', e);
    }
}

function renderProducts(list) {
    const grid = document.getElementById('products-grid');
    if (!grid) return;
    grid.innerHTML = '';
    if (!list.length) {
        grid.innerHTML = '<p class="empty-message">No products found.</p>';
        return;
    }
    list.forEach(product => {
        const mainImage = (product.images && product.images.length)
            ? product.images.sort((a,b) => a.sort_order - b.sort_order)[0].url
            : 'img/Interface/H.Catalog.png';
        const price = parseFloat(product.base_price || 0).toLocaleString('fr-DZ');
        const catName = product.category_name || 'Furniture';
        const collName = product.collection_name ? ` | ${product.collection_name}` : '';

        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <a href="product-details.html?id=${product.id}" class="product-link">
                <div class="product-image" style="background: url('${mainImage}') center/cover no-repeat"></div>
                <div class="product-info">
                    <h4 class="product-collection">${catName}${collName}</h4>
                    <p class="product-name">${product.name}</p>
                </a>
                    <div class="product-footer">
                        <span class="product-price">${price} DA</span>
                        <div class="product-actions">
                            <button onclick="addToCart('${product.id}')" class="action-btn cart-add" aria-label="Add to cart" data-id="${product.id}"></button>
                            <button onclick="addToWishlistLocal('${product.id}')" class="action-btn heart" aria-label="Add to wishlist" data-id="${product.id}"></button>
                        </div>
                    </div>
                </div>`;
        grid.appendChild(card);
    });
}

// Global helper for local wishlist
window.addToWishlistLocal = function(id) {
    let wl = JSON.parse(localStorage.getItem('Celestra1Wishlist') || '[]');
    let p = allProducts.find(x => x.id === id);
    if (!p && typeof currentProducts !== 'undefined') {
        p = currentProducts.find(x => x.id === id);
    }
    if (p && !wl.some(i => i.id === id)) {
        wl.push(p);
        localStorage.setItem('Celestra1Wishlist', JSON.stringify(wl));
        showToast('Added to wishlist!');
    } else {
        showToast('Already in wishlist!', 'info');
    }
};

function updateDisplay() {
    if (!allProducts.length) return;
    if (isHomePage) {
        renderProducts(allProducts.slice(0, ITEMS_HOME));
    } else {
        const start = (currentPage - 1) * ITEMS_PAGE;
        renderProducts(allProducts.slice(start, start + ITEMS_PAGE));
        renderPagination(allProducts.length);
    }
}

function renderPagination(total) {
    const container = document.querySelector('.numeration');
    if (!container || isHomePage) return;
    const totalPages = Math.ceil(total / ITEMS_PAGE);
    if (totalPages <= 1) { container.innerHTML = ''; return; }

    let html = `<div class="page-arrow prev ${currentPage===1?'disabled':''}" onclick="changePage(${currentPage-1})"><img src="Icons/arrow-down-s-line.svg" alt="prev"></div>`;
    for (let i = 1; i <= totalPages; i++) {
        html += `<div class="page-num ${i===currentPage?'active':''}" onclick="changePage(${i})">${i}</div>`;
    }
    html += `<div class="page-arrow next ${currentPage===totalPages?'disabled':''}" onclick="changePage(${currentPage+1})"><img src="Icons/arrow-down-s-line.svg" alt="next"></div>`;
    container.innerHTML = html;
}

window.changePage = function(page) {
    const total = allProducts.length;
    const totalPages = Math.ceil(total / ITEMS_PAGE);
    if (page < 1 || page > totalPages) return;
    currentPage = page;
    updateDisplay();
    window.scrollTo({ top: 0, behavior: 'smooth' });
};

// ─── ADD TO CART (API) ────────────────────────────────────
window.addToCart = async function(productId) {
    if (!Auth.isLoggedIn()) {
        showToast('Please log in to add items to cart', 'info');
        setTimeout(() => window.location.href = 'login.html', 1200);
        return;
    }
    try {
        await CartAPI.addItem(productId);
        const product = allProducts.find(p => p.id == productId);
        showToast(`${product ? product.name : 'Item'} added to cart!`);
        updateCartBadge();
    } catch (e) {
        showToast(e.message || 'Failed to add to cart', 'error');
    }
};

// ─── WISHLIST (localStorage fallback for guests) ──────────
window.addToWishlistLocal = function(productId) {
    const product = allProducts.find(p => p.id == productId);
    if (!product) return;
    let wl = JSON.parse(localStorage.getItem('Celestra1Wishlist') || '[]');
    if (!wl.some(i => i.id == productId)) {
        wl.push(product);
        localStorage.setItem('Celestra1Wishlist', JSON.stringify(wl));
        showToast(`${product.name} added to wishlist!`);
    } else {
        showToast(`${product.name} is already in your wishlist.`, 'info');
    }
};

// ─── SEARCH ───────────────────────────────────────────────
function setupSearch() {
    const input  = document.getElementById('search-input');
    const button = document.getElementById('search-button');
    if (!input || !button) return;

    const doSearch = async () => {
        const term = input.value.trim();
        if (!term) { currentPage = 1; await loadProducts(); return; }
        try {
            const data = await CatalogAPI.getProducts({ search: term });
            allProducts = data.results || data || [];
            currentPage = 1;
            updateDisplay();
        } catch (_) {}
    };

    button.addEventListener('click', e => { e.preventDefault(); doSearch(); });
    input.addEventListener('keypress', e => { if (e.key === 'Enter') doSearch(); });
}

// ─── COLLECTIONS ──────────────────────────────────────────
async function loadCollections() {
    try {
        const data = await CatalogAPI.getCollections();
        allCollections = Array.isArray(data) ? data : (data.results || []);
        // Also update window.collections for compatibility
        window.collections = allCollections;
    } catch (e) {
        console.error('Failed to load collections:', e);
    }
}

function renderFeaturedCollections() {
    const container = document.getElementById('featured-collections-container');
    if (!container) return;
    
    const list = [...allCollections].sort((a,b) => new Date(b.created_at||0) - new Date(a.created_at||0)).slice(0, 3);
    if (!list.length) { container.innerHTML = '<p class="empty-message">No collections available</p>'; return; }

    container.innerHTML = list.map(c => {
        const imageUrl = c.image_url || c.image || 'img/Interface/Silent Canvas.jpg';
        return `
        <div class="collection-card">
            <a href="collection-detail.html?name=${encodeURIComponent(c.name)}">
                <div class="collection-image" style="background: url('${imageUrl}') center/cover"></div>
                <h3 class="collection-name">${c.name}</h3>
                <p class="collection-description">${(c.description||'').substring(0,120)}...</p>
            </a>
        </div>`;
    }).join('');
}

// ─── CAROUSEL ─────────────────────────────────────────────
function setupCarousel() {
    const imgEl  = document.getElementById('carousel-main-img');
    const dots   = document.getElementById('dots-container');
    const prev   = document.getElementById('prev-btn');
    const next   = document.getElementById('next-btn');
    if (!imgEl) return;

    function update() {
        imgEl.style.backgroundImage = `url('${carouselImages[currentCarouselIndex]}')`;
        document.querySelectorAll('.dot').forEach((d,i) => d.classList.toggle('active', i === currentCarouselIndex));
    }

    if (dots) {
        dots.innerHTML = '';
        carouselImages.forEach((_, i) => {
            const d = document.createElement('span');
            d.className = 'dot' + (i === 0 ? ' active' : '');
            d.onclick = () => { currentCarouselIndex = i; update(); };
            dots.appendChild(d);
        });
    }

    if (next) next.addEventListener('click', () => { currentCarouselIndex = (currentCarouselIndex+1)%carouselImages.length; update(); });
    if (prev) prev.addEventListener('click', () => { currentCarouselIndex = (currentCarouselIndex-1+carouselImages.length)%carouselImages.length; update(); });
    update();
    setInterval(() => { currentCarouselIndex = (currentCarouselIndex+1)%carouselImages.length; update(); }, 4000);
}

// Expose for product-details compatibility

// Expose for product-details compatibility
window.products = { find: (fn) => allProducts.find(fn) };

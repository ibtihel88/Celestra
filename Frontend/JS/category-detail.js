// ============================================================
//  CELESTRA1 — CATEGORY-DETAIL.JS  (API-connected)
// ============================================================
let catProducts = [];
let catCurrentPage = 1;
const CAT_ITEMS_PAGE = 12;

document.addEventListener('DOMContentLoaded', async () => {
    const params  = new URLSearchParams(window.location.search);
    const catName = decodeURIComponent(params.get('name') || '');
    if (!catName) { showError('Category not specified.'); return; }

    document.title = `${catName} - Celestra1`;
    const titleEl = document.getElementById('category-title');
    if (titleEl) titleEl.textContent = catName;

    await loadCategoryProducts(catName);
    setupSearch(catName);
});

async function loadCategoryProducts(catName) {
    try {
        // Get all categories to find the matching ID
        const cats = await CatalogAPI.getCategories();
        const catList = cats.results || cats || [];
        const cat  = catList.find(c => c.name.toLowerCase() === catName.toLowerCase());

        const params = cat ? { category: cat.id } : { search: catName };
        const data   = await CatalogAPI.getProducts(params);
        catProducts = data.results || data || [];
        catCurrentPage = 1;
        renderProductGrid();
    } catch (e) {
        showError('Failed to load products.');
    }
}

function renderProductGrid() {
    const grid = document.getElementById('products-grid');
    if (!grid) return;
    const start    = (catCurrentPage - 1) * CAT_ITEMS_PAGE;
    const paginated = catProducts.slice(start, start + CAT_ITEMS_PAGE);

    if (!paginated.length) {
        grid.innerHTML = '<p class="empty-message">No products found in this category.</p>';
        const pag = document.getElementById('pagination');
        if (pag) pag.innerHTML = '';
        return;
    }

    grid.innerHTML = paginated.map(product => {
        const img   = product.images?.[0]?.url || 'img/Interface/H.Catalog.png';
        const price = parseFloat(product.base_price||0).toLocaleString('fr-DZ');
        const cat   = product.category?.name || '';
        return `<div class="product-card">
            <a href="product-details.html?id=${product.id}" class="product-link">
                <div class="product-image" style="background:url('${img}') center/cover"></div>
                <div class="product-info">
                    <h4 class="product-collection">${cat}</h4>
                    <p class="product-name">${product.name}</p>
            </a>
                    <div class="product-footer">
                        <span class="product-price">${price} DA</span>
                        <div class="product-actions">
                            <button onclick="addToCart('${product.id}')" class="action-btn cart-add" aria-label="Add to cart"></button>
                            <button onclick="addToWishlistLocal('${product.id}')" class="action-btn heart" aria-label="Wishlist"></button>
                        </div>
                    </div>
                </div>
        </div>`;
    }).join('');

    renderPagination();
}

function renderPagination() {
    const container = document.getElementById('pagination');
    if (!container) return;
    const totalPages = Math.ceil(catProducts.length / CAT_ITEMS_PAGE);
    if (totalPages <= 1) { container.innerHTML = ''; return; }

    let html = '<div class="numeration">';
    html += `<div class="page-arrow prev ${catCurrentPage===1?'disabled':''}" onclick="changeCatPage(${catCurrentPage-1})"><img src="Icons/arrow-down-s-line.svg" alt="prev"></div>`;
    for (let i=1; i<=totalPages; i++) html += `<div class="page-num ${i===catCurrentPage?'active':''}" onclick="changeCatPage(${i})">${i}</div>`;
    html += `<div class="page-arrow next ${catCurrentPage===totalPages?'disabled':''}" onclick="changeCatPage(${catCurrentPage+1})"><img src="Icons/arrow-down-s-line.svg" alt="next"></div>`;
    html += '</div>';
    container.innerHTML = html;
}

window.changeCatPage = function(p) {
    const total = Math.ceil(catProducts.length / CAT_ITEMS_PAGE);
    if (p < 1 || p > total) return;
    catCurrentPage = p;
    renderProductGrid();
    window.scrollTo({ top: 0, behavior: 'smooth' });
};

function setupSearch(catName) {
    const inp = document.getElementById('search-input');
    const btn = document.getElementById('search-button');
    if (!inp || !btn) return;

    const doSearch = () => {
        const term = inp.value.toLowerCase().trim();
        if (!term) { loadCategoryProducts(catName); return; }
        const filtered = catProducts.filter(p => p.name.toLowerCase().includes(term));
        const backup = catProducts;
        catProducts = filtered;
        catCurrentPage = 1;
        renderProductGrid();
        catProducts = backup;
    };

    btn.addEventListener('click', doSearch);
    inp.addEventListener('keypress', e => { if (e.key === 'Enter') doSearch(); });
}

function showError(msg) {
    const g = document.getElementById('products-grid');
    if (g) g.innerHTML = `<p class="error-message">${msg}</p>`;
}

// Cart/wishlist helpers (use globals from main.js or define locally)
window.addToCart = window.addToCart || async function(id) {
    if (!Auth.isLoggedIn()) { showToast('Please log in', 'info'); return; }
    try { await CartAPI.addItem(id); showToast('Added to cart!'); updateCartBadge(); }
    catch (e) { showToast('Failed', 'error'); }
};
window.addToWishlistLocal = window.addToWishlistLocal || function(id) {
    let wl = JSON.parse(localStorage.getItem('Celestra1Wishlist')||'[]');
    const p = catProducts.find(x => x.id == id);
    if (p && !wl.some(i => i.id == id)) { wl.push(p); localStorage.setItem('Celestra1Wishlist', JSON.stringify(wl)); showToast('Added to wishlist!'); }
};
// ============================================================
//  CELESTRA — PRODUCT-DETAILS.JS  (API-connected)
// ============================================================
let currentProduct = null;
let currentImages = [];
let currentImgIdx = 0;
let selectedOptions = {};

document.addEventListener('DOMContentLoaded', async () => {
    const params = new URLSearchParams(window.location.search);
    const productId = params.get('id');
    if (!productId) { showError('No product specified.'); return; }

    try {
        const product = await CatalogAPI.getProduct(productId);
        currentProduct = product;
        renderProductDetails(product);
        await renderSimilarProducts(product);
        setupAccordion();
    } catch (e) {
        showError('Product not found.');
    }
});

function showError(msg) {
    const c = document.getElementById('product-container');
    if (c) c.innerHTML = `<h2 style="padding:60px;text-align:center;">${msg}</h2>`;
}

function renderProductDetails(product) {
    const container = document.getElementById('product-container');
    if (!container) return;

    document.title = `${product.name} - Celestra`;

    // تجهيز الصور
    const imgs = (product.images || []).sort((a, b) => a.sort_order - b.sort_order);
    currentImages = imgs.length ? imgs.map(i => i.url) : ['img/default.png'];
    currentImgIdx = 0;

    const thumbsHtml = currentImages.map((src, i) =>
        `<img src="${src}" alt="Thumb" class="thumbnail ${i === 0 ? 'active' : ''}" onclick="changeMainImage(${i})">`
    ).join('');

    const price = parseFloat(product.base_price || 0).toLocaleString('fr-DZ');
    const inStock = product.status === 'ACTIVE' && (product.stock_quantity > 0);

    // الأوبشنز: عرضها كقوائم منسدلة أنيقة
    let optionsHtml = '';
    if (product.options && Array.isArray(product.options)) {
        optionsHtml = product.options.map(opt => `
            <div class="product-option-group">
                <label class="option-label">${opt.label}:</label>
                <select class="option-dropdown" data-option-type="${opt.label}" onchange="updateOpt()">
                    <option value="">Choose ${opt.label}</option>
                    ${opt.values.map(v => `<option value="${v}">${v}</option>`).join('')}
                </select>
            </div>
        `).join('');
    }

    container.innerHTML = `
        <div class="product-images-main">
            <div class="main-image-container">
                <button class="nav-arrow prev-arrow" onclick="prevImage()">
                    <img src="Icons/arrow-left-s-line.svg" alt="Previous">
                </button>
                
                <img src="${currentImages[0]}" alt="${product.name}" class="main-image" id="main-product-image">
                
                <button class="nav-arrow next-arrow" onclick="nextImage()">
                    <img src="Icons/arrow-right-s-line.svg" alt="Next">
                </button>

                ${product.ar_model_url ? `
                    <button class="view-3d-btn" onclick="viewIn3D('${product.ar_model_url}')">
                        <span class="view-3d-text">View in 3D</span>
                    </button>
                ` : ''}
            </div>
            <div class="thumbnail-gallery">${thumbsHtml}</div>
        </div>

        <div class="product-info-container">
            ${product.collection_name ? `<p class="product-collection">${product.collection_name}</p>` : ''}
            <h1 class="product-title">${product.name}</h1>
            <p class="product-price">${price} DA</p>

            <div class="stock-status ${inStock ? 'in-stock' : 'out-of-stock'}">
                ${inStock ? '✓ In Stock' : '✗ Out of Stock'}
            </div>

            <div class="pd-options-section">
                ${optionsHtml}
            </div>

            <div class="product-actions-row">
                <div class="action-buttons">
                    <button class="add-to-cart-btn" onclick="addProductToCart()" ${!inStock ? 'disabled' : ''}>
                        <img src="Icons/shopping-cart.svg" class="cart-icon">
                        <span class="add-to-cart-text">Add To Cart</span>
                    </button>
                    <button class="wishlist-btn" onclick="addProductToWishlist()">
                        <img src="Icons/heart.svg" class="heart-icon">
                    </button>
                </div>
            </div>

            <div class="details-accordion">
                <div class="accordion-item">
                    <div class="accordion-header" onclick="toggleAccordion(this)">
                        <span><i class="accordion-dot"></i> Product Details</span>
                        <img src="Icons/arrow-down-s-line.svg" class="accordion-icon">
                    </div>
                    <div class="accordion-content open">
                        <div class="description-text">${(product.description || '').replace(/\n/g, '<br>')}</div>
                    </div>
                </div>
                
                ${product.dimensions ? `
                <div class="accordion-item">
                    <div class="accordion-header" onclick="toggleAccordion(this)">
                        <span><i class="accordion-dot"></i> Product Dimensions</span>
                        <img src="Icons/arrow-down-s-line.svg" class="accordion-icon">
                    </div>
                    <div class="accordion-content open">
                        <p class="dimensions-text">${product.dimensions.replace(/\n/g, '<br>')}</p>
                        ${product.dimension_image_url ? `<img src="${product.dimension_image_url}" class="dim-img-fluid">` : ''}
                    </div>
                </div>` : ''}
            </div>
        </div>`;
}

// Image navigation
window.changeMainImage = function (i) {
    currentImgIdx = i;
    const el = document.getElementById('main-product-image');
    if (el) el.src = currentImages[i];
    updateActiveThumbnail(i);
};
window.prevImage = function () { changeMainImage((currentImgIdx - 1 + currentImages.length) % currentImages.length); };
window.nextImage = function () { changeMainImage((currentImgIdx + 1) % currentImages.length); };
function updateActiveThumbnail(active) {
    document.querySelectorAll('.thumbnail').forEach((t, i) => t.classList.toggle('active', i === active));
}

// Options
window.updateOpt = function () {
    selectedOptions = {};
    document.querySelectorAll('.option-dropdown').forEach(d => {
        if (d.value) selectedOptions[d.dataset.optionType] = d.value;
    });
};

let similarProductsList = [];

// Add to cart
window.addProductToCart = async function (productId) {
    if (!Auth.isLoggedIn()) {
        showToast('Please log in to add items to cart', 'info');
        setTimeout(() => window.location.href = 'login.html', 1200);
        return;
    }

    const isSimilar = typeof productId === 'string' && productId !== currentProduct?.id;
    const targetId = isSimilar ? productId : currentProduct?.id;
    if (!targetId) return;

    let variantId = null;
    if (!isSimilar && currentProduct.variants && currentProduct.variants.length) {
        const match = currentProduct.variants.find(v => {
            const colorOk = !selectedOptions.color || v.color === selectedOptions.color;
            const sizeOk = !selectedOptions.size || v.size === selectedOptions.size;
            return colorOk && sizeOk && v.is_active;
        });
        if (match) variantId = match.id;
    }

    try {
        await CartAPI.addItem(targetId, 1, variantId);
        showToast('Added to cart successfully!');
        if (typeof updateCartBadge === 'function') updateCartBadge();
        else document.dispatchEvent(new Event('cartUpdated'));
    } catch (e) {
        showToast(e.message || 'Failed to add to cart', 'error');
    }
};

// Add to wishlist
window.addProductToWishlist = function (productId) {
    const isSimilar = typeof productId === 'string' && productId !== currentProduct?.id;
    const prodToAdd = isSimilar ? similarProductsList.find(p => p.id === productId) : currentProduct;
    if (!prodToAdd) return;

    let wl = JSON.parse(localStorage.getItem('CelestraWishlist') || '[]');
    if (!wl.some(i => i.id === prodToAdd.id)) {
        wl.push(prodToAdd);
        localStorage.setItem('CelestraWishlist', JSON.stringify(wl));
        showToast(`${prodToAdd.name} added to wishlist!`);
    } else {
        showToast('Already in your wishlist.', 'info');
    }
};

// 3D Viewer
window.viewIn3D = function () {
    if (!currentProduct?.ar_model_url) return;
    const modal = document.getElementById('modal-3d');
    const cont = document.getElementById('viewer-container');
    const name = document.getElementById('modal-product-name');
    const qrImg = document.querySelector('.qr-image');
    if (name) name.textContent = currentProduct.name;
    if (qrImg && currentProduct.qr_code_url) qrImg.src = currentProduct.qr_code_url;
    if (modal) modal.style.display = 'flex';
    if (cont) cont.innerHTML = `
        <model-viewer src="${currentProduct.ar_model_url}"
            ar ar-modes="webxr scene-viewer quick-look"
            camera-controls tone-mapping="neutral"
            shadow-intensity="1" auto-rotate
            style="width:100%;height:100%;">
        </model-viewer>`;
};
window.close3D = function () {
    const modal = document.getElementById('modal-3d');
    const cont = document.getElementById('viewer-container');
    if (modal) modal.style.display = 'none';
    if (cont) cont.innerHTML = '';
};

// Similar products – exact same card design as the Home page
async function renderSimilarProducts(product) {
    // 1. UI Rendering: Verify DOM Elements
    const grid = document.querySelector('.similar-grid') || document.getElementById('similar-products-grid');
    const section = document.querySelector('.similar-section') || document.getElementById('similar-section');

    if (!grid) {
        console.error("CELSTRA ERROR [UI Layer]: Could not find .similar-grid in HTML. Ensure your product-details.html contains this element.");
        return;
    }

    try {
        console.log("CELSTRA AUDIT [Data Logic]: Fetching similar products for product ID:", product.id);

        // Ensure we handle both Django's default serialization ("collection", "category") 
        // and custom serializer fields ("collection_id", "category_id")
        const collId = product.collection || product.collection_id;
        const catId = product.category || product.category_id;

        console.log("CELSTRA AUDIT [Backend Mapping]: Extracted collId:", collId, "catId:", catId);

        let collectionProducts = [];
        let categoryProducts = [];

        // Primary Search (The Collection Priority): Fetch products using only the collection_id.
        if (collId) {
            console.log(`CELSTRA AUDIT [API Call]: CatalogAPI.getProducts({ collection: ${collId}, limit: 10 })`);
            const collResponse = await CatalogAPI.getProducts({
                collection: collId,
                limit: 10 // Fetch enough to filter out the current one
            });

            if (Array.isArray(collResponse)) collectionProducts = collResponse;
            else if (collResponse && Array.isArray(collResponse.results)) collectionProducts = collResponse.results;
            else if (collResponse && Array.isArray(collResponse.data)) collectionProducts = collResponse.data;
        }

        // Secondary Search: Fetch products using only the category_id.
        if (catId) {
            console.log(`CELSTRA AUDIT [API Call]: CatalogAPI.getProducts({ category: ${catId}, limit: 10 })`);
            const catResponse = await CatalogAPI.getProducts({
                category: catId,
                limit: 10
            });

            if (Array.isArray(catResponse)) categoryProducts = catResponse;
            else if (catResponse && Array.isArray(catResponse.results)) categoryProducts = catResponse.results;
            else if (catResponse && Array.isArray(catResponse.data)) categoryProducts = catResponse.data;
        }

        // Smart Merging (Collection + Category)
        // Merge both lists, but ensure there are no duplicates.
        // Prioritize items that belong to the SAME collection first in the grid.
        const mergedMap = new Map();

        // Add collection products first (highest priority)
        collectionProducts.forEach(p => {
            if (String(p.id) !== String(product.id) && !mergedMap.has(String(p.id))) {
                mergedMap.set(String(p.id), p);
            }
        });

        // Add category products second (lower priority)
        categoryProducts.forEach(p => {
            if (String(p.id) !== String(product.id) && !mergedMap.has(String(p.id))) {
                mergedMap.set(String(p.id), p);
            }
        });

        const finalProducts = Array.from(mergedMap.values()).slice(0, 4);

        console.log("CELSTRA AUDIT [Data Logic]: Final similar products count to render:", finalProducts.length);

        // 6. Toggle Section Visibility
        if (finalProducts.length === 0) {
            console.warn("CELSTRA WARNING [UI Layer]: No related products found. Hiding the section.");
            if (section) section.style.display = 'none';
        } else {
            if (section) section.style.display = 'block';
            similarProductsList = finalProducts;
            renderGrid(finalProducts, grid);
        }

    } catch (e) {
        console.error("CELSTRA ERROR [API Layer]: Similar products failed:", e);
    }
}

function renderGrid(products, container) {
    container.innerHTML = products.map(p => {
        const price = parseFloat(p.base_price || 0).toLocaleString('fr-DZ');

        let mainImg = 'img/default.png';
        if (p.images && p.images.length > 0) {
            const sortedImgs = [...p.images].sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
            mainImg = sortedImgs[0].url;
        }

        return `
            <div class="similar-product-card" onclick="window.location.href='product-details.html?id=${p.id}'" style="cursor: pointer;">
                <div class="similar-img-wrapper">
                    <img src="${mainImg}" alt="${p.name}" class="similar-product-image">
                </div>
                
                <div class="similar-card-info">
                    <p class="similar-product-collection">${p.collection_name || 'Celestra'}</p>
                    <h3 class="similar-product-name">${p.name}</h3>
                    
                    <div class="similar-product-footer">
                        <p class="similar-product-price">${price} DA</p>
                        
                        <div class="similar-product-actions">
                            <button class="similar-action-btn" onclick="event.stopPropagation(); addProductToWishlist('${p.id}')">
                                <img src="Icons/heart.svg" alt="Wishlist" style="width:100%; height:100%;">
                            </button>
                            <button class="similar-action-btn" onclick="event.stopPropagation(); addProductToCart('${p.id}')">
                                <img src="Icons/shopping-cart-add.svg" alt="Add to Cart" style="width:100%; height:100%;">
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// Accordion
function setupAccordion() {
    document.querySelectorAll('.accordion-header').forEach(h => {
        h.addEventListener('click', () => {
            h.nextElementSibling?.classList.toggle('open');
            h.querySelector('.accordion-icon')?.classList.toggle('open');
        });
    });
}

// Toast fallback if not loaded
if (typeof showToast === 'undefined') {
    window.showToast = function (msg) { alert(msg); };
}
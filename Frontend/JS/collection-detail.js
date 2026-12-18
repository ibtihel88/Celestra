document.addEventListener('DOMContentLoaded', async () => {
    const urlParams = new URLSearchParams(window.location.search);
    const collectionName = urlParams.get('name');
    
    if (collectionName) {
        await loadCollectionDetail(collectionName);
    } else {
        const productsGrid = document.getElementById('products-grid');
        if (productsGrid) productsGrid.innerHTML = '<p class="error-message">Collection not specified</p>';
    }
    
    setupDetailSearch();
});


async function loadCollectionDetail(collectionName) {
    const decodedName = decodeURIComponent(collectionName);
    
    // Ensure collections are loaded
    if (!window.collections || window.collections.length === 0) {
        try {
            const data = await CatalogAPI.getCollections();
            window.collections = Array.isArray(data) ? data : (data.results || []);
        } catch (e) {
            console.error("Failed to fetch collections in loadCollectionDetail:", e);
        }
    }

    const collection = getCollectionByName(decodedName);
    
    if (!collection) {
        const productsGrid = document.getElementById('products-grid');
        if (productsGrid) productsGrid.innerHTML = `<p class="error-message">Collection "${decodedName}" not found</p>`;
        return;
    }
    
    // Update page title and header
    document.title = `${collection.name} - Celestra`;
    const titleElement = document.getElementById('collection-title');
    if (titleElement) titleElement.textContent = collection.name;

    // Set header background image
    const headerElement = document.getElementById('Collection-Header');
    if (headerElement) {
        const imageUrl = collection.image_url || collection.image || 'img/Interface/Silent Canvas.jpg';
        headerElement.style.backgroundImage = `linear-gradient(rgba(0,0,0,0.3), rgba(0,0,0,0.3)), url('${imageUrl}')`;
        headerElement.style.backgroundSize = 'cover';
        headerElement.style.backgroundPosition = 'center';
    }
    
    // Display products in this collection
    const collectionProducts = await getProductsInCollection(collection.name);
    
    // Add collection info with image
    addCollectionInfo(collection, collectionProducts.length);
    
    displayProducts(collectionProducts);
}


function addCollectionInfo(collection, productCount) {
    const infoSection = document.getElementById('collection-info-section');
    if (!infoSection) return;
    
    const tags = Array.isArray(collection.tags) ? collection.tags : (collection.tags || "").split(',').filter(t => t.trim());
    const materials = Array.isArray(collection.material) ? collection.material : (collection.material || "").split(',').filter(m => m.trim());

    const infoHtml = `
        <div class="collection-details">
            <div class="collection-stats">
                <div class="stat-item">
                    <span class="stat-number">${productCount}</span>
                    <span class="stat-label">Products</span>
                </div>
                <div class="stat-item">
                    <span class="stat-number">${materials.length}</span>
                    <span class="stat-label">Materials</span>
                </div>
                <div class="stat-item">
                    <span class="stat-number">${tags.length}</span>
                    <span class="stat-label">Styles</span>
                </div>
            </div>
            <div class="collection-description-full">
                <p>${collection.description || 'No description available.'}</p>
            </div>
            <div class="collection-tags">
                ${tags.map(tag => `<span class="tag">${tag.trim()}</span>`).join('')}
            </div>
            <div class="collection-materials">
                <h4>Materials Used</h4>
                <ul class="materials-list">
                    ${materials.map(material => `<li>${material.trim()}</li>`).join('')}
                </ul>
            </div>
        </div>
    `;
    
    infoSection.innerHTML = infoHtml;
}


let collCurrentPage = 1;
const collItemsPerPage = 12;
let collProducts = [];

function displayProducts(productsList) {
    collProducts = productsList;
    collCurrentPage = 1;
    updateProductDisplay();
}

function updateProductDisplay() {
    const productsGrid = document.getElementById('products-grid');
    const start = (collCurrentPage - 1) * collItemsPerPage;
    const end = start + collItemsPerPage;
    const pageProducts = collProducts.slice(start, end);
    
    if (!productsGrid) return;
    
    if (pageProducts.length === 0) {
        productsGrid.innerHTML = '<p class="empty-message">No products found in this collection.</p>';
        const pagination = document.getElementById('pagination');
        if (pagination) pagination.innerHTML = '';
        return;
    }
    
    productsGrid.innerHTML = pageProducts.map(product => {
        const img = (product.images && product.images.length) ? product.images[0].url : 'img/Interface/H.Catalog.png';
        const price = parseFloat(product.base_price || 0).toLocaleString('fr-DZ');
        const catName = product.category_name || product.category || 'Furniture';
        
        return `
        <div class="product-card">
            <a href="product-details.html?id=${product.id}" class="product-link">
                <div class="product-image" style="background: url('${img}') center/cover"></div>
                <div class="product-info">
                    <h4 class="product-collection">${catName}</h4>
                    <p class="product-name">${product.name}</p>
            </a>
                    <div class="product-footer">
                        <span class="product-price">${price} DA</span>
                        <div class="product-actions">
                            <button onclick="addToCart('${product.id}')" class="action-btn cart-add" aria-label="Add to cart"></button>
                            <button onclick="addToWishlistLocal('${product.id}')" class="action-btn heart" aria-label="Add to wishlist"></button>
                        </div>
                    </div>
                </div>
        </div>
        `;
    }).join('');
    
    renderPagination();
}

function renderPagination() {
    const paginationContainer = document.getElementById('pagination');
    if (!paginationContainer) return;
    
    const totalPages = Math.ceil(collProducts.length / collItemsPerPage);
    
    if (totalPages <= 1) {
        paginationContainer.innerHTML = '';
        return;
    }
    
    let paginationHtml = '<div class="numeration">';
    
    paginationHtml += `
        <div class="page-arrow prev ${collCurrentPage === 1 ? 'disabled' : ''}" onclick="changeCollPage(${collCurrentPage - 1})">
            <img src="Icons/arrow-down-s-line.svg" alt="prev">
        </div>
    `;
    
    for (let i = 1; i <= totalPages; i++) {
        if (i === 1 || i === totalPages || (i >= collCurrentPage - 1 && i <= collCurrentPage + 1)) {
            paginationHtml += `
                <div class="page-num ${i === collCurrentPage ? 'active' : ''}" onclick="changeCollPage(${i})">
                    ${i}
                </div>
            `;
        } else if (i === collCurrentPage - 2 || i === collCurrentPage + 2) {
            paginationHtml += `<div class="page-dots">...</div>`;
        }
    }
    
    paginationHtml += `
        <div class="page-arrow next ${collCurrentPage === totalPages ? 'disabled' : ''}" onclick="changeCollPage(${collCurrentPage + 1})">
            <img src="Icons/arrow-down-s-line.svg" alt="next">
        </div>
    `;
    
    paginationHtml += '</div>';
    paginationContainer.innerHTML = paginationHtml;
}

window.changeCollPage = function(page) {
    const totalPages = Math.ceil(collProducts.length / collItemsPerPage);
    if (page < 1 || page > totalPages) return;
    collCurrentPage = page;
    updateProductDisplay();
    window.scrollTo({ top: 0, behavior: 'smooth' });
};

function setupDetailSearch() {
    const searchInput = document.getElementById('search-input');
    const searchButton = document.getElementById('search-button');
    
    if (!searchInput || !searchButton) return;
    
    function performSearch() {
        const searchTerm = searchInput.value.toLowerCase().trim();
        if (searchTerm === '') {
            const urlParams = new URLSearchParams(window.location.search);
            const collectionName = urlParams.get('name');
            if (collectionName) {
                getProductsInCollection(decodeURIComponent(collectionName)).then(collectionProducts => {
                    displayProducts(collectionProducts);
                });
            }
            return;
        }
        
        const filtered = collProducts.filter(product => 
            product.name.toLowerCase().includes(searchTerm)
        );
        
        displayProducts(filtered);
    }
    
    searchButton.addEventListener('click', performSearch);
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') performSearch();
    });
}

function setupPagination() {
}
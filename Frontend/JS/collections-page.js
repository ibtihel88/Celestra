document.addEventListener('DOMContentLoaded', () => {
    renderCollectionsPage();
    setupCollectionsSearch();
});

async function renderCollectionsPage() {
    const collectionsGrid = document.getElementById('collections-grid');
    if (!collectionsGrid) return;

    try {
        const data = await CatalogAPI.getCollections();
        window.collections = Array.isArray(data) ? data : (data.results || []);
    } catch (e) {
        console.error("Failed to load collections:", e);
    }
    
    if (!window.collections || window.collections.length === 0) {
        collectionsGrid.innerHTML = '<p class="empty-message">No collections available.</p>';
        return;
    }
    
    let html = '';
    let index = 0;
    
    window.collections.forEach(collection => {
        // Get product count for this collection
        const productCount = collection.product_count || 0;
        
        // Alternate layout: reverse for even index
        const isReverse = index % 2 !== 0;
        
        const imageUrl = collection.image_url || collection.image || 'img/placeholder.jpg';
        const tags = Array.isArray(collection.tags) ? collection.tags : (collection.tags || "").split(',').filter(t => t.trim());
        
        html += `
            <div class="collection-item ${isReverse ? 'reverse' : ''}">
                <div class="collection-img-box">
                    <img src="${imageUrl}" alt="${collection.name} Collection">
                </div>
                <div class="collection-info">
                    <h2 class="collection-name">${collection.name}</h2>
                    <p class="collection-description">${collection.description || ''}</p>
                    <div class="collection-meta">
                        <span class="product-count">${productCount} ${productCount === 1 ? 'Product' : 'Products'}</span>
                        <div class="collection-tags">
                            ${tags.slice(0, 3).map(tag => `
                                <span class="tag-preview">${tag.trim()}</span>
                            `).join('')}
                        </div>
                    </div>
                    <a href="collection-detail.html?name=${encodeURIComponent(collection.name)}" class="view-more-link">View more →</a>
                </div>
            </div>
        `;
        index++;
    });
    
    collectionsGrid.innerHTML = html;
}

function setupCollectionsSearch() {
    const searchInput = document.getElementById('search-input');
    const searchButton = document.getElementById('search-button');
    
    if (!searchInput || !searchButton) return;
    
    function performSearch() {
        const searchTerm = searchInput.value.toLowerCase().trim();
        
        if (searchTerm === '') {
            renderCollectionsPage();
            return;
        }
        
        const filtered = window.collections.filter(collection => 
            collection.name.toLowerCase().includes(searchTerm) ||
            (collection.description || "").toLowerCase().includes(searchTerm) ||
            (Array.isArray(collection.tags) ? collection.tags : (collection.tags || "").split(',')).some(tag => tag.toLowerCase().includes(searchTerm)) ||
            (Array.isArray(collection.materials) ? collection.materials : (collection.material || "").split(',')).some(material => material.toLowerCase().includes(searchTerm))
        );

        
        const collectionsGrid = document.getElementById('collections-grid');
        
        if (filtered.length === 0) {
            collectionsGrid.innerHTML = '<p class="empty-message">No collections found matching your search.</p>';
            return;
        }
        
        let html = '';
        let index = 0;
        
        filtered.forEach(collection => {
            const productCount = collection.product_count || 0;
            const isReverse = index % 2 !== 0;
            
            const imageUrl = collection.image_url || collection.image || 'img/placeholder.jpg';
            const tags = Array.isArray(collection.tags) ? collection.tags : (collection.tags || "").split(',').filter(t => t.trim());

            html += `
                <div class="collection-item ${isReverse ? 'reverse' : ''}">
                    <div class="collection-img-box">
                        <img src="${imageUrl}" alt="${collection.name} Collection">
                    </div>
                    <div class="collection-info">
                        <h2 class="collection-name">${collection.name}</h2>
                        <p class="collection-description">${collection.description || ''}</p>
                        <div class="collection-meta">
                            <span class="product-count">${productCount} ${productCount === 1 ? 'Product' : 'Products'}</span>
                            <div class="collection-tags">
                                ${tags.slice(0, 3).map(tag => `
                                    <span class="tag-preview">${tag.trim()}</span>
                                `).join('')}
                            </div>
                        </div>
                        <a href="collection-detail.html?name=${encodeURIComponent(collection.name)}" class="view-more-link">View more →</a>
                    </div>
                </div>
            `;

            index++;
        });
        
        collectionsGrid.innerHTML = html;
    }
    
    searchButton.addEventListener('click', performSearch);
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') performSearch();
    });
}
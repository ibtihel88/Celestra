async function loadCategories() {
    const categoriesContainer = document.getElementById('categories-section');
    if (!categoriesContainer) return;
    
    try {
        const response = await CatalogAPI.getCategories();
        const categories = response.results || response || [];
        
        if (!categories || categories.length === 0) {
            categoriesContainer.innerHTML = '<p class="empty-message">No categories available.</p>';
            return;
        }
        
        let html = '';
        categories.forEach(category => {
            const img = category.image_url || category.image || 'img/Interface/H.Catalog.png';
            html += `
                <div class="category-item">
                    <a href="category-detail.html?name=${encodeURIComponent(category.name)}">
                        <div class="category-circle" style="background: url('${img}') center/cover no-repeat"></div>
                        <span class="category-name">${category.name}</span>
                    </a>
                </div>
            `;
        });
        
        categoriesContainer.innerHTML = html;
    } catch (e) {
        console.error('Failed to load categories', e);
        categoriesContainer.innerHTML = '<p class="error-message">Failed to load categories.</p>';
    }
}

document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('categories-section')) {
        loadCategories();
    }
});
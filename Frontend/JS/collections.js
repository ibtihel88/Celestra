let collections = [];
window.collections = collections;


// Get a collection object by name (case-insensitive)
window.getCollectionByName = function(name) {
    const list = window.collections || [];
    return list.find(c => c.name.toLowerCase() === name.toLowerCase());
};


// Get live API products that belong to a named collection.
// Matches by comparing API product names against the static product.js collection assignments.
window.getProductsInCollection = async function(collectionName) {
    // 1. Find the collection object to get its ID
    let collection = window.getCollectionByName(collectionName);
    
    // If not found in memory, try fetching all collections first
    if (!collection) {
        try {
            const data = await CatalogAPI.getCollections();
            window.collections = Array.isArray(data) ? data : (data.results || []);
            collection = window.getCollectionByName(collectionName);
        } catch (e) {
            console.error("Failed to fetch collections in getProductsInCollection:", e);
        }
    }

    if (!collection) {
        console.warn(`Collection "${collectionName}" not found.`);
        return [];
    }

    try {
        // 2. Fetch products filtered by collection ID
        const data = await CatalogAPI.getProducts({ collection: collection.id });
        return Array.isArray(data) ? data : (data.results || []);
    } catch (e) {
        console.error("Failed to fetch products for collection:", e);
        return [];
    }
};
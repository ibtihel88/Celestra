const categories = [
    {
        id: 1,
        name: "Home Office",
        image: "img/Interface/Home Office.png",
        slug: "home-office"
    },
    {
        id: 2,
        name: "Mirrors",
        image: "img/Interface/Mirrors.png",
        slug: "mirrors"
    },
    {
        id: 3,
        name: "Storage",
        image: "img/Interface/Storage.png",
        slug: "storage"
    },
    {
        id: 4,
        name: "Dining Room",
        image: "img/Interface/Dining Room.png",
        slug: "dining-room"
    },
    {
        id: 5,
        name: "Living Room",
        image: "img/Interface/Living Room.png",
        slug: "living-room"
    },
    {
        id: 6,
        name: "Bedroom",
        image: "img/Interface/Bedroom.png",
        slug: "bedroom"
    },
    {
        id: 7,
        name: "Chandelier",
        image: "img/Interface/Chandelier.png",
        slug: "chandelier"
    }
];

// Helper function to get category by name
window.getCategoryByName = function(name) {
    return categories.find(c => c.name.toLowerCase() === name.toLowerCase());
};

// Helper function to get category by slug
window.getCategoryBySlug = function(slug) {
    return categories.find(c => c.slug === slug);
};

// Helper function to get all categories
window.getAllCategories = function() {
    return [...categories];
};

// Helper function to get products in a category
window.getProductsByCategory = function(categoryName) {
    return products.filter(product => 
        product.category && product.category.toLowerCase() === categoryName.toLowerCase()
    );
};
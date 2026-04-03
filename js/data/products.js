// ==========================================
// PRODUCTS DATABASE
// ==========================================

const PRODUCTS = [
    {
        id: 'PROD001',
        name: 'Crispy Cheese Chips',
        category: 'snacks',
        price: 60,
        originalPrice: 80,
        image: 'https://images.unsplash.com/photo-1599599810694-b5ac4dd6bbd2?w=300&h=300&fit=crop',
        description: 'Delicious crispy potato chips with melted cheese flavor. Perfect for snacking anytime, anywhere.',
        available: true,
        quantity: 100
    },
    {
        id: 'PROD002',
        name: 'Spicy Momos',
        category: 'meals',
        price: 120,
        originalPrice: 150,
        image: 'https://images.unsplash.com/photo-1609501676725-7186f017a4b8?w=300&h=300&fit=crop',
        description: 'Hot and spicy steamed dumplings filled with savory vegetables and meat. Served with tangy dipping sauce.',
        available: true,
        quantity: 50
    },
    {
        id: 'PROD003',
        name: 'Iced Coffee',
        category: 'drinks',
        price: 80,
        originalPrice: 100,
        image: 'https://images.unsplash.com/photo-1517668808822-9ebb02ae2a0e?w=300&h=300&fit=crop',
        description: 'Refreshing cold coffee brew with ice, perfect to beat the heat. Made with premium coffee beans.',
        available: true,
        quantity: 120
    },
    {
        id: 'PROD004',
        name: 'Chocolate Brownies',
        category: 'sweets',
        price: 100,
        originalPrice: 140,
        image: 'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?w=300&h=300&fit=crop',
        description: 'Rich, fudgy chocolate brownies made with real dark chocolate. A treat for chocolate lovers.',
        available: true,
        quantity: 75
    },
    {
        id: 'PROD005',
        name: 'Veggie Spring Rolls',
        category: 'snacks',
        price: 90,
        originalPrice: 120,
        image: 'https://images.unsplash.com/photo-1599599810891-27fab1319de2?w=300&h=300&fit=crop',
        description: 'Crispy golden spring rolls filled with fresh vegetables and aromatic spices. Served with sweet chili sauce.',
        available: true,
        quantity: 60
    },
    {
        id: 'PROD006',
        name: 'Fresh Mango Lassi',
        category: 'drinks',
        price: 70,
        originalPrice: 90,
        image: 'https://images.unsplash.com/photo-1590301157890-4810ed352733?w=300&h=300&fit=crop',
        description: 'Creamy yogurt-based drink with fresh mango puree. A delicious and refreshing beverage.',
        available: true,
        quantity: 80
    },
    {
        id: 'PROD007',
        name: 'Paneer Tikka Bites',
        category: 'meals',
        price: 140,
        originalPrice: 180,
        image: 'https://images.unsplash.com/photo-1599599810545-b7f61d1c2e27?w=300&h=300&fit=crop',
        description: 'Tender cubes of cottage cheese marinated in yogurt and spices, grilled to perfection.',
        available: true,
        quantity: 40
    },
    {
        id: 'PROD008',
        name: 'Gulab Jamun',
        category: 'sweets',
        price: 110,
        originalPrice: 150,
        image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=300&h=300&fit=crop',
        description: 'Soft, spongy milk solids dumplings soaked in sweet sugar syrup. A classic Indian dessert.',
        available: true,
        quantity: 50
    },
    {
        id: 'PROD009',
        name: 'Cheese Garlic Bread',
        category: 'snacks',
        price: 85,
        originalPrice: 110,
        image: 'https://images.unsplash.com/photo-1599599810389-0f8c5d57f8d6?w=300&h=300&fit=crop',
        description: 'Crispy bread slices topped with melted cheese and aromatic garlic butter.',
        available: true,
        quantity: 70
    },
    {
        id: 'PROD010',
        name: 'Cold Brew Coffee',
        category: 'drinks',
        price: 95,
        originalPrice: 120,
        image: 'https://images.unsplash.com/photo-1517668808822-9ebb02ae2a0e?w=300&h=300&fit=crop',
        description: 'Smooth and creamy cold brew coffee concentrate with a bold flavor profile.',
        available: true,
        quantity: 100
    },
    {
        id: 'PROD011',
        name: 'Aloo Paratha',
        category: 'meals',
        price: 100,
        originalPrice: 130,
        image: 'https://images.unsplash.com/photo-1589301760014-d929315c529f?w=300&h=300&fit=crop',
        description: 'Soft Indian flatbread stuffed with spiced mashed potatoes. Served hot with yogurt and pickle.',
        available: true,
        quantity: 45
    },
    {
        id: 'PROD012',
        name: 'Jalebi',
        category: 'sweets',
        price: 80,
        originalPrice: 105,
        image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=300&h=300&fit=crop',
        description: 'Spiraled sweet treat made with all-purpose flour, soaked in sugar syrup. Crispy and delicious.',
        available: true,
        quantity: 65
    },
    {
        id: 'PROD013',
        name: 'Honey Roasted Almonds',
        category: 'snacks',
        price: 150,
        originalPrice: 200,
        image: 'https://images.unsplash.com/photo-1585647346336-e24b1eb93310?w=300&h=300&fit=crop',
        description: 'Premium quality almonds roasted and coated with natural honey. Rich in nutrients.',
        available: true,
        quantity: 30
    },
    {
        id: 'PROD014',
        name: 'Mango Smoothie',
        category: 'drinks',
        price: 90,
        originalPrice: 120,
        image: 'https://images.unsplash.com/photo-1590301157890-4810ed352733?w=300&h=300&fit=crop',
        description: 'Thick and creamy mango smoothie made with fresh mangoes and yogurt.',
        available: true,
        quantity: 90
    },
    {
        id: 'PROD015',
        name: 'Chicken Biryani',
        category: 'meals',
        price: 200,
        originalPrice: 250,
        image: 'https://images.unsplash.com/photo-1589301760014-d929315c529f?w=300&h=300&fit=crop',
        description: 'Aromatic rice cooked with tender chicken and traditional Indian spices. A complete meal.',
        available: true,
        quantity: 35
    },
    {
        id: 'PROD016',
        name: 'Rasgulla',
        category: 'sweets',
        price: 120,
        originalPrice: 160,
        image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=300&h=300&fit=crop',
        description: 'Soft and spongy cottage cheese balls in light sugar syrup. A Bengali classic dessert.',
        available: true,
        quantity: 55
    },
    {
        id: 'PROD017',
        name: 'Mixed Nuts',
        category: 'snacks',
        price: 180,
        originalPrice: 240,
        image: 'https://images.unsplash.com/photo-1599599810294-b21b33d2b29e?w=300&h=300&fit=crop',
        description: 'Premium mix of cashews, almonds, and pistachios. Perfectly roasted and salted.',
        available: true,
        quantity: 40
    },
    {
        id: 'PROD018',
        name: 'Fresh Orange Juice',
        category: 'drinks',
        price: 75,
        originalPrice: 100,
        image: 'https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=300&h=300&fit=crop',
        description: 'Freshly squeezed orange juice loaded with vitamin C. Pure and natural.',
        available: true,
        quantity: 110
    },
    {
        id: 'PROD019',
        name: 'Vegetable Hakka Noodles',
        category: 'meals',
        price: 130,
        originalPrice: 170,
        image: 'https://images.unsplash.com/photo-1612874742237-415c69f18133?w=300&h=300&fit=crop',
        description: 'Chinese-style stir-fried noodles with colorful fresh vegetables and savory sauce.',
        available: true,
        quantity: 50
    },
    {
        id: 'PROD020',
        name: 'Kaju Barfi',
        category: 'sweets',
        price: 160,
        originalPrice: 220,
        image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=300&h=300&fit=crop',
        description: 'Smooth and creamy cashew fudge made with pure cashews and condensed milk.',
        available: true,
        quantity: 25
    },
    {
        id: 'PROD021',
        name: 'Popcorn (Cheese)',
        category: 'snacks',
        price: 50,
        originalPrice: 70,
        image: 'https://images.unsplash.com/photo-1585951237318-9ea5e175b891?w=300&h=300&fit=crop',
        description: 'Fluffy, buttery popcorn with cheesy flavor. Perfect for movie nights.',
        available: true,
        quantity: 150
    },
    {
        id: 'PROD022',
        name: 'Strawberry Milkshake',
        category: 'drinks',
        price: 85,
        originalPrice: 110,
        image: 'https://images.unsplash.com/photo-1553530666-ba2a8e36c8fe?w=300&h=300&fit=crop',
        description: 'Creamy milkshake made with fresh strawberries and cold milk. Topped with whipped cream.',
        available: true,
        quantity: 95
    },
    {
        id: 'PROD023',
        name: 'Chicken Samosa',
        category: 'meals',
        price: 60,
        originalPrice: 80,
        image: 'https://images.unsplash.com/photo-1599599810389-0f8c5d57f8d6?w=300&h=300&fit=crop',
        description: 'Crispy pastry pockets filled with spiced minced chicken. Served with mint chutney.',
        available: true,
        quantity: 120
    },
    {
        id: 'PROD024',
        name: 'Kheer',
        category: 'sweets',
        price: 95,
        originalPrice: 130,
        image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=300&h=300&fit=crop',
        description: 'Creamy rice pudding cooked with milk, cardamom, and nuts. A comforting dessert.',
        available: true,
        quantity: 70
    }
];

// Function to get all products
function getAllProducts() {
    return PRODUCTS;
}

// Function to get product by ID
function getProductById(id) {
    return PRODUCTS.find(product => product.id === id);
}

// Function to filter products by category
function getProductsByCategory(category) {
    if (category === 'all') {
        return PRODUCTS;
    }
    return PRODUCTS.filter(product => product.category === category);
}

// Function to search products
function searchProducts(query) {
    const lowerQuery = query.toLowerCase();
    return PRODUCTS.filter(product =>
        product.name.toLowerCase().includes(lowerQuery) ||
        product.description.toLowerCase().includes(lowerQuery) ||
        product.category.toLowerCase().includes(lowerQuery)
    );
}

// Function to get available products only
function getAvailableProducts() {
    return PRODUCTS.filter(product => product.available && product.quantity > 0);
}

// Function to update product availability (admin only)
function updateProductAvailability(productId, available, quantity = null) {
    const product = PRODUCTS.find(p => p.id === productId);
    if (product) {
        product.available = available;
        if (quantity !== null) {
            product.quantity = quantity;
        }
        return true;
    }
    return false;
}

// Function to update product price (admin only)
function updateProductPrice(productId, newPrice, originalPrice = null) {
    const product = PRODUCTS.find(p => p.id === productId);
    if (product) {
        product.price = newPrice;
        if (originalPrice !== null) {
            product.originalPrice = originalPrice;
        }
        return true;
    }
    return false;
}

// Function to add new product (admin only)
function addProduct(productData) {
    const newProduct = {
        id: `PROD${String(PRODUCTS.length + 1).padStart(3, '0')}`,
        ...productData,
        available: true,
        quantity: productData.quantity || 50
    };
    PRODUCTS.push(newProduct);
    return newProduct;
}

// Function to delete product (admin only)
function deleteProduct(productId) {
    const index = PRODUCTS.findIndex(p => p.id === productId);
    if (index !== -1) {
        PRODUCTS.splice(index, 1);
        return true;
    }
    return false;
}

// Export for use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        PRODUCTS,
        getAllProducts,
        getProductById,
        getProductsByCategory,
        searchProducts,
        getAvailableProducts,
        updateProductAvailability,
        updateProductPrice,
        addProduct,
        deleteProduct
    };
}

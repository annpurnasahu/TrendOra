
/* =========================================
   PHASE 10 - TOAST NOTIFICATION SYSTEM
========================================= */

function showToast(message, type = "success") {
    const container = document.getElementById("toastContainer");

    if (!container) {
        console.error("Toast container not found!");
        return;
    }

    const toast = document.createElement("div");

    const icons = {
        success: "✓",
        error: "✕",
        info: "ℹ"
    };

    toast.className = `toast ${type}`;

    toast.innerHTML = `
        <span class="toast-icon">
            ${icons[type] || "✓"}
        </span>
        <span>${message}</span>
    `;

    container.appendChild(toast);

    requestAnimationFrame(() => {
        toast.classList.add("show");
    });

    setTimeout(() => {
        toast.classList.remove("show");

        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 3000);
}
// ==========================================
// TRENDORA - PHASE 4
// Interactive Shopping Cart
// ==========================================

const API_URL = "https://dummyjson.com/products?limit=100";

// DOM Elements
const productGrid = document.getElementById("productGrid");
const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");
const resultCount = document.getElementById("resultCount");
const filterButtons = document.querySelectorAll(".filter-btn");

const cartBtn = document.getElementById("cartBtn");
const cartCount = document.getElementById("cartCount");
const cartDrawer = document.getElementById("cartDrawer");
const closeCart = document.getElementById("closeCart");
const cartItems = document.getElementById("cartItems");

// Product and cart data
let allProducts = [];
let selectedCategory = "all";
let currentPage = 1;
const productsPerPage = 12;
let currentFilteredProducts = [];

// Load saved cart
let cart = [];

try {
    cart = JSON.parse(localStorage.getItem("trendoraCart")) || [];
    if (!Array.isArray(cart)) cart = [];
} catch (error) {
    cart = [];
}
// Load saved wishlist
let wishlist = [];
let isWishlistMode = false;

try {
    wishlist = JSON.parse(localStorage.getItem("trendoraWishlist")) || [];

    if (!Array.isArray(wishlist)) {
        wishlist = [];
    }
} catch (error) {
    wishlist = [];
}

const wishlistCount = document.getElementById("wishlistCount");
const wishlistBtn = document.getElementById("wishlistBtn");
let wishlistMode = false;
// ==========================================
// PHASE 2 - FETCH PRODUCTS
// ==========================================

async function fetchProducts() {
    try {
        productGrid.innerHTML = "<p>Loading products...</p>";

        const response = await fetch("https://dummyjson.com/products?limit=0");

        if (!response.ok) {
            throw new Error("API request failed");
        }

        const data = await response.json();

        
        const categoryMap = {
            electronics: [
                "smartphones",
                "laptops",
                "tablets",
                "mobile-accessories"
            ],

            "men's": [
                "mens-shirts",
                "mens-shoes",
                "mens-watches"
            ],

            "women's": [
                "womens-dresses",
                "womens-shoes",
                "womens-bags"
            ],

            jewelery: [
                "womens-jewellery"
            ]
        };

        const categoryTargets = {
            electronics: 100,
                "men's": 100,
                "women's": 100,
                jewelery: 100
        };


        allProducts = [];

        Object.entries(categoryMap).forEach(([trendoraCategory, apiCategories]) => {

            const matchingProducts = data.products.filter(product =>
                apiCategories.includes(product.category)
            );

            const selectedProducts = matchingProducts.slice(
                0,
                categoryTargets[trendoraCategory]
            );

            selectedProducts.forEach(product => {
                allProducts.push({
                    id: product.id,
                    title: product.title,
                    price: product.price,
                    description: product.description,
                    category: trendoraCategory,
                    image: product.thumbnail || product.images?.[0],
                    rating: {
                        rate: product.rating,
                        count: product.reviews
                            ? product.reviews.length
                            : 0
                    }
                });
            });

            console.log(
                trendoraCategory + ":",
                selectedProducts.length,
                "products loaded"
            );
        });

        // COMPLETE EACH CATEGORY TO 100 DEMO PRODUCTS

        const targetCount = 100;

        const categories = [
            "electronics",
            "men's",
            "women's",
            "jewelery"
        ];

        categories.forEach(category => {

            const categoryProducts = allProducts.filter(
                product => product.category === category
            );

            const existingCount = categoryProducts.length;
            const needed = targetCount - existingCount;

            if (needed <= 0) return;

            for (let i = 0; i < needed; i++) {

                // Safe template selection
                const template = categoryProducts.length > 0
                    ? categoryProducts[i % categoryProducts.length]
                    : null;

                const demoProduct = {
                    id: "demo-" + category.replace(/\W/g, "") + "-" + i,

                    title: template
                        ? template.title + " - Demo " + (i + 1)
                        : category + " Demo Product " + (i + 1),

                    price: template ? template.price : 499,

                    description: template
                        ? template.description
                        : "Demo catalogue product for Trendora testing.",

                    category: category,

                    image: template
                        ? template.image
                        : "https://placehold.co/600x600?text=Demo+Product",

                    rating: template
                        ? template.rating
                        : { rate: 4, count: 10 }
                };

                allProducts.push(demoProduct);
            }

            console.log(
                category + " completed:",
                allProducts.filter(p => p.category === category).length
            );
        });


        applyFilters();
        updateCart();

        console.log("Total Trendora products:", allProducts.length);
        console.log("Trendora catalogue:", allProducts);

    } catch (error) {
        console.error("API Error:", error);

        productGrid.innerHTML =
            "<p class='error-message'>Unable to load products. Please try again.</p>";
    }
}


// ==========================================
// PHASE 3 - FILTER, SEARCH AND SORT
// ==========================================


function applyFilters() {
    wishlistMode = false;
    let filteredProducts = [...allProducts];

    // Category filter
    if (selectedCategory !== "all") {
        filteredProducts = filteredProducts.filter(
            product => product.category === selectedCategory
        );
    }

    // Search filter
    const searchTerm = searchInput.value.toLowerCase().trim();

    if (searchTerm) {
        filteredProducts = filteredProducts.filter(product =>
            product.title.toLowerCase().includes(searchTerm)
        );
    }

    // Sorting
    const sortValue = sortSelect.value;

    if (sortValue === "low-high") {
        filteredProducts.sort((a, b) => a.price - b.price);
    } else if (sortValue === "high-low") {
        filteredProducts.sort((a, b) => b.price - a.price);
    } else if (sortValue === "rating") {
        filteredProducts.sort(
            (a, b) => b.rating.rate - a.rating.rate
        );
    }

    currentFilteredProducts = filteredProducts;
    currentPage = 1;

    displayProducts(currentFilteredProducts);
}


// ==========================================
// DISPLAY PRODUCTS
// ==========================================

function displayProducts(products) {
    productGrid.innerHTML = "";

    const totalProducts = products.length;
    const totalPages = Math.ceil(totalProducts / productsPerPage);

    if (totalProducts === 0) {

        resultCount.textContent = wishlistMode
            ? "Your Wishlist is empty"
            : "Showing 0 products";

        productGrid.innerHTML = wishlistMode
            ? `
                <div class="wishlist-empty">
                    <div class="wishlist-empty-icon">♡</div>
                    <h2>Your Wishlist is Empty!</h2>
                    <p>You haven't saved any products yet.</p>
                    <p>Explore products and add your favorites here.</p>

                    <button class="wishlist-continue-btn"
                        id="wishlistContinueShopping">
                      Continue Shopping
                    </button>
                </div>
            `
            : "<p>No products found. Try another search.</p>";

        const oldPagination = document.getElementById("pagination");

        if (oldPagination) {
            oldPagination.innerHTML = "";
        }

        if (wishlistMode) {
            const continueBtn = document.getElementById(
                "wishlistContinueShopping"
            );

            if (continueBtn) {
                continueBtn.addEventListener("click", () => {
                    wishlistMode = false;
                    selectedCategory = "all";
                    currentPage = 1;

                    searchInput.value = "";
                    sortSelect.value = "default";

                    filterButtons.forEach(btn =>
                        btn.classList.remove("active")
                    );

                    const allButton = document.querySelector(
                        '.filter-btn[data-category="all"]'
                    );

                    if (allButton) {
                        allButton.classList.add("active");
                    }

                    applyFilters();
                });
            }
        }
        

        return;
    }

    // Keep page within valid limits
    currentPage = Math.min(Math.max(currentPage, 1), totalPages);

    const startIndex = (currentPage - 1) * productsPerPage;
    const endIndex = Math.min(startIndex + productsPerPage, totalProducts);

    const pageProducts = products.slice(startIndex, endIndex);

    resultCount.textContent =
        `Showing ${startIndex + 1}-${endIndex} of ${totalProducts} products`;

    pageProducts.forEach(product => {
        const card = document.createElement("div");
        card.className = "product-card";

        card.innerHTML = `
            <div class="product-image">

                <img src="${product.image}"
                    alt="${product.title}"
                    loading="lazy">

                <button class="wishlist-btn ${wishlist.some(id => String(id) === String(product.id)) ? "wishlisted" : ""}"
                    data-id="${product.id}"
                    title="${wishlist.some(id => String(id) === String(product.id)) ? "Remove from Wishlist" : "Add to Wishlist"}">
                  ${wishlist.some(id => String(id) === String(product.id)) ? "♥" : "♡"}
                </button>
            

            </div>

            <div class="product-info">

                <span class="product-category">
                    ${product.category}
                </span>

                <h3>${product.title}</h3>

                <div class="product-rating">
                    ⭐ ${product.rating.rate}
                    (${product.rating.count} reviews)
                </div>

                <div class="product-price">
                    $${Number(product.price).toFixed(2)}
                </div>

                <button class="view-details-btn"
                    data-id="${product.id}">
                    View Details
                </button>
                <button class="add-cart-btn"
                    data-id="${product.id}">
                  Add to Cart 🛒
                </button>


            </div>
        `;

        productGrid.appendChild(card);
        
    });

    // Create pagination container if missing
    let pagination = document.getElementById("pagination");

    if (!pagination) {
        pagination = document.createElement("div");
        pagination.id = "pagination";
        productGrid.insertAdjacentElement("afterend", pagination);
    }

    pagination.innerHTML = "";

    // Previous button
    const prevButton = document.createElement("button");
    prevButton.textContent = "← Previous";
    prevButton.disabled = currentPage === 1;

    prevButton.addEventListener("click", () => {
        if (currentPage > 1) {
            currentPage--;
            displayProducts(currentFilteredProducts);
        }
    });

    pagination.appendChild(prevButton);

    // Page number buttons
    for (let page = 1; page <= totalPages; page++) {
        const pageButton = document.createElement("button");
        pageButton.textContent = page;

        if (page === currentPage) {
            pageButton.classList.add("active");
        }

        pageButton.addEventListener("click", () => {
            currentPage = page;
            displayProducts(currentFilteredProducts);
        });

        pagination.appendChild(pageButton);
    }

    // Next button
    const nextButton = document.createElement("button");
    nextButton.textContent = "Next →";
    nextButton.disabled = currentPage === totalPages;

    nextButton.addEventListener("click", () => {
        if (currentPage < totalPages) {
            currentPage++;
            displayProducts(currentFilteredProducts);
        }
    });

    pagination.appendChild(nextButton);
}

// ==========================================
// PHASE 8 - WISHLIST
// ==========================================

// ==========================================
// PHASE 8 - WISHLIST
// ==========================================

function saveWishlist() {
    localStorage.setItem(
        "trendoraWishlist",
        JSON.stringify(wishlist)
    );
}

function updateWishlistCount() {
    if (wishlistCount) {
        wishlistCount.textContent = wishlist.length;
    }
}
updateWishlistCount();

function toggleWishlist(productId) {

    const id = String(productId);

    const exists = wishlist.some(
        item => String(item) === id
    );

    if (exists) {
        wishlist = wishlist.filter(
            item => String(item) !== id
        );
    } else {
        wishlist.push(id);
    }

    saveWishlist();
    updateWishlistCount();

    if (isWishlistMode) {
        showWishlist();
    } else {
        displayProducts(currentFilteredProducts);
    }
}

function showWishlist() {

    wishlistMode = true;

    const wishlistProducts = allProducts.filter(product =>
        wishlist.some(id => String(id) === String(product.id))
    );

    currentFilteredProducts = wishlistProducts;
    currentPage = 1;

    displayProducts(wishlistProducts);

    if (wishlistProducts.length === 0) {
        resultCount.textContent = "Your Wishlist is empty";
    } else {
        resultCount.textContent =
            `Showing ${wishlistProducts.length} wishlist products`;
    }
}

// ==========================================
// PHASE 4 - ADD TO CART
// ==========================================

function addToCart(productId) {
    const existingItem = cart.find(
        item => String(item.id) === String(productId)
    );

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            id: productId,
            quantity: 1
        });
    }

    saveCart();
    updateCart();

    cartDrawer.classList.add("open");
}

// ==========================================
// SAVE CART TO LOCAL STORAGE
// ==========================================

function saveCart() {
    localStorage.setItem(
        "trendoraCart",
        JSON.stringify(cart)
    );
}

// ==========================================
// UPDATE CART
// ==========================================


function updateCart() {

    // Calculate total cart items
    const totalItems = cart.reduce(
        (sum, item) => sum + item.quantity,
        0
    );

    cartCount.textContent = totalItems;

    cartItems.innerHTML = "";

    if (cart.length === 0) {
        cartItems.innerHTML =
            "<p class='empty-cart'>Your cart is empty!</p>";
    }

    let subtotal = 0;

    // Display cart products
    cart.forEach(item => {

        const product = allProducts.find(
            p => String(p.id) === String(item.id)
        );

        if (!product) return;

        const itemTotal = product.price * item.quantity;

        subtotal += itemTotal;

        const cartItem = document.createElement("div");

        cartItem.className = "cart-item";

        cartItem.innerHTML = `
            <img src="${product.image}" alt="${product.title}">

            <div class="cart-item-info">

                <h4>${product.title}</h4>

                <p>$${product.price.toFixed(2)}</p>

                <div class="quantity-controls">

                    <button data-action="decrease"
                            data-id="${product.id}">−</button>

                    <span>${item.quantity}</span>

                    <button data-action="increase"
                            data-id="${product.id}">+</button>

                </div>

                <button class="remove-btn"
                        data-action="remove"
                        data-id="${product.id}">
                    Remove
                </button>

            </div>
        `;

        cartItems.appendChild(cartItem);

    });

    // Phase 5 - Price Calculation

    const taxRate = 0.18;

    const tax = subtotal * taxRate;

    const shipping = subtotal === 0
        ? 0
        : subtotal >= 100 ? 0 : 10;

    const grandTotal = subtotal + tax + shipping;

    // Update price display

    document.getElementById("subtotal").textContent =
        subtotal.toFixed(2);

    document.getElementById("tax").textContent =
        tax.toFixed(2);

    document.getElementById("shipping").textContent =
        shipping.toFixed(2);

    document.getElementById("total").textContent =
        grandTotal.toFixed(2);

    console.log("Cart Price Summary:", {
        subtotal,
        tax,
        shipping,
        grandTotal
    });

}


// ==========================================
// INCREASE / DECREASE / REMOVE
// ==========================================

function changeQuantity(productId, action) {
    const item = cart.find(
        item => String(item.id) === String(productId)
    );

    if (!item) return;

    if (action === "increase") {
        item.quantity++;
    }

    if (action === "decrease") {
        item.quantity--;

        if (item.quantity <= 0) {
            cart = cart.filter(
                item => String(item.id) !== String(productId)
            );
        }
    }

    if (action === "remove") {
        cart = cart.filter(
            item => String(item.id) !== String(productId)
        );
    }

    saveCart();
    updateCart();
}

// ==========================================
// EVENT LISTENERS
// ==========================================

// Add to cart buttons
productGrid.addEventListener("click", event => {
    const button = event.target.closest(".add-cart-btn");

    if (!button) return;

    const productId = button.dataset.id;

    addToCart(productId);
    showToast("Product added to cart successfully!", "success");
});
// Return to normal products
// Return to normal products
const productsLink = document.querySelector('nav a[href="#products"]');

if (productsLink) {
    productsLink.addEventListener("click", () => {

        wishlistMode = false;
        selectedCategory = "all";
        currentPage = 1;

        filterButtons.forEach(btn =>
            btn.classList.remove("active")
        );

        const allButton = document.querySelector(
            '.filter-btn[data-category="all"]'
        );

        if (allButton) {
            allButton.classList.add("active");
        }

        searchInput.value = "";
        sortSelect.value = "default";

        applyFilters();
    });
}
// Wishlist buttons
productGrid.addEventListener("click", event => {

    const button = event.target.closest(".wishlist-btn");

    if (!button) return;
    

    const productId = button.dataset.id;
    

    toggleWishlist(productId);
    
});
// Open Wishlist
// Wishlist Toggle Button

// Wishlist Toggle Button
wishlistBtn.addEventListener("click", () => {

    if (isWishlistMode) {
        isWishlistMode = false;
        wishlistBtn.textContent = "❤️";
        wishlistBtn.classList.remove("active");
        loadProducts();
    } else {
        isWishlistMode = true;
        wishlistBtn.textContent = "Back to Products";
        wishlistBtn.classList.add("active");
        showWishlist();
    }

});

// Cart quantity and remove buttons
cartItems.addEventListener("click", event => {
    const button = event.target.closest("[data-action]");

    if (!button) return;

    const productId = button.dataset.id;
    const action = button.dataset.action;

    changeQuantity(productId, action);
});

// Category filters
filterButtons.forEach(button => {
    button.addEventListener("click", () => {

        filterButtons.forEach(btn =>
            btn.classList.remove("active")
        );

        button.classList.add("active");

        selectedCategory = button.dataset.category;

        currentPage = 1;
        applyFilters();
    });
});

// Search
searchInput.addEventListener("input", applyFilters);

// Sorting
sortSelect.addEventListener("change", applyFilters);

// Open cart
cartBtn.addEventListener("click", () => {
    cartDrawer.classList.add("open");
});

// Close cart
closeCart.addEventListener("click", () => {
    cartDrawer.classList.remove("open");
});

// Initialize
updateWishlistCount();
fetchProducts();

console.log("Trendora Phase 4 Initialized!");

// ==========================================
// TRENDORA - PHASE 6 CHECKOUT SYSTEM
// ==========================================

const checkoutBtn = document.getElementById("checkoutBtn");
const checkoutModal = document.getElementById("checkoutModal");
const closeModal = document.getElementById("closeModal");

const checkoutForm = document.getElementById("checkoutForm");
const checkoutItems = document.getElementById("checkoutItems");
const checkoutTotal = document.getElementById("checkoutTotal");

const checkoutFormSection =
    document.getElementById("checkoutFormSection");

const orderSuccess = document.getElementById("orderSuccess");
const orderIdElement = document.getElementById("orderId");
const successCustomer = document.getElementById("successCustomer");

const continueShopping =
    document.getElementById("continueShopping");

// Calculate final order amount
function calculateOrderTotal() {

    let subtotal = 0;

    cart.forEach(item => {
        const product = allProducts.find(
            p => p.id === item.id
        );

        if (product) {
            subtotal += product.price * item.quantity;
        }
    });

    const tax = subtotal * 0.18;
    const shipping = subtotal === 0
        ? 0
        : subtotal >= 100 ? 0 : 10;

    return subtotal + tax + shipping;
}

// Open checkout
checkoutBtn.addEventListener("click", () => {

    if (cart.length === 0) {
        alert("Your shopping cart is empty!");
        return;
    }

    const totalItems = cart.reduce(
        (sum, item) => sum + item.quantity,
        0
    );

    checkoutItems.textContent = totalItems;

    checkoutTotal.textContent =
        calculateOrderTotal().toFixed(2);

    checkoutFormSection.style.display = "block";
    orderSuccess.style.display = "none";

    checkoutModal.classList.add("show");

});

// Close checkout
closeModal.addEventListener("click", () => {
    checkoutModal.classList.remove("show");
});

// Close when clicking outside the modal
checkoutModal.addEventListener("click", event => {

    if (event.target === checkoutModal) {
        checkoutModal.classList.remove("show");
    }

});

// Place order
checkoutForm.addEventListener("submit", event => {

    event.preventDefault();

    if (cart.length === 0) {
        alert("Your cart is empty!");
        checkoutModal.classList.remove("show");
        return;
    }

    const customerName =
        document.getElementById("customerName").value.trim();

    const customerEmail =
        document.getElementById("customerEmail").value.trim();

    const customerPhone =
        document.getElementById("customerPhone").value.trim();

    const customerAddress =
        document.getElementById("customerAddress").value.trim();

    if (
        !customerName ||
        !customerEmail ||
        !customerPhone ||
        !customerAddress
    ) {
        alert("Please complete all required fields.");
        return;
    }

    // Generate demo order ID
    const newOrderId =
        "TRD-" + Date.now().toString().slice(-8);

    // Show order confirmation
    orderIdElement.textContent = newOrderId;

    successCustomer.textContent =
        "Thank you, " + customerName + "! Your order has been confirmed.";

    checkoutFormSection.style.display = "none";
    orderSuccess.style.display = "block";

    // Clear shopping cart
    cart = [];

    saveCart();
    updateCart();

    checkoutForm.reset();

    

});

// Continue shopping
continueShopping.addEventListener("click", () => {

    checkoutModal.classList.remove("show");
    cartDrawer.classList.remove("open");

    checkoutFormSection.style.display = "block";
    orderSuccess.style.display = "none";

    window.location.hash = "products";

});

console.log("Trendora Phase 6 Checkout Initialized!");
// ==========================================
// PHASE 9 - PRODUCT DETAILS MODAL
// ==========================================

const productModal = document.getElementById("productModal");
const productDetails = document.getElementById("productDetails");
const closeProductModal = document.getElementById("closeProductModal");

productGrid.addEventListener("click", function(event) {

    const button = event.target.closest(".view-details-btn");

    if (!button) return;

    const productId = button.dataset.id;

    const product = allProducts.find(
        item => String(item.id) === String(productId)
    );

    if (!product) return;

    productDetails.innerHTML = `
        <div class="product-detail-layout">

            <div class="product-detail-image">
                <img src="${product.image}" alt="${product.title}">
            </div>

            <div class="product-detail-info">

                <span class="product-category">
                    ${product.category}
                </span>

                <h2>${product.title}</h2>

                <div class="product-rating">
                    ⭐ ${product.rating.rate}
                    (${product.rating.count} reviews)
                </div>

                <h3 class="product-detail-price">
                    $${Number(product.price).toFixed(2)}
                </h3>

                <p class="product-description">
                    ${product.description || "No description available."}
                </p>

                <button class="add-cart-btn"
                        data-id="${product.id}">
                    Add to Cart 🛒
                </button>

            </div>

        </div>
    `;

    productModal.classList.add("active");

});

// Close modal

closeProductModal.addEventListener("click", function() {
    productModal.classList.remove("active");
});

// Close on background click

productModal.addEventListener("click", function(event) {
    if (event.target === productModal) {
        productModal.classList.remove("active");
    }
});

// Close using Escape key

document.addEventListener("keydown", function(event) {
    if (event.key === "Escape") {
        productModal.classList.remove("active");
    }
});
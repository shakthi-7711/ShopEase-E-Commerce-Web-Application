
// =====================================
// ShopEase - E-Commerce Application
// =====================================

const API_URL = "http://localhost:5000/api/products";

let products = [];
let cart = [];

// HTML Elements
const cartCount = document.getElementById("cartCount");
const cartButton = document.getElementById("cartButton");
const searchInput = document.getElementById("searchInput");
const productGrid = document.getElementById("productGrid");

// Product Images
const productImages = {
    1: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500",
    2: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500",
    3: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500",
    4: "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=500"
};

// =====================================
// LOAD PRODUCTS FROM BACKEND
// =====================================

async function loadProducts() {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Failed to load products");
        }

        products = await response.json();

        displayProducts(products);

    } catch (error) {
        console.error("Error:", error);

        productGrid.innerHTML =
            "<p>Unable to load products. Please start your backend server.</p>";
    }
}

// =====================================
// DISPLAY PRODUCTS
// =====================================

function displayProducts(productList) {
    productGrid.innerHTML = "";

    if (productList.length === 0) {
        productGrid.innerHTML = "<p>No products found.</p>";
        return;
    }

    productList.forEach(product => {

        const card = document.createElement("div");
        card.className = "product-card";

        const image = document.createElement("img");
        image.src = product.image || productImages[product.id];
        image.alt = product.name;
        image.loading = "lazy";

        image.onerror = () => {
            image.alt = "Product image unavailable";
        };

        const info = document.createElement("div");
        info.className = "product-info";

        const category = document.createElement("p");
        category.className = "category-name";
        category.textContent = product.category;

        const name = document.createElement("h3");
        name.textContent = product.name;

        const price = document.createElement("p");
        price.className = "price";
        price.textContent =
            "₹" + product.price.toLocaleString("en-IN");

        const button = document.createElement("button");
        button.className = "add-btn";
        button.textContent = "Add to Cart";

        button.addEventListener("click", () => {
            addToCart(product);
            button.textContent = "Added ✓";

            setTimeout(() => {
                button.textContent = "Add to Cart";
            }, 1000);
        });

        info.appendChild(category);
        info.appendChild(name);
        info.appendChild(price);
        info.appendChild(button);

        card.appendChild(image);
        card.appendChild(info);

        productGrid.appendChild(card);
    });
}

// =====================================
// ADD PRODUCTS TO CART
// =====================================

function addToCart(product) {

    const existingItem = cart.find(
        item => item.id === product.id
    );

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }

    updateCartCount();
}

// =====================================
// UPDATE CART COUNTER
// =====================================

function updateCartCount() {

    const totalItems = cart.reduce(
        (total, item) => total + item.quantity,
        0
    );

    cartCount.textContent = totalItems;
}

// =====================================
// SHOW SHOPPING CART
// =====================================

function showCart() {

    if (cart.length === 0) {
        alert("Your shopping cart is empty!");
        return;
    }

    let total = 0;

    let message = "🛒 YOUR SHOPPING CART\n\n";

    cart.forEach((item, index) => {

        const subtotal = item.price * item.quantity;

        total += subtotal;

        message +=
            `${index + 1}. ${item.name}\n` +
            `Quantity: ${item.quantity}\n` +
            `Price: ₹${subtotal.toLocaleString("en-IN")}\n\n`;
    });

    message +=
        "-------------------------\n" +
        `TOTAL: ₹${total.toLocaleString("en-IN")}`;

    alert(message);
}

// =====================================
// REMOVE PRODUCT FROM CART
// =====================================

function removeFromCart(productId) {

    cart = cart.filter(
        item => item.id !== productId
    );

    updateCartCount();
}

// =====================================
// CLEAR SHOPPING CART
// =====================================

function clearCart() {

    cart = [];

    updateCartCount();
}

// =====================================
// PRODUCT SEARCH
// =====================================

searchInput.addEventListener("input", () => {

    const searchValue = searchInput.value.toLowerCase();

    const filteredProducts = products.filter(product => {

        return (
            product.name.toLowerCase().includes(searchValue) ||
            product.category.toLowerCase().includes(searchValue)
        );

    });

    displayProducts(filteredProducts);
});

// =====================================
// CART BUTTON EVENT
// =====================================

cartButton.addEventListener("click", showCart);

// =====================================
// INITIALIZE APPLICATION
// =====================================

updateCartCount();
loadProducts();

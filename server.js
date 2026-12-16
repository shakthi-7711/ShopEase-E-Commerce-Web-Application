
const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;

// JSON database paths
const productsFile = path.join(__dirname, "products.json");
const usersFile = path.join(__dirname, "users.json");
const ordersFile = path.join(__dirname, "orders.json");

// Read JSON data
function readData(file) {
    try {
        return JSON.parse(fs.readFileSync(file, "utf8"));
    } catch (error) {
        return [];
    }
}

// Save JSON data
function saveData(file, data) {
    fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

// Home route
app.get("/", (req, res) => {
    res.send("ShopEase E-Commerce API is running successfully!");
});

// Get all products
app.get("/api/products", (req, res) => {
    const products = readData(productsFile);
    res.json(products);
});

// Add a product
app.post("/api/products", (req, res) => {
    const { name, price, category, image } = req.body;

    if (!name || !Number.isFinite(price) || price <= 0 || !category) {
        return res.status(400).json({
            message: "Valid name, price and category are required"
        });
    }

    const products = readData(productsFile);

    const newProduct = {
        id: Date.now(),
        name,
        price,
        category,
        image: image || ""
    };

    products.push(newProduct);
    saveData(productsFile, products);

    res.status(201).json({
        message: "Product added successfully",
        product: newProduct
    });
});

// Delete a product
app.delete("/api/products/:id", (req, res) => {
    const products = readData(productsFile);

    const updatedProducts = products.filter(
        product => product.id !== Number(req.params.id)
    );

    if (updatedProducts.length === products.length) {
        return res.status(404).json({
            message: "Product not found"
        });
    }

    saveData(productsFile, updatedProducts);

    res.json({ message: "Product deleted successfully" });
});

// Get all orders
app.get("/api/orders", (req, res) => {
    res.json(readData(ordersFile));
});

// Create an order
app.post("/api/orders", (req, res) => {
    const { customerName, items } = req.body;

    if (!customerName || !Array.isArray(items) || items.length === 0) {
        return res.status(400).json({
            message: "Customer name and order items are required"
        });
    }

    const products = readData(productsFile);
    let total = 0;

    for (const item of items) {
        const product = products.find(
            product => product.id === Number(item.productId)
        );

        if (!product || !Number.isInteger(item.quantity) || item.quantity <= 0) {
            return res.status(400).json({
                message: "Invalid product or quantity"
            });
        }

        total += product.price * item.quantity;
    }

    const orders = readData(ordersFile);

    const newOrder = {
        id: Date.now(),
        customerName,
        items,
        total,
        status: "Pending",
        createdAt: new Date().toISOString()
    };

    orders.push(newOrder);
    saveData(ordersFile, orders);

    res.status(201).json({
        message: "Order created successfully",
        order: newOrder
    });
});

app.listen(PORT, () => {
    console.log(`ShopEase server running on port ${PORT}`);
});

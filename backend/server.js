const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

const PORT = 5000;

/* ---------------- PRODUCTS ---------------- */

const products = [
  {
    id: 1,
    name: "Laptop Pro",
    price: 50000,
    image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8",
    rating: 4.5
  },
  {
    id: 2,
    name: "Smartphone X",
    price: 20000,
    image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9",
    rating: 4.2
  },
  {
    id: 3,
    name: "Wireless Headphones",
    price: 2000,
    image: "https://images.unsplash.com/photo-1518444065439-e933c06ce9cd",
    rating: 4.7
  }
];

/* ---------------- IN-MEMORY STORAGE ---------------- */

let cart = [];
let users = [];
let orders = [];

/* ---------------- ROUTES ---------------- */

// Home
app.get("/", (req, res) => {
  res.send("Backend is running");
});

// Get Products
app.get("/api/products", (req, res) => {
  res.json(products);
});

// Get Cart
app.get("/api/cart", (req, res) => {
  res.json(cart);
});

// Add to Cart
app.post("/api/cart", (req, res) => {
  const item = req.body;
  cart.push(item);
  res.json({ message: "Item added to cart", cart });
});

// Remove from Cart
app.delete("/api/cart/:id", (req, res) => {
  const id = parseInt(req.params.id);
  cart = cart.filter(item => item.id !== id);
  res.json({ message: "Item removed from cart", cart });
});

/* ---------------- CHECKOUT (USER-SPECIFIC) ---------------- */

app.post("/api/checkout", (req, res) => {
  const { address, paymentMethod, username } = req.body;

  if (cart.length === 0) {
    return res.status(400).json({ message: "Cart is empty" });
  }

  if (!address || !paymentMethod || !username) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  const total = cart.reduce((sum, item) => sum + item.price, 0);

  const order = {
    id: orders.length + 1,
    user: username,   // 🔥 linked to user
    items: cart,
    total,
    address,
    paymentMethod,
    status: "Processing",
    createdAt: new Date()
  };

  orders.push(order);
  cart = [];

  res.json({
    message: "Order placed successfully",
    order
  });
});

/* ---------------- GET USER ORDERS ---------------- */

app.get("/api/orders/:username", (req, res) => {
  const userOrders = orders.filter(
    order => order.user === req.params.username
  );

  res.json(userOrders);
});

/* ---------------- ORDER TRACKING ---------------- */

app.put("/api/orders/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const order = orders.find(o => o.id === id);

  if (!order) {
    return res.status(404).json({ message: "Order not found" });
  }

  const statusFlow = [
    "Processing",
    "Shipped",
    "Out for Delivery",
    "Delivered"
  ];

  const currentIndex = statusFlow.indexOf(order.status);

  if (currentIndex < statusFlow.length - 1) {
    order.status = statusFlow[currentIndex + 1];
  }

  res.json(order);
});

/* ---------------- AUTH ---------------- */

// Register
app.post("/api/register", (req, res) => {
  const { username, password } = req.body;

  const existingUser = users.find(u => u.username === username);
  if (existingUser) {
    return res.status(400).json({ message: "User already exists" });
  }

  users.push({ username, password });
  res.json({ message: "User registered successfully" });
});

// Login
app.post("/api/login", (req, res) => {
  const { username, password } = req.body;

  const user = users.find(
    u => u.username === username && u.password === password
  );

  if (user) {
    res.json({ message: "Login successful", username });
  } else {
    res.status(401).json({ message: "Invalid credentials" });
  }
});

/* ---------------- START SERVER ---------------- */

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
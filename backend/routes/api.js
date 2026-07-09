import express from "express";
import {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  seedLegacyProducts,
} from "../controller/product.controller.js";
import {
  createOrder,
  getOrderById,
  getOrdersByUser,
  getAllOrders,
  updateOrderStatus,
} from "../controller/order.controller.js";
import { getCart, upsertCart, clearCart } from "../controller/cart.controller.js";
import {
  createCustomOrder,
  getCustomOrders,
  getCustomOrdersByUser,
  getCustomOrderById,
  setCustomOrderPrice,
  updateCustomOrderStatus,
} from "../controller/customOrder.controller.js";
import {
  subscribeNewsletter,
  unsubscribeNewsletter,
} from "../controller/newsletter.controller.js";
import {
  getTestimonials,
  createTestimonial,
} from "../controller/testimonial.controller.js";
import {
  getPortfolioItems,
  createPortfolioItem,
} from "../controller/portfolio.controller.js";
import { getMetrics, createMetric } from "../controller/analytics.controller.js";
import {
  login as authLogin,
  register as authRegister,
  verifyOtp,
  forgotPassword,
  resetPassword,
} from "../controller/auth.controller.js";
import { getMe, updateMe, getUsers, updateUser } from "../controller/user.controller.js";
import { getInventory, updateStock, syncInventoryWithProducts } from "../controller/inventory.controller.js";

const router = express.Router();

// Product routes
router.get("/products", getProducts);
router.get("/products/:id", getProductById);
router.post("/products", createProduct);
router.post("/products/seed-legacy", seedLegacyProducts);
router.put("/products/:id", updateProduct);
router.delete("/products/:id", deleteProduct);

// Order routes
router.post("/orders", createOrder);
router.get("/orders/:id", getOrderById);
router.get("/orders/user/:userId", getOrdersByUser);
router.get("/orders", getAllOrders);
router.patch("/orders/:id/status", updateOrderStatus);

// Cart routes
router.get("/cart", getCart);
router.post("/cart", upsertCart);
router.post("/cart/clear", clearCart);

// Custom order / design request routes
router.post("/custom-orders", createCustomOrder);
router.get("/custom-orders", getCustomOrders);
router.get("/custom-orders/user/:userId", getCustomOrdersByUser);
router.get("/custom-orders/:id", getCustomOrderById);
router.patch("/custom-orders/:id/price", setCustomOrderPrice);
router.patch("/custom-orders/:id/status", updateCustomOrderStatus);

// Newsletter routes
router.post("/newsletter/subscribe", subscribeNewsletter);
router.post("/newsletter/unsubscribe", unsubscribeNewsletter);

// Testimonial routes
router.get("/testimonials", getTestimonials);
router.post("/testimonials", createTestimonial);

// Portfolio routes
router.get("/portfolio", getPortfolioItems);
router.post("/portfolio", createPortfolioItem);

// Analytics routes
router.get("/metrics", getMetrics);
router.post("/metrics", createMetric);

// Auth routes
router.post("/auth/login", authLogin);
router.post("/auth/register", authRegister);
router.post("/auth/verify-otp", verifyOtp);
router.post("/auth/forgot-password", forgotPassword);
router.post("/auth/reset-password", resetPassword);

// User/profile routes
router.get("/users/me", getMe);
router.put("/users/me", updateMe);
router.get("/users", getUsers); // admin
router.patch("/users/:id", updateUser); // admin

// Inventory routes
router.get("/inventory", getInventory);
router.post("/inventory/sync-products", syncInventoryWithProducts);
router.patch("/inventory/:id/stock", updateStock);

export default router;

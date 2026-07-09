import CustomOrder from "../models/customOrder.model.js";

export const createCustomOrder = async (req, res) => {
  try {
    const order = await CustomOrder.create(req.body);
    res.status(201).json(order);
  } catch (err) {
    res.status(400).json({ message: "Failed to create custom order" });
  }
};

export const getCustomOrders = async (req, res) => {
  try {
    const orders = await CustomOrder.find()
      .populate("userId", "userName email phone")
      .sort({ createdAt: -1 })
      .lean();
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch custom orders" });
  }
};

export const getCustomOrdersByUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const orders = await CustomOrder.find({ userId })
      .populate("userId", "userName email phone")
      .sort({ createdAt: -1 })
      .lean();
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch custom orders" });
  }
};

export const getCustomOrderById = async (req, res) => {
  try {
    const order = await CustomOrder.findById(req.params.id).lean();
    if (!order) {
      return res.status(404).json({ message: "Custom order not found" });
    }
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch custom order" });
  }
};

export const setCustomOrderPrice = async (req, res) => {
  try {
    const { pricePerPiece } = req.body;
    const orderId = req.params.id;

    if (pricePerPiece === undefined || pricePerPiece === null || Number(pricePerPiece) < 0) {
      return res.status(400).json({ message: "Valid price per piece is required" });
    }

    const order = await CustomOrder.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: "Custom order not found" });
    }

    const newPrice = Number(pricePerPiece);
    const qty = Number(order.quantity) || 1;
    const newTotal = newPrice * qty;

    const updatedOrder = await CustomOrder.findByIdAndUpdate(
      orderId,
      {
        pricePerPiece: newPrice,
        total: newTotal,
        status: "quoted",
      },
      { new: true }
    );

    res.json(updatedOrder);
  } catch (err) {
    console.error("[setCustomOrderPrice] error:", err);
    res.status(500).json({ message: err?.message || "Failed to set custom order price" });
  }
};

export const updateCustomOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const orderId = req.params.id;

    const allowedStatuses = ["pending", "quoted", "confirmed", "in_production", "ready", "delivered", "cancelled"];
    if (!status || !allowedStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const order = await CustomOrder.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: "Custom order not found" });
    }

    const updatedOrder = await CustomOrder.findByIdAndUpdate(
      orderId,
      { status },
      { new: true }
    );

    res.json(updatedOrder);
  } catch (err) {
    console.error("[updateCustomOrderStatus] error:", err);
    res.status(500).json({ message: err?.message || "Failed to update custom order status" });
  }
};

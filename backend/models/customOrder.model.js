import mongoose from "mongoose";

const customOrderSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: false,
    },
    requestDetails: {
      type: String,
      required: true,
      trim: true,
    },
    aiPrompt: {
      type: String,
      trim: true,
    },
    aiResult: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: ["pending", "quoted", "confirmed", "in_production", "ready", "delivered", "cancelled"],
      default: "pending",
    },
    quantity: {
      type: Number,
      default: 1,
      min: 1,
    },
    pricePerPiece: {
      type: Number,
      default: 0,
      min: 0,
    },
    total: {
      type: Number,
      default: 0,
      min: 0,
    },
    attachments: {
      type: [String],
      default: [],
    },
    paymentMethod: {
      type: String,
      enum: ["cash", "gcash"],
      default: "cash",
    },
    gcashRefNumber: {
      type: String,
      trim: true,
    },
    gcashRegisteredName: {
      type: String,
      trim: true,
    },
    gcashProofImage: {
      type: String,
      trim: true,
    },
  },
  { timestamps: true }
);

const CustomOrder = mongoose.model("CustomOrder", customOrderSchema);
export default CustomOrder;

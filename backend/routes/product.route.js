import express from 'express';
import mongoose, {get } from 'mongoose';
import Product from '../models/product.model.js';
import {
    getProducts,
    createProduct,
    updateProducts,
    deleteProducts
} from '../controller/product.controller.js';
const router = express.Router();


router.get("/", getProducts);

router.post("/", createProduct);

router.delete("/:id", deleteProducts);

router.put("/:id", updateProducts);

export default router;
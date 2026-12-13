const express = require('express');
const mongoose = require('mongoose');
const Order = require('../models/Order');
const Product = require('../models/Product');
const { protect } = require('../middleware/auth');

const router = express.Router();

/**
 * @route   POST /api/orders
 * @desc    Create a new order for the logged-in user and decrement product stock
 */
router.post('/', protect, async (req, res, next) => {
  try {
    const { items, shippingAddress } = req.body || {};

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Your cart is empty. Add items before placing an order.' });
    }

    const orderItems = [];
    let totalAmount = 0;

    // Validate all products and compute authoritative total on the server
    for (const item of items) {
      const productId = item.productId || item.product || item._id;
      const quantity = Number(item.quantity);

      if (!mongoose.Types.ObjectId.isValid(productId)) {
        return res.status(400).json({ message: 'Invalid product ID in order items.' });
      }

      if (!Number.isInteger(quantity) || quantity < 1) {
        return res.status(400).json({ message: 'Item quantity must be a positive integer.' });
      }

      const product = await Product.findById(productId);
      if (!product) {
        return res.status(404).json({ message: `Product not found (${productId}).` });
      }

      if (product.stock < quantity) {
        return res.status(400).json({
          message: `Insufficient stock for "${product.name}". Only ${product.stock} left.`,
        });
      }

      orderItems.push({
        product: product._id,
        name: product.name,
        price: product.price,
        quantity,
        imageUrl: product.imageUrl,
      });

      totalAmount += product.price * quantity;
    }

    // Decrement stock atomically per item with rollback if a concurrent order depletes stock
    const decremented = [];
    try {
      for (const entry of orderItems) {
        const updated = await Product.findOneAndUpdate(
          { _id: entry.product, stock: { $gte: entry.quantity } },
          { $inc: { stock: -entry.quantity } },
          { new: true }
        );

        if (!updated) {
          throw new Error(`Insufficient stock for "${entry.name}". Please refresh your cart.`);
        }
        decremented.push(entry);
      }

      const roundedTotal = Math.round(totalAmount * 100) / 100;
      const order = await Order.create({
        user: req.user._id,
        items: orderItems,
        totalAmount: roundedTotal,
        status: 'Pending',
        shippingAddress: shippingAddress || undefined,
      });

      return res.status(201).json({
        message: 'Order placed successfully!',
        order,
      });
    } catch (err) {
      for (const entry of decremented) {
        await Product.findByIdAndUpdate(entry.product, { $inc: { stock: entry.quantity } });
      }
      return res.status(400).json({ message: err.message });
    }
  } catch (error) {
    return next(error);
  }
});

/**
 * @route   GET /api/orders
 * @desc    Get orders belonging to the authenticated user
 */
router.get('/', protect, async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    return res.json(orders);
  } catch (error) {
    return next(error);
  }
});

module.exports = router;

const express = require('express');
const Product = require('../models/product');
const router = express.Router();

// GET /api/products/search?query=&category=&size=&minPrice=&maxPrice=&page=&limit=
router.get('/', async (req, res) => {
  try {
    const {
      query = '',
      category,
      size,
      minPrice,
      maxPrice,
      page = 1,
      limit = 10
    } = req.query;

    const filter = {};
    if (query) {
      filter.$or = [
        { name: { $regex: query, $options: 'i' } },
        { description: { $regex: query, $options: 'i' } }
      ];
    }
    if (category) {
      filter.category = category;
    }
    if (size) {
      filter.sizes = size;
    }
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    const skip = (Number(page) - 1) * Number(limit);
    const products = await Product.find(filter)
      .skip(skip)
      .limit(Number(limit));
    const total = await Product.countDocuments(filter);

    res.json({
      products,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit))
    });
  } catch (err) {
    console.error('Error in /api/products/search:', err);
    res.status(500).json({ error: 'Server error.' });
  }
});

module.exports = router;

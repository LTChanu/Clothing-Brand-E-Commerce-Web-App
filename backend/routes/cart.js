const express = require('express');
const Cart = require('../models/cart');
const Product = require('../models/product');
const router = express.Router();

// Get current user's cart (or guest cart by session/userId)
router.get('/', async (req, res) => {
  try {
    const userId = req.user || req.query.userId || null;
    if (!userId) {
      return res.json({ items: [] });
    }
    
    let cart = await Cart.findOne({ userId });
    if (!cart) {
      cart = { items: [] };
    }
    
    // Populate product details if available
    if (cart.items && cart.items.length > 0) {
      await Cart.populate(cart, {
        path: 'items.product',
        select: 'name price imageUrl'
      });
    }
    
    console.log('Fetched cart for userId:', userId, cart);
    res.json(cart);
  } catch (err) {
    console.error('Error fetching cart:', err);
    res.status(500).json({ error: 'Server error.' });
  }
});

// Add item to cart
router.post('/', async (req, res) => {
  try {
    const userId = req.user || req.body.userId || null;
    const { product, size, quantity, productName } = req.body;
    
    if (!userId) {
      return res.status(400).json({ error: 'User ID is required' });
    }
    
    // Fetch product to get current price
    const productDoc = await Product.findById(product);
    if (!productDoc) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    let cart = await Cart.findOne({ userId });
    if (!cart) {
      cart = new Cart({ userId, items: [] });
    }
    
    // Check if item exists with same product and size
    const existingItemIndex = cart.items.findIndex(
      i => i.product.toString() === product && i.size === size
    );
    
    if (existingItemIndex > -1) {
      // Update existing item quantity
      cart.items[existingItemIndex].quantity += quantity;
    } else {
      // Add new item
      cart.items.push({
        product,
        productName,
        productPrice: productDoc.price, // Store current price
        size,
        quantity
      });
    }
    
    await cart.save();
    res.json({ message: 'Item added to cart.', cart });
  } catch (err) {
    console.error('Error updating cart item:', err);
    res.status(400).json({ error: 'Invalid cart data.' });
  }
});

// Update cart item
router.put('/:itemId', async (req, res) => {
  try {
    const userId = req.user || req.query.userId || req.body.userId || null;
    const { quantity, size } = req.body;
    
    if (!userId) {
      return res.status(400).json({ error: 'User ID is required' });
    }
    
    const cart = await Cart.findOne({ userId });
    if (!cart) {
      return res.status(404).json({ error: 'Cart not found.' });
    }
    
    const item = cart.items.id(req.params.itemId);
    if (!item) {
      return res.status(404).json({ error: 'Item not found.' });
    }
    
    if (quantity) {
      item.quantity = Math.max(1, quantity);
    }
    if (size) {
      // Check if new size is available for this product
      const productDoc = await Product.findById(item.product);
      if (productDoc && productDoc.sizes.includes(size)) {
        item.size = size;
        // Update price if size changes (though typically price is same)
        item.productPrice = productDoc.price;
      } else {
        return res.status(400).json({ error: 'Invalid size for this product.' });
      }
    }
    
    await cart.save();
    // Populate product details for response
    await Cart.populate(cart, {
      path: 'items.product',
      select: 'name price imageUrl'
    });
    res.json({ message: 'Item updated.', cart });
  } catch (err) {
    console.error('Error updating cart item:', err);
    res.status(400).json({ error: 'Invalid cart data.' });
  }
});

// Remove item from cart
router.delete('/:itemId', async (req, res) => {
  try {
    const userId = req.user || req.query.userId || null;
    const { itemId } = req.params;

    if (!userId) {
      return res.status(400).json({ error: 'User ID is required' });
    }

    const cart = await Cart.findOne({ userId });
    if (!cart) {
      return res.status(404).json({ error: 'Cart not found.' });
    }

    // Find the index of the item
    const index = cart.items.findIndex((i) => i._id.toString() === itemId);
    if (index === -1) {
      return res.status(404).json({ error: 'Item not found.' });
    }

    // Remove item safely
    cart.items.splice(index, 1);

    await cart.save();

    res.json({ message: 'Item removed from cart.', cart });
  } catch (err) {
    console.error('Error removing cart item:', err);
    res.status(400).json({ error: 'Invalid cart data.' });
  }
});

// Merge guest cart into user cart - NEW ENDPOINT
router.post('/merge', async (req, res) => {
  try {
    const { userId, guestId } = req.body;
    
    if (!userId || !guestId) {
      return res.status(400).json({ error: 'Both userId and guestId are required' });
    }

    console.log(`Merging cart: guestId=${guestId} -> userId=${userId}`);

    // Get guest cart
    const guestCart = await Cart.findOne({ userId: guestId });
    if (!guestCart || !guestCart.items || guestCart.items.length === 0) {
      return res.json({ message: 'No guest cart to merge', mergedItems: 0 });
    }

    // Get or create user cart
    let userCart = await Cart.findOne({ userId });
    if (!userCart) {
      userCart = new Cart({ userId, items: [] });
    }

    let mergedCount = 0;
    
    // Merge each guest item
    for (const guestItem of guestCart.items) {
      // Check if same product and size already exists in user cart
      const existingItemIndex = userCart.items.findIndex(
        item => item.product.toString() === guestItem.product.toString() && 
                item.size === guestItem.size
      );

      if (existingItemIndex > -1) {
        // Increase quantity of existing item
        userCart.items[existingItemIndex].quantity += guestItem.quantity;
        mergedCount++;
      } else {
        // Add new item
        userCart.items.push({
          product: guestItem.product,
          productName: guestItem.productName,
          productPrice: guestItem.productPrice,
          size: guestItem.size,
          quantity: guestItem.quantity
        });
        mergedCount++;
      }
    }

    // Save user cart
    await userCart.save();

    // Delete guest cart
    await Cart.deleteOne({ userId: guestId });

    console.log(`Successfully merged ${mergedCount} items from guest cart`);

    res.json({ 
      message: `Successfully merged ${mergedCount} items into your cart`,
      mergedItems: mergedCount,
      cart: userCart 
    });

  } catch (err) {
    console.error('Cart merge error:', err);
    res.status(500).json({ error: 'Failed to merge cart' });
  }
});

module.exports = router;
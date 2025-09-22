const express = require('express');
const mongoose = require('mongoose'); // Add this for ObjectId validation
const Order = require('../models/order');
const Cart = require('../models/cart');
const { auth } = require('./auth');
const router = express.Router();
const sendOrderConfirmationEmail = require('../utils/sendOrderConfirmationEmail.js');

// FIXED: Move /recent route to the TOP before /:id
router.get('/recent', auth, async (req, res) => {
  try {
    console.log('📊 Fetching order summary for user:', req.user);
    
    // Get recent orders
    const recentOrders = await Order.find({ 
      userId: req.user.toString() // Ensure string comparison
    })
      .populate('items.product', 'name price imageUrl')
      .sort({ orderDate: -1 })
      .limit(5);
    
    // Get total orders count
    const totalOrdersCount = await Order.countDocuments({ 
      userId: req.user.toString() 
    });
    
    // Calculate total spent using simple loop (more reliable)
    let totalSpent = 0;
    const allOrders = await Order.find({ userId: req.user.toString() });
    
    allOrders.forEach(order => {
      totalSpent += parseFloat(order.totalPrice) || 0;
    });
    
    console.log(`📊 Summary: ${recentOrders.length} recent, ${totalOrdersCount} total, $${totalSpent.toFixed(2)} spent`);
    
    // Ensure all recent orders have proper item details
    const recentOrdersWithDetails = recentOrders.map(order => ({
      ...order.toObject(),
      items: order.items.map(item => ({
        ...item.toObject(),
        productName: item.productName || item.product?.name || 'Unknown Product',
        productPrice: item.productPrice || item.product?.price || 0,
        imageUrl: item.product?.imageUrl || null
      }))
    }));
    
    res.json({
      recentOrders: recentOrdersWithDetails,
      totalOrders: totalOrdersCount,
      totalSpent: parseFloat(totalSpent.toFixed(2))
    });
  } catch (err) {
    console.error('❌ Error fetching recent orders:', err);
    res.status(500).json({ 
      recentOrders: [],
      totalOrders: 0,
      totalSpent: 0 
    });
  }
});

// Create order - PROTECTED ROUTE (Your existing code with small fixes)
router.post('/', auth, async (req, res) => {
  try {
    const userId = req.user.toString(); // FIXED: Ensure string
    const { items, totalPrice, email, shippingAddress, billingAddress, paymentMethod } = req.body;

    console.log('🛒 Creating order...');
    console.log('👤 User ID:', userId);
    console.log('📧 Email:', email);
    console.log('🛍️  Items count:', items?.length);
    console.log('💰 Total price:', totalPrice);

    // Validate required fields
    if (!items || !Array.isArray(items) || items.length === 0) {
      console.log('❌ Validation failed: No items');
      return res.status(400).json({ error: 'Items are required' });
    }
    if (!totalPrice || totalPrice <= 0) {
      console.log('❌ Validation failed: Invalid total price');
      return res.status(400).json({ error: 'Valid total price is required' });
    }
    if (!email || !email.includes('@')) {
      console.log('❌ Validation failed: Invalid email');
      return res.status(400).json({ error: 'Valid email is required' });
    }

    // Validate all items have required fields
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (!item.product || !item.size || !item.quantity || !item.productName || !item.productPrice) {
        console.log(`❌ Item ${i} validation failed:`, item);
        return res.status(400).json({ 
          error: `Each item must have product, size, quantity, productName, and productPrice`
        });
      }
    }

    console.log('✅ All validations passed');

    // FIXED: Don't manually set _id - let MongoDB auto-generate it
    const orderData = { 
      userId, // Use userId as intended, not _id
      email,
      items: items.map(item => ({
        product: item.product,
        productName: item.productName.trim(),
        imageUrl: item.imageUrl || '', // Keep your imageUrl field
        productPrice: parseFloat(item.productPrice),
        size: item.size.toUpperCase(),
        quantity: parseInt(item.quantity)
      })),
      totalPrice: parseFloat(totalPrice),
      shippingAddress: shippingAddress ? {
        fullName: shippingAddress.fullName?.trim(),
        address: shippingAddress.address?.trim(),
        city: shippingAddress.city?.trim(),
        state: shippingAddress.state?.trim(),
        zipCode: shippingAddress.zipCode?.trim(),
        country: shippingAddress.country?.trim()
      } : null,
      billingAddress: billingAddress ? {
        fullName: billingAddress.fullName?.trim(),
        address: billingAddress.address?.trim(),
        city: billingAddress.city?.trim(),
        state: billingAddress.state?.trim(),
        zipCode: billingAddress.zipCode?.trim(),
        country: billingAddress.country?.trim()
      } : null,
      orderDate: new Date(), // Explicitly set orderDate
      paymentMethod: paymentMethod || 'credit-card'
    };
    
    console.log('📦 Order data prepared:', {
      userId,
      email,
      itemsCount: orderData.items.length,
      totalPrice: orderData.totalPrice,
      hasManualId: '_id' in orderData // Should be false
    });
    
    // FIXED: Remove manual _id from orderData
    const { _id, ...cleanOrderData } = orderData;
    const order = new Order(cleanOrderData);
    
    await order.save();
    
    console.log('✅ Order saved with auto-generated ID:', order._id.toString());

    // FIXED: Send email in background (non-blocking) - Keep your existing email logic
    if (email) {
      // Fire and forget - don't wait for email to complete
      sendOrderConfirmationEmail({
        to: email,
        order: {
          ...order.toObject(),
          _id: order._id.toString() // Pass string ID to email function
        }
      }).then(() => {
        console.log('✅ Confirmation email sent successfully (background)');
      }).catch((emailError) => {
        console.error('❌ Email sending failed (background):', emailError.message);
      });
    }

    // Clear user's cart
    await Cart.deleteOne({ userId });
    console.log('🗑️ User cart cleared successfully');

    // Respond immediately
    const responseOrder = {
      _id: order._id.toString(),
      userId: order.userId,
      email: order.email,
      items: order.items.map(item => ({
        _id: item._id.toString(),
        product: item.product.toString(),
        productName: item.productName,
        imageUrl: item.imageUrl, // Keep your imageUrl field
        productPrice: item.productPrice,
        size: item.size,
        quantity: item.quantity
      })),
      totalPrice: order.totalPrice,
      shippingAddress: order.shippingAddress,
      billingAddress: order.billingAddress,
      paymentMethod: order.paymentMethod,
      orderDate: order.orderDate,
      status: order.status || 'confirmed'
    };

    console.log('📦 Order response sent:', {
      orderId: responseOrder._id,
      totalItems: responseOrder.items.length,
      totalAmount: responseOrder.totalPrice
    });

    res.status(201).json({ 
      message: 'Order placed successfully!', 
      orderId: order._id.toString(),
      totalItems: order.items.length,
      totalAmount: order.totalPrice,
      emailSent: true,
      order: responseOrder
    });
  } catch (err) {
    console.error('❌ Order creation error:', err);
    console.error('Error details:', {
      message: err.message,
      name: err.name,
      code: err.code
    });
    res.status(500).json({ 
      error: err.message || 'Server error during order creation'
    });
  }
});

// Get user's recent orders summary
router.get('/recent', auth, async (req, res) => {
  try {
    console.log('📊 Fetching order summary for user:', req.user);
    
    // Get recent orders
    const recentOrders = await Order.find({ userId: req.user.toString() })
      .populate('items.product', 'name price imageUrl')
      .sort({ orderDate: -1 })
      .limit(5);
    
    // Get total orders count
    const totalOrdersCount = await Order.countDocuments({ userId: req.user.toString() });
    
    // Calculate total spent
    let totalSpent = 0;
    const allOrders = await Order.find({ userId: req.user.toString() });
    
    allOrders.forEach(order => {
      totalSpent += parseFloat(order.totalPrice) || 0;
    });
    
    console.log(`📊 Summary: ${totalOrdersCount} total orders, $${totalSpent.toFixed(2)} spent`);
    
    res.json({
      recentOrders,
      totalOrders: totalOrdersCount,
      totalSpent: parseFloat(totalSpent.toFixed(2))
    });
  } catch (err) {
    console.error('❌ Error fetching recent orders:', err);
    res.status(500).json({ 
      recentOrders: [],
      totalOrders: 0,
      totalSpent: 0 
    });
  }
});

// FIXED: Get order by ID - Add ObjectId validation
router.get('/:id', auth, async (req, res) => {
  try {
    // FIXED: Validate ObjectId format before querying
    const isValidObjectId = mongoose.Types.ObjectId.isValid(req.params.id);
    if (!isValidObjectId) {
      console.log('❌ Invalid ObjectId format:', req.params.id);
      return res.status(400).json({ error: 'Invalid order ID format' });
    }
    
    console.log('🔍 Fetching specific order:', req.params.id, 'for user:', req.user);
    
    const order = await Order.findOne({
      _id: req.params.id,
      userId: req.user.toString()
    }).populate('items.product', 'name price imageUrl');
    
    if (!order) {
      console.log('❌ Order not found:', req.params.id);
      return res.status(404).json({ error: 'Order not found.' });
    }
    
    console.log('✅ Order found:', order._id, 'Total:', order.totalPrice);
    res.json(order);
  } catch (err) {
    console.error('❌ Error fetching order:', err);
    res.status(500).json({ error: 'Server error.' });
  }
});

// Get all orders for a user
router.get('/user/:userId', auth, async (req, res) => {
  try {
    if (req.params.userId !== req.user.toString()) {
      return res.status(403).json({ error: 'Unauthorized' });
    }
    
    console.log('📋 Fetching all orders for user:', req.params.userId);
    const orders = await Order.find({ userId: req.params.userId.toString() })
      .populate('items.product', 'name price imageUrl')
      .sort({ orderDate: -1 });
    
    console.log(`📦 Found ${orders.length} orders`);
    res.json(orders);
  } catch (err) {
    console.error('Error fetching user orders:', err);
    res.status(500).json({ error: 'Server error.' });
  }
});

module.exports = router;
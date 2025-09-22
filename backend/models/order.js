const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const orderSchema = new Schema({
  // FIXED: Remove manual _id definition - let MongoDB handle it
  userId: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true
  },
  items: [
    {
      product: {
        type: Schema.Types.ObjectId,
        ref: 'Product',
        required: true
      },
      productName: { 
        type: String,
        required: true
      },
      productPrice: { 
        type: Number,
        required: true,
        min: 0
      },
      size: {
        type: String,
        enum: ['S', 'M', 'L', 'XL'],
        required: true
      },
      quantity: {
        type: Number,
        required: true,
        min: 1
      }
    }
  ],
  totalPrice: {
    type: Number,
    required: true,
    min: 0
  },
  shippingAddress: {
    fullName: { type: String, trim: true },
    address: { type: String, trim: true },
    city: { type: String, trim: true },
    state: { type: String, trim: true },
    zipCode: { type: String, trim: true },
    country: { type: String, trim: true }
  },
  billingAddress: {
    fullName: { type: String, trim: true },
    address: { type: String, trim: true },
    city: { type: String, trim: true },
    state: { type: String, trim: true },
    zipCode: { type: String, trim: true },
    country: { type: String, trim: true }
  },
  paymentMethod: {
    type: String,
    enum: ['credit-card', 'paypal'],
    default: 'credit-card'
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'],
    default: 'confirmed'
  }
}, { 
  timestamps: true // This creates createdAt and updatedAt
});

// FIXED: Proper indexes (no _id index needed)
orderSchema.index({ userId: 1, orderDate: -1 }); // Composite index for user orders sorted by date
orderSchema.index({ email: 1 }); // Index for email queries
orderSchema.index({ status: 1 }); // Index for status filtering

// Optional: Virtual for order number (human-readable ID)
orderSchema.virtual('orderNumber').get(function() {
  return this._id.toString().slice(-6).toUpperCase();
});

// Ensure virtuals are included in toJSON
orderSchema.set('toJSON', { virtuals: true });
orderSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Order', orderSchema);
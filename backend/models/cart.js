const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const cartSchema = new Schema({
  userId: {
    type: String,
    required: false // Changed to false to allow guest users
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
      productPrice: {  // NEW: Store price at time of adding to cart
        type: Number,
        required: true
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
  ]
}, { timestamps: true });

// Ensure no unique index on userId
cartSchema.index({ userId: 1 }, { unique: false, sparse: true });

module.exports = mongoose.model('Cart', cartSchema);
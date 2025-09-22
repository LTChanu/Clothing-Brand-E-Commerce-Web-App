const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const productSchema = new Schema({
  name: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  price: {
    type: Number,
    required: true
  },
  imageUrl: {
    type: String,
    required: true
  },
  category: {
    type: String,
    enum: ['Men', 'Women', 'Kids'],
    required: true
  },
  sizes: [{
    type: String,
    enum: ['S', 'M', 'L', 'XL'],
    required: true
  }]
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);
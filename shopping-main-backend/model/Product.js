const mongoose = require('mongoose');

// Define the product schema
const productSchema = new mongoose.Schema({
    name: {
    type: String,
    required: [true, 'Please enter product name'],
  },
  price: {
    type: Number,
    required: [true, 'Please enter product price'],
  },
  category: {
    type: String,
    required: [true, 'Please specify category'],
  },
  rating: {
    type: Number,
  },
  reviews: {
    type: Number,
  },
  image: {
    type: String,
    required: [true, 'Please provide product image URL'],
  },
  stock: {
      type: Number,
      required: [true, 'Please specify stock'],
      default: 1
  }
})

module.exports = mongoose.model('Product', productSchema);

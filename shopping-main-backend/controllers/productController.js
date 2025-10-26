const Product = require('../model/Product'); // Make sure to adjust the path as needed
const cloudinary = require('cloudinary').v2; // Cloudinary SDK
const catchAsyncErrors = require('../middleware/catchAyncError'); // Optional if you're using async error handling
const mongoose = require('mongoose');
const ErrorHandler = require("../utils.js/errorHandler"); // Make sure mongoose is imported

// Set up Cloudinary configuration (in your server.js or a config file)
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLIENT_NAME,
  api_key: process.env.CLOUDINARY_CLIENT_API,
  api_secret: process.env.CLOUDINARY_CLIENT_SECRET,
});

exports.createProduct = catchAsyncErrors(async (req, res, next) => {
  let imageUrl = '';
  if (req.file) {
    const result = await cloudinary.uploader.upload(req.file.path); // Upload image to Cloudinary
    imageUrl = result.secure_url; // Get image URL
  }

  // Create the product using the image URL
  const product = await Product.create({
    name: req.body.name,
    price: req.body.price,
    category: req.body.category,
    rating: req.body.rating,
    reviews: req.body.reviews,
    stock: req.body.stock,
    image: imageUrl || req.body.image, // Use the image URL from Cloudinary if available
  });

  res.status(201).json({ success: true, product });
});

// Fetch all products
exports.getProducts = async (req, res) => {
  try {
    console.log("Fetching all products...");
    const products = await Product.find().sort({ createdAt: -1 });
    res.json(products); // plain array
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};




exports.getProductById = async (req, res) => {
  try {
    const id = req.params.id.trim(); // remove any trailing whitespace or newline

    // Validate ObjectId before querying
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID format',
      });
    }

    const product = await Product.findById(id);
    console.log(product);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

exports.updateProduct = catchAsyncErrors(async (req, res, next) => {
  const productId = req.params.id;

  let updatedData = {
    name: req.body.name,
    price: req.body.price,
    category: req.body.category,
    rating: req.body.rating,
    reviews: req.body.reviews,
    stock: req.body.stock,
  };

  if (req.file) {
    const result = await cloudinary.uploader.upload(req.file.path);
    updatedData.image = result.secure_url;
  } else if (req.body.image) {
    updatedData.image = req.body.image;
  }

  const updatedProduct = await Product.findByIdAndUpdate(productId, updatedData, {
    new: true,
    runValidators: true,
  });

  if (!updatedProduct) {
    return next(new ErrorHandler("Product not found", 404));
  }

  res.status(200).json({
    success: true,
    message: "Product updated successfully",
    product: updatedProduct,
  });
});

exports.deleteProduct = catchAsyncErrors(async (req, res, next) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    return res.status(404).json({ success: false, message: "Product not found" });
  }
  await product.deleteOne();

  res.status(200).json({
    success: true,
    message: "Product deleted successfully",
  });
});

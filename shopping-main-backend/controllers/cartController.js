const Cart = require('../model/cartModel');

exports.addToCart = async (req, res) => {
  const { userId, productId, quantity } = req.body;

  try {
    // Check if product already in cart for this user
    const existingCartItem = await Cart.findOne({ userId, productId });

    if (existingCartItem) {
      return res.status(400).json({
        success: false,
        message: "This product has already been added to your cart. Please checkout.",
      });
    }

    const cart = new Cart({
      userId,
      productId,
      quantity: quantity || 1,
    });
    await cart.save();

    res.status(200).json({ success: true, cart });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get all cart items for a user
exports.getCartItems = async (req, res) => {
  const { userId } = req.query;

  try {
    const cartItems = await Cart.find({ userId }).populate('productId');

    res.status(200).json({ success: true, cartItems });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateCartItem = async (req, res) => {
  const { userId, productId, quantity } = req.body;

  try {
    const cartItem = await Cart.findOne({ userId, productId });

    if (!cartItem) {
      return res.status(404).json({ success: false, message: "Cart item not found." });
    }

    cartItem.quantity = quantity;
    cartItem.updatedAt = Date.now();
    await cartItem.save();

    res.status(200).json({ success: true, cartItem });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Remove a cart item
exports.removeCartItem = async (req, res) => {
  const { id } = req.params;

  try {
    const deleted = await Cart.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({ success: false, message: "Cart item not found." });
    }

    res.status(200).json({ success: true, message: "Cart item removed successfully." });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get cart item count for a user
exports.getCartCount = async (req, res) => {
  const { userId } = req.query;
  console.log("cartcount", userId);
  try {
    // Find all cart documents for this user
    const cartItems = await Cart.find({ userId });

    // Sum up the quantities
    const totalQuantity = cartItems.reduce((sum, item) => sum + item.quantity, 0);

    res.status(200).json({ success: true, cartCount: totalQuantity });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.removeAllCartItems = async (req, res) => {
  const { userId } = req.body;

  try {
    const result = await Cart.deleteMany({ userId });

    if (result.deletedCount === 0) {
      return res.status(404).json({
        success: false,
        message: "No cart items found to delete for this user.",
      });
    }

    res.status(200).json({
      success: true,
      message: "All cart items removed successfully.",
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};




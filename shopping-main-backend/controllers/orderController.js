const Order = require('../model/Order'); 
const Cart = require('../model/cartModel');

// Create a new order
exports.createOrder = async (req, res) => {
    const { userId, products, totalAmount } = req.body;

    try {
        // Basic validation
        if (!userId || !products || products.length === 0 || !totalAmount) {
            return res.status(400).json({
                success: false,
                message: "Missing required fields: userId, products, or totalAmount."
            });
        }

        const order = new Order({
            userId,
            products,     
            totalAmount,
            status: "Pending",
        });

        await order.save();
        const productIds = products.map(p => p.productId);
        await Cart.deleteMany({
            userId,
            productId: { $in: productIds },
        });

        res.status(201).json({ success: true, message: "Order created successfully", order });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.getAllOrders = async (req, res) => {
    try {
        const orders = await Order.find()
            .populate("products.productId")
            .populate("userId");                
        res.status(200).json({ success: true, orders });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};


// Get all orders for a user
exports.getOrders = async (req, res) => {
    const { userId } = req.query;

    try {
        const orders = await Order.find({ userId }).populate("products.productId");
        res.status(200).json({ success: true, orders });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.updateOrderStatus = async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ["Pending", "Shipped", "Delivered", "Cancelled"];

    if (!status || !validStatuses.includes(status)) {
        return res.status(400).json({
            success: false,
            message: `Invalid status. Valid statuses are: ${validStatuses.join(", ")}`,
        });
    }

    try {
        const order = await Order.findById(id);

        if (!order) {
            return res.status(404).json({ success: false, message: "Order not found" });
        }

        order.status = status;
        await order.save();
      

        res.status(200).json({ success: true, message: "Order status updated", order });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};



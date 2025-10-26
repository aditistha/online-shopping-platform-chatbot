const Product = require("../model/Product");
const Order = require("../model/Order");
const User = require("../model/userModel");

exports.getAdminDashboardStats = async (req, res) => {
    try {
        const productCount = await Product.countDocuments();
        const pendingOrdersCount = await Order.countDocuments({ status: "Pending" });
        const userCount = await User.countDocuments();

        res.status(200).json({
            success: true,
            stats: {
                productCount,
                pendingOrdersCount,
                userCount,
            },
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch dashboard stats",
            error: error.message,
        });
    }
};

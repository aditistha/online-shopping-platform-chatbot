const Order = require("../model/Order");
const Cart = require("../model/cartModel");
const ChatMessage = require("../model/ChatMessage");
const Product = require("../model/Product");

exports.getUserContextString = async (userId) => {
    const orders = await Order.find({ userId }).populate("products.productId");
    const cartItems = await Cart.find({ userId }).populate("productId");
    const products = await Product.find();

    const contextLines = [];

    if (cartItems.length > 0) {
        contextLines.push("User's cart contains:");
        cartItems.forEach((item) =>
            contextLines.push(`- ${item.productId.name} (Qty: ${item.quantity})`)
        );
    }

    if (orders.length > 0) {
        contextLines.push("User's previous orders:");
        orders.forEach((order) =>
            order.products.forEach((p) =>
                contextLines.push(`- ${p.productId.name} (Qty: ${p.quantity})`)
            )
        );
    }

    if (products.length > 0) {
        contextLines.push("Products in our store:");
        products.forEach((p) =>
                contextLines.push(`- ${p.name} (Qty: ${p.quantity}) (Category: ${p.category}) (Price: ${p.price}) (Image: ${p.image})`)
        );
    }


    return contextLines.join("\n");
};

exports.buildChatMessages = async ({ userId, question, systemPrompt, isSmallTalk = false }) => {
    if (isSmallTalk) {
        // For small talk, skip previous messages to keep responses simple
        return [
            {
                role: "system",
                content: systemPrompt,
            },
            {
                role: "user",
                content: question,
            },
        ];
    }

    const previousMessages = await ChatMessage.find({ userId })
        .sort({ timestamp: -1 })
        .limit(5)
        .lean();

    return [
        {
            role: "system",
            content: systemPrompt,
        },
        ...previousMessages.reverse().map((m) => ({
            role: m.role === "bot" ? "assistant" : m.role,
            content: m.content.length > 1000 ? m.content.slice(0, 1000) + "..." : m.content,
        })),
        {
            role: "user",
            content: question,
        },
    ];
};

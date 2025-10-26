const Cart = require("../model/cartModel");
const Category = require("../model/Navbar");
// Function to add an item to the cart


exports.getCategoryByIdHelper = async (id) => {
    try {
        console.log("Fetching category for ID:", id);
        
        const category = await Category.findById(id);

        if (!category) {
            console.log("Category not found");
            return null;
        }

        console.log("Fetched Category:", category);
        return category;
    } catch (error) {
        console.error("Error fetching category:", error);
        return null;
    }
};


exports.addToCart = async (req, res) => {
    try {
        const { id } = req.params;  // Category ID
        const { userId, itemId } = req.body;  
        console.log("User ID:", userId);
        console.log("Item ID:", itemId);
        // Check if required fields exist
        if (!userId || !itemId || !id) {
            return res.status(400).json({ message: "User ID, Category ID, and Item ID are required" });
        }
        // Validate Object IDs
        if (!mongoose.Types.ObjectId.isValid(id) || !mongoose.Types.ObjectId.isValid(itemId)) {
            return res.status(400).json({ message: "Invalid Category ID or Item ID" });
        }
        // Convert itemId to ObjectId
        const objectIdItem = new mongoose.Types.ObjectId(itemId);

        // Fetch category and its items
        const category = await getCategoryByIdHelper(id);
        console.log("Fetched Category:", category);

        if (!category) {
            return res.status(404).json({ message: "Category not found" });
        }

        console.log("Category Data:", category);
        console.log("Category Items:", category.items);

        // Find the item in the category's items array
        const item = category.items.find(i => i._id.equals(objectIdItem));
        console.log("Item found:", item);

        if (!item) {
            return res.status(404).json({ message: "Item not found in this category" });
        }

        // Find or create the user's cart
        let cart = await Cart.findOne({ userId });

        if (!cart) {
            cart = new Cart({ userId, items: [] });
        }

        // Check if the item is already in the cart
        const existingItem = cart.items.find(i => i.itemId.equals(objectIdItem));

        if (existingItem) {
            existingItem.quantity += 1;  // Increase quantity
        } else {
            cart.items.push({
                itemId: item._id,
                title: item.title,
                description: item.description,
                image: item.image,
                price: item.price,
                quantity: 1
            });
        }

        await cart.save();

        res.status(200).json({
            message: "Item added to cart",
            cart
        });

    } catch (error) {
        console.error("Error in addToCart:", error);
        res.status(500).json({ message: "Server Error", error: error.message });
    }
};

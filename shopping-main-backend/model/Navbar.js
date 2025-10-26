const mongoose = require("mongoose");
const categorySchema = new mongoose.Schema({
    name: { type: String, required: true },
    slug: { type: String, unique: true, lowercase: true },
    items: [
        {
            title: String,
            description: String,
            image: String,
            price: Number,
            rating: { type: Number, min: 0, max: 5, default: 0 }, 
            isLoved: { type: Boolean, default: false },
        },
    ],
});

const Category = mongoose.model("Category", categorySchema);
module.exports = Category;

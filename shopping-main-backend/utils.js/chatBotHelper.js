// intentService.js

const SMALL_TALK_KEYWORDS = [
    "hi", "hello", "hey", "yo", "how are you", "good morning", "good evening",
    "what's up", "sup", "howdy", "hola", "namaste", "how's it going",
    "how are you doing", "hi there", "hello there","hey assist", "hey there","hey chat","assistant"
];

const SHOPPING_KEYWORDS = [
    "buy", "purchase", "order", "cart", "add to cart", "remove from cart",
    "recommend", "suggest", "product", "item", "checkout", "price", "cheap", "expensive",
    "clothes", "tshirt", "shirt", "jeans", "jacket", "winter wear", "hoodie", "shoes", "sneakers", "boots",
    "hat", "cap", "belt", "watch", "bag", "accessory", "fashion", "style", "look good",
    "gift", "gifting", "return", "refund", "exchange", "tracking", "track order"
];

const normalize = (text) =>
    text.toLowerCase().replace(/[^\w\s]/gi, '').trim();

function isSmallTalk(input) {
    const message = normalize(input);
    return SMALL_TALK_KEYWORDS.some((phrase) => message.includes(phrase));
}

function isShoppingRelated(input) {
    const message = normalize(input);
    return SHOPPING_KEYWORDS.some((phrase) => message.includes(phrase));
}

module.exports = {
    SMALL_TALK_KEYWORDS,
    SHOPPING_KEYWORDS,
    isSmallTalk,
    isShoppingRelated,
};

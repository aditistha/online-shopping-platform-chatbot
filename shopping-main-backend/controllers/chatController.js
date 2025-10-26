//const { getGptResponse } = require("../service/openaiService");
const ChatMessage = require("../model/ChatMessage");
const {post} = require("axios");
const {isSmallTalk} = require("../utils.js/chatBotHelper");
const {isShoppingRelated} = require("../utils.js/chatBotHelper");
const {buildChatMessages, getUserContextString} = require("../service/chatContextService");

function sanitizeInput(input) {
    return input.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
}

exports.askChatbot = async (req, res) => {
    const { userId, question } = req.body;
    const rawQuestion = sanitizeInput(question);
    if (!rawQuestion || rawQuestion.trim() === "") {
        return res.status(400).json({ error: "Question is required." });
    }
    if (!userId) {
        return res.json({
            answer:
                "Hey there! Please log in to enjoy a more personalized experience based on your cart, orders, and preferences.",
        });
    }
    try {
        await ChatMessage.create({ userId, role: "user", content: question });
        const isCustomerSupportRequest = /customer support|customer service|human agent|help desk|talk to (a )?human/i.test(rawQuestion);
        if (isCustomerSupportRequest) {
            const supportMsg =
                "Your chat history will be sent to our customer support team. 📞 Please contact: +1-800-123-4567";

            await ChatMessage.create({ userId, role: "bot", content: supportMsg });
            return res.json({ answer: supportMsg, callSupport: true });
        }
        const supportTriggerPhrases = [
            "order not delivered",
            "late delivery",
            "wrong product",
            "exchange",
            "return product",
            "received wrong",
            "product not arrived",
            "order delay",
            "product issue",
            "order problem",
        ];

        const lowerQuestion = rawQuestion.toLowerCase();
        const needsSupport = supportTriggerPhrases.some((phrase) => lowerQuestion.includes(phrase));
        const isSmall = isSmallTalk(question);
        const isShopping = isShoppingRelated(question);
        const context = isShopping ? await getUserContextString(userId) : "";
        const systemPrompt = isShopping
            ? `You are a shopping assistant for an e-commerce platform. Only answer questions related to products, orders, fashion, style, pricing, recommendations, or help with shopping. If a question is outside this scope, politely redirect the user to ask shopping-related questions only. This is user's previous history:\n\n${context}. Respond normally like a helper.`
            : "";
        const messages = await buildChatMessages({
            userId,
            question: rawQuestion,
            systemPrompt,
            isSmallTalk: isSmall,
        });
        const groqResponse = await post(
            "https://api.groq.com/openai/v1/chat/completions",
            {
                model: "deepseek-r1-distill-llama-70b",
                messages,
            },
            {
                headers: {
                    Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
                    "Content-Type": "application/json",
                },
            }
        );
        let botMessage = sanitizeInput(groqResponse.data.choices[0].message.content);
        if (needsSupport) {
            const supportNote =
                "\n\nWe will send your chat log to our customer support team for further assistance. 📞 Please contact: +1-800-123-4567";
            botMessage += supportNote;
        }
        await ChatMessage.create({ userId, role: "bot", content: botMessage });
        res.json({ answer: botMessage, callSupport: needsSupport });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Something went wrong." });
    }
};


exports.getChatHistory = async(req, res) => {
    const { userId } = req.query;
    if (!userId) return res.status(400).json({ error: 'Missing userId' });

    const messages = await ChatMessage.find({ userId }).sort({ timestamp: 1 });
    res.json(messages);
}

exports.getAdminChatHistory = async (req, res) => {
    try {
        const { page = 1, limit = 20 } = req.query;

        const chats = await ChatMessage.aggregate([
            { $sort: { timestamp: -1 } },
            {
                $group: {
                    _id: "$userId",
                    lastMessage: { $first: "$content" },
                    lastTimestamp: { $first: "$timestamp" }
                }
            },
            { $sort: { lastTimestamp: -1 } },
            { $skip: (page - 1) * limit },
            { $limit: parseInt(limit) },

            // Join user details from User collection
            {
                $lookup: {
                    from: "users",             // MongoDB collection name (usually lowercase plural)
                    localField: "_id",         // _id from group = userId
                    foreignField: "_id",       // User _id field
                    as: "userInfo"
                }
            },
            {
                $unwind: {
                    path: "$userInfo",
                    preserveNullAndEmptyArrays: true
                }
            },

            // Optional: project only the fields you want to return
            {
                $project: {
                    _id: 1,
                    lastMessage: 1,
                    lastTimestamp: 1,
                    user: {
                        _id: "$userInfo._id",
                        name: "$userInfo.name",
                        email: "$userInfo.email"
                    }
                }
            }
        ]);

        res.json(chats);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to fetch chat history" });
    }
};
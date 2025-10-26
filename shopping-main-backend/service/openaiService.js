/*
const { OpenAI } = require("openai");

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY, // use .env file
});``

const getGptResponse = async (question) => {
    const chatCompletion = await openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [
            {
                role: "system",
                content:
                    "You are a helpful fashion e-commerce assistant. Suggest products and provide helpful responses based on the user's query.",
            },
            {
                role: "user",
                content: question,
            },
        ],
    });

    return chatCompletion.choices[0]?.message?.content || "Sorry, I couldn't help with that.";
};

module.exports = { getGptResponse };
*/

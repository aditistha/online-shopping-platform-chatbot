const express = require("express");
const router = express.Router();
const { askChatbot, getChatHistory, getAdminChatHistory} = require("../controllers/chatController");

router.post("/chat/ask", askChatbot);
router.get("/chat/history", getChatHistory);
router.get("/admin/chat/history", getAdminChatHistory);


module.exports = router;

const express = require("express");
const messageRouter = express.Router();
const messageController = require("../controllers/messageController");
const { ensureAuthenticated } = require("../middlewares/auth");

messageRouter.get("/new", ensureAuthenticated, messageController.getNewMessage);
messageRouter.post("/", ensureAuthenticated, messageController.addMessageRules, messageController.newMessage);

messageRouter.post("/:id/like", ensureAuthenticated, messageController.toggleLike);


module.exports = messageRouter;
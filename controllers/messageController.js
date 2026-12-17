const db = require("../models/queries");
const { body, validationResult } = require("express-validator");
const { ensureAuthenticated } = require("../middlewares/auth");


const addMessageRules = [
  body("title").trim().notEmpty().withMessage("Title is required.")
    .isLength({ max: 100 }).withMessage("Title can have at most 100 characters."),
  body("content").trim().notEmpty().withMessage("Message is required.")
    .isLength({ max: 1000 }).withMessage("Message can have at most 1000 characters."),
];

async function getNewMessage(req, res) {
    return res.render("newmessage", { errors: [], values: {} });
}


async function newMessage(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).render("newmessage", {
      errors: errors.array(),
      values: req.body,
    });
  }

  const { title, content } = req.body;
  const user_id = req.user.id;

  try {
    await db.postMessage(user_id, { title, date_posted: new Date(), content});
  } catch (err) {
    throw err;
  }

  res.redirect("/");
}

async function toggleLike(req, res) {
  if (req.user.membership !== "member") {
    return res.status(403).send("Only members can like messages");
  }

  const messageId = Number(req.params.id);
  if (!Number.isInteger(messageId) || messageId < 1) {
    return res.status(404).send("Message not found");
  }

  const userId = req.user.id;

  try {
    if (await db.hasUserLiked(userId, messageId)) {
      await db.unlikeMessage(userId, messageId);
    } else {
      await db.likeMessage(userId, messageId);
    }
  } catch (err) {
    if (err.code === "23503") { 
      return res.status(404).send("Message not found");
    }
    throw err;
  }

  res.redirect(req.get("Referer") || "/");
}


module.exports = {
  addMessageRules,
  ensureAuthenticated,

  getNewMessage,
  newMessage,

  toggleLike
};
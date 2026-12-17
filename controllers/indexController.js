const db = require("../models/queries");

async function getMessages(req, res) {
  const order = req.query.order || "newest";
  const messages = await db.getAllMessages(order, req.user?.id);

  res.render("home", { messages, order });
}

module.exports = {
  getMessages,
};
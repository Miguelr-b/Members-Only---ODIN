const db = require("../models/queries");

async function getMessages(req, res) {
    const messages = await db.getAllMessages("ASC");
    console.log("user", req.user);
    res.render("home", { messages: messages,  user: req.user });
}


module.exports = {
    getMessages,
};
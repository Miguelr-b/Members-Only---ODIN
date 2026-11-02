const db = require("../models/queries");
const { body, validationResult } = require("express-validator");
const passport = require("passport");
const bcrypt = require("bcryptjs");

const addMessageRules = [
  body("title").trim().notEmpty().withMessage("Title is required"),
  body("content").trim().notEmpty().withMessage("Content is required"),
];

async function getNewMessage(req, res) {
    return res.render("newmessage", { errors: [], values: {} });
}

// check if is working the user_id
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

function getLogin(req, res) {
  const messages = req.session.messages || [];
  req.session.messages = [];
  res.render("login", { messages });
}

const login = passport.authenticate("local", {
  successRedirect: "/",
  failureRedirect: "/user/login",
  failureMessage: true,
});

async function logout(req, res, next) {
    req.logout(err => {
        if (err) return next(err);
        res.redirect("/");
    })
}



module.exports = {
};
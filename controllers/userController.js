const db = require("../models/queries");
const { body, validationResult } = require("express-validator");
const passport = require("passport");
const bcrypt = require("bcryptjs");

const registerRules = [
  body("username").trim().notEmpty().withMessage("Username is required."),
  body("name").trim().notEmpty().withMessage("Name is required."),
  body("email").trim().isEmail().withMessage("Email invalid."),
  body("password")
    .isLength({ min: 8 })
    .withMessage("Password with at least 8 characters.")
    .isStrongPassword({
      minLowercase: 1,
      minUppercase: 1,
      minNumbers: 1,
      minSymbols: 1 
    })
    .withMessage("Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character.")
];

async function getRegister(req, res) {
    return res.render("register", { errors: [], values: {} });
}

async function register(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).render("register", {
      errors: errors.array(),
      values: req.body,
    });
  }

  const { username, name, email, password } = req.body;
  const hashed = await bcrypt.hash(password, 10);

  try {
    await db.postSignUp({ username, name, email, password: hashed, membership: "common" });
  } catch (err) {
    if (err.code === "23505") {
      return res.status(400).render("register", {
        errors: [{ msg: "Username ou email já cadastrado." }],
        values: { username, name, email },
      });
    }
    throw err;
  }

  res.redirect("/user/login");
}

function getLogin(req, res) {
  if (req.isAuthenticated()) return res.redirect("/");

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
async function joinMembership(req, res) {
  if (req.body.secret !== process.env.MEMBERSHIP_SECRET) {
    return res.status(400).json({ error: "Wrong key. Try again." });
  }
  await db.giveMemberShip(req.user.id);
  res.json({ ok: true });
}



module.exports = {
    getRegister,
    register,

    getLogin,
    login,

    logout,

    registerRules,
    joinMembership
};
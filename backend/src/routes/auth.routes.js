const express = require("express");
const authController = require("../controllers/auth.controller");
const authMiddleware = require("../middleware/auth.middleware");
const {
  registerValidator,
  loginValidator,
  refreshTokenValidator,
} = require("../validators/auth.validator");

const router = express.Router();

router.post("/register", registerValidator, authController.register);
router.post("/login", loginValidator, authController.login);
router.post("/refresh", refreshTokenValidator, authController.refresh);
router.post(
  "/logout",
  authMiddleware,
  refreshTokenValidator,
  authController.logout,
);
router.get("/me", authMiddleware, authController.me);

module.exports = router;

const express = require("express");
const userController = require("../controllers/user.controller");
const authMiddleware = require("../middleware/auth.middleware");
const allowRoles = require("../middleware/role.middleware");
const { ROLES } = require("../utils/roles");
const {
  userIdParamValidator,
  listUsersValidator,
  createUserValidator,
  updateUserValidator,
} = require("../validators/user.validator");

const router = express.Router();

router.use(authMiddleware, allowRoles(ROLES.ADMIN));

router.get("/", listUsersValidator, userController.getAllUsers);
router.get("/:id", userIdParamValidator, userController.getUser);
router.post("/", createUserValidator, userController.createUser);
router.put("/:id", updateUserValidator, userController.updateUser);
router.delete("/:id", userIdParamValidator, userController.deleteUser);

module.exports = router;

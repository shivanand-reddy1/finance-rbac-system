const express = require("express");
const authMiddleware = require("../middleware/auth.middleware");
const allowRoles = require("../middleware/role.middleware");
const { ROLES } = require("../utils/roles");
const dashboardController = require("../controllers/dashboard.controller");

const router = express.Router();

router.use(authMiddleware);

router.get(
  "/summary",
  allowRoles(ROLES.VIEWER, ROLES.ANALYST, ROLES.ADMIN),
  dashboardController.getSummary,
);
router.get(
  "/category-summary",
  allowRoles(ROLES.ANALYST, ROLES.ADMIN),
  dashboardController.getCategorySummary,
);
router.get(
  "/recent",
  allowRoles(ROLES.ANALYST, ROLES.ADMIN),
  dashboardController.getRecent,
);
router.get(
  "/trends",
  allowRoles(ROLES.ANALYST, ROLES.ADMIN),
  dashboardController.getTrends,
);

module.exports = router;

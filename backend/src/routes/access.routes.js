const express = require("express");
const authMiddleware = require("../middleware/auth.middleware");
const allowRoles = require("../middleware/role.middleware");
const { ROLES } = require("../utils/roles");
const { PERMISSIONS, hasPermission } = require("../utils/permissions");

const router = express.Router();

router.get(
  "/dashboard",
  authMiddleware,
  allowRoles(ROLES.VIEWER, ROLES.ANALYST, ROLES.ADMIN),
  (req, res) => {
    const fullInsights = hasPermission(req.user.role, PERMISSIONS.READ_RECORDS);

    return res.status(200).json({
      success: true,
      data: {
        scope: fullInsights ? "full" : "limited",
        user: req.user,
      },
      message: "Dashboard access granted",
    });
  },
);

router.get(
  "/records",
  authMiddleware,
  allowRoles(ROLES.ANALYST, ROLES.ADMIN),
  (req, res) => {
    return res.status(200).json({
      success: true,
      data: {
        action: "read records",
        user: req.user,
      },
      message: "Records read access granted",
    });
  },
);

router.post("/records", authMiddleware, allowRoles(ROLES.ADMIN), (req, res) => {
  return res.status(200).json({
    success: true,
    data: {
      action: "create record",
      user: req.user,
    },
    message: "Record create access granted",
  });
});

router.put(
  "/records/:id",
  authMiddleware,
  allowRoles(ROLES.ADMIN),
  (req, res) => {
    return res.status(200).json({
      success: true,
      data: {
        action: "update record",
        recordId: req.params.id,
        user: req.user,
      },
      message: "Record update access granted",
    });
  },
);

router.delete(
  "/records/:id",
  authMiddleware,
  allowRoles(ROLES.ADMIN),
  (req, res) => {
    return res.status(200).json({
      success: true,
      data: {
        action: "delete record",
        recordId: req.params.id,
        user: req.user,
      },
      message: "Record delete access granted",
    });
  },
);

router.get("/users", authMiddleware, allowRoles(ROLES.ADMIN), (req, res) => {
  return res.status(200).json({
    success: true,
    data: {
      action: "manage users",
      user: req.user,
    },
    message: "User management access granted",
  });
});

module.exports = router;

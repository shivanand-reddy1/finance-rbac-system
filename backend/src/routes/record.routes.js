const express = require("express");
const authMiddleware = require("../middleware/auth.middleware");
const allowRoles = require("../middleware/role.middleware");
const { ROLES } = require("../utils/roles");
const recordController = require("../controllers/record.controller");
const {
  createRecordValidator,
  listRecordsValidator,
  updateRecordValidator,
  recordIdValidator,
} = require("../validators/record.validator");

const router = express.Router();

router.use(authMiddleware);

router.post(
  "/",
  allowRoles(ROLES.ADMIN),
  createRecordValidator,
  recordController.createRecord,
);
router.get(
  "/",
  allowRoles(ROLES.ANALYST, ROLES.ADMIN),
  listRecordsValidator,
  recordController.getRecords,
);
router.put(
  "/:id",
  allowRoles(ROLES.ADMIN),
  updateRecordValidator,
  recordController.updateRecord,
);
router.delete(
  "/:id",
  allowRoles(ROLES.ADMIN),
  recordIdValidator,
  recordController.deleteRecord,
);

module.exports = router;

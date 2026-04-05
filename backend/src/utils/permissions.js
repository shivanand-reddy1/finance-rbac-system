const { ROLES } = require("./roles");

const PERMISSIONS = Object.freeze({
  READ_DASHBOARD: "read:dashboard",
  READ_RECORDS: "read:records",
  WRITE_RECORDS: "write:records",
  DELETE_RECORDS: "delete:records",
  MANAGE_USERS: "manage:users",
});

const ROLE_PERMISSIONS = Object.freeze({
  [ROLES.VIEWER]: [PERMISSIONS.READ_DASHBOARD],
  [ROLES.ANALYST]: [PERMISSIONS.READ_DASHBOARD, PERMISSIONS.READ_RECORDS],
  [ROLES.ADMIN]: [
    PERMISSIONS.READ_DASHBOARD,
    PERMISSIONS.READ_RECORDS,
    PERMISSIONS.WRITE_RECORDS,
    PERMISSIONS.DELETE_RECORDS,
    PERMISSIONS.MANAGE_USERS,
  ],
});

const hasPermission = (role, permission) => {
  const allowed = ROLE_PERMISSIONS[role] || [];
  return allowed.includes(permission);
};

module.exports = {
  PERMISSIONS,
  ROLE_PERMISSIONS,
  hasPermission,
};

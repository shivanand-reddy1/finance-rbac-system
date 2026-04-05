const User = require("../models/user.model");
const { ROLES } = require("../utils/roles");
const { USER_STATUS } = require("../utils/status");

const seedAdmin = async () => {
  const name = process.env.SEED_ADMIN_NAME;
  const email = (process.env.SEED_ADMIN_EMAIL || "").toLowerCase().trim();
  const password = process.env.SEED_ADMIN_PASSWORD;

  if (!name || !email || !password) {
    console.log("Admin seed skipped: SEED_ADMIN_* values are incomplete");
    return;
  }

  const existing = await User.findOne({ email });

  if (!existing) {
    await User.create({
      name,
      email,
      password,
      role: ROLES.ADMIN,
      status: USER_STATUS.ACTIVE,
    });

    console.log(`Admin seed created: ${email}`);
    return;
  }

  let changed = false;

  if (existing.role !== ROLES.ADMIN) {
    existing.role = ROLES.ADMIN;
    changed = true;
  }

  if (existing.status !== USER_STATUS.ACTIVE) {
    existing.status = USER_STATUS.ACTIVE;
    changed = true;
  }

  if (changed) {
    await existing.save();
    console.log(`Admin seed updated: ${email}`);
  } else {
    console.log(`Admin seed already valid: ${email}`);
  }
};

module.exports = seedAdmin;

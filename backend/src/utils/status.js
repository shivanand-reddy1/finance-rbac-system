const USER_STATUS = Object.freeze({
  ACTIVE: "active",
  INACTIVE: "inactive",
});

const USER_STATUS_VALUES = Object.freeze(Object.values(USER_STATUS));

module.exports = {
  USER_STATUS,
  USER_STATUS_VALUES,
};

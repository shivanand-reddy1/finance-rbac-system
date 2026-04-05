const userService = require("../services/user.service");

const getAllUsers = async (req, res, next) => {
  try {
    const result = await userService.listUsers(req.query);

    return res.status(200).json({
      success: true,
      data: result,
      message: "Users fetched successfully",
    });
  } catch (error) {
    return next(error);
  }
};

const getUser = async (req, res, next) => {
  try {
    const user = await userService.getUserById(req.params.id);

    return res.status(200).json({
      success: true,
      data: { user },
      message: "User fetched successfully",
    });
  } catch (error) {
    return next(error);
  }
};

const createUser = async (req, res, next) => {
  try {
    const user = await userService.createUser(req.body);

    return res.status(201).json({
      success: true,
      data: { user },
      message: "User created successfully",
    });
  } catch (error) {
    return next(error);
  }
};

const updateUser = async (req, res, next) => {
  try {
    const user = await userService.updateUser(
      req.params.id,
      req.user.id,
      req.body,
    );

    return res.status(200).json({
      success: true,
      data: { user },
      message: "User updated successfully",
    });
  } catch (error) {
    return next(error);
  }
};

const deleteUser = async (req, res, next) => {
  try {
    const user = await userService.deactivateUser(req.params.id, req.user.id);

    return res.status(200).json({
      success: true,
      data: { user },
      message: "User deactivated successfully",
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getAllUsers,
  getUser,
  createUser,
  updateUser,
  deleteUser,
};

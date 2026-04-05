const recordService = require("../services/record.service");

const createRecord = async (req, res, next) => {
  try {
    const record = await recordService.createRecord(req.body, req.user.id);

    return res.status(201).json({
      success: true,
      data: { record },
      message: "Record created successfully",
    });
  } catch (error) {
    return next(error);
  }
};

const getRecords = async (req, res, next) => {
  try {
    const records = await recordService.getRecords(req.query);

    return res.status(200).json({
      success: true,
      data: { records },
      message: "Records fetched successfully",
    });
  } catch (error) {
    return next(error);
  }
};

const updateRecord = async (req, res, next) => {
  try {
    const record = await recordService.updateRecord(req.params.id, req.body);

    return res.status(200).json({
      success: true,
      data: { record },
      message: "Record updated successfully",
    });
  } catch (error) {
    return next(error);
  }
};

const deleteRecord = async (req, res, next) => {
  try {
    const record = await recordService.deleteRecord(req.params.id);

    return res.status(200).json({
      success: true,
      data: { record },
      message: "Record deleted successfully",
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  createRecord,
  getRecords,
  updateRecord,
  deleteRecord,
};

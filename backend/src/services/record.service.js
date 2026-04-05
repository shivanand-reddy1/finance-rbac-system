const Record = require("../models/record.model");
const { invalidateDashboardCache } = require("../utils/cache");

const buildFilters = ({ type, category, startDate, endDate }) => {
  const filters = {};

  if (type) {
    filters.type = type;
  }

  if (category) {
    filters.category = category;
  }

  if (startDate || endDate) {
    filters.date = {};
    if (startDate) {
      filters.date.$gte = new Date(startDate);
    }
    if (endDate) {
      filters.date.$lte = new Date(endDate);
    }
  }

  return filters;
};

const createRecord = async (payload, userId) => {
  const record = await Record.create({
    amount: payload.amount,
    type: payload.type,
    category: payload.category,
    date: payload.date,
    notes: payload.notes || "",
    createdBy: userId,
  });

  invalidateDashboardCache();

  return record;
};

const getRecords = async (query) => {
  const filters = buildFilters(query);

  return Record.find(filters).sort({ date: -1, createdAt: -1 });
};

const updateRecord = async (recordId, payload) => {
  const updatePayload = {};

  if (payload.amount !== undefined) updatePayload.amount = payload.amount;
  if (payload.type !== undefined) updatePayload.type = payload.type;
  if (payload.category !== undefined) updatePayload.category = payload.category;
  if (payload.date !== undefined) updatePayload.date = payload.date;
  if (payload.notes !== undefined) updatePayload.notes = payload.notes;

  const record = await Record.findByIdAndUpdate(recordId, updatePayload, {
    new: true,
    runValidators: true,
  });

  if (!record) {
    const error = new Error("Record not found");
    error.statusCode = 404;
    throw error;
  }

  invalidateDashboardCache();

  return record;
};

const deleteRecord = async (recordId) => {
  const record = await Record.findByIdAndDelete(recordId);

  if (!record) {
    const error = new Error("Record not found");
    error.statusCode = 404;
    throw error;
  }

  invalidateDashboardCache();

  return record;
};

module.exports = {
  createRecord,
  getRecords,
  updateRecord,
  deleteRecord,
};

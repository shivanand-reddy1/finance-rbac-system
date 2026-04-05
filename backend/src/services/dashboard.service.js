const Record = require("../models/record.model");
const {
  DASHBOARD_CACHE_PREFIX,
  makeCacheKey,
  getCache,
  setCache,
} = require("../utils/cache");

const getSummary = async (userId) => {
  const cacheKey = makeCacheKey(
    DASHBOARD_CACHE_PREFIX,
    "summary",
    userId || "global",
  );
  const cached = getCache(cacheKey);
  if (cached) {
    return cached;
  }

  const [summary] = await Record.aggregate([
    {
      $group: {
        _id: null,
        totalIncome: {
          $sum: {
            $cond: [{ $eq: ["$type", "income"] }, "$amount", 0],
          },
        },
        totalExpense: {
          $sum: {
            $cond: [{ $eq: ["$type", "expense"] }, "$amount", 0],
          },
        },
      },
    },
    {
      $project: {
        _id: 0,
        totalIncome: 1,
        totalExpense: 1,
        netBalance: { $subtract: ["$totalIncome", "$totalExpense"] },
      },
    },
  ]);

  const result = summary || {
    totalIncome: 0,
    totalExpense: 0,
    netBalance: 0,
  };

  setCache(cacheKey, result);
  return result;
};

const getCategorySummary = async (userId) => {
  const cacheKey = makeCacheKey(
    DASHBOARD_CACHE_PREFIX,
    "category-summary",
    userId || "global",
  );
  const cached = getCache(cacheKey);
  if (cached) {
    return cached;
  }

  const categorySummary = await Record.aggregate([
    {
      $group: {
        _id: "$category",
        incomeTotal: {
          $sum: {
            $cond: [{ $eq: ["$type", "income"] }, "$amount", 0],
          },
        },
        expenseTotal: {
          $sum: {
            $cond: [{ $eq: ["$type", "expense"] }, "$amount", 0],
          },
        },
      },
    },
    {
      $project: {
        _id: 0,
        category: "$_id",
        incomeTotal: 1,
        expenseTotal: 1,
        net: { $subtract: ["$incomeTotal", "$expenseTotal"] },
      },
    },
    { $sort: { category: 1 } },
  ]);

  setCache(cacheKey, categorySummary);
  return categorySummary;
};

const getRecentRecords = async (userId, limit = 5) => {
  const cacheKey = makeCacheKey(
    DASHBOARD_CACHE_PREFIX,
    "recent",
    userId || "global",
    String(limit),
  );
  const cached = getCache(cacheKey);
  if (cached) {
    return cached;
  }

  const records = await Record.find({})
    .select("amount type category date notes createdBy")
    .sort({ date: -1, createdAt: -1 })
    .limit(limit)
    .lean();

  setCache(cacheKey, records);
  return records;
};

const getMonthlyTrends = async (userId) => {
  const cacheKey = makeCacheKey(
    DASHBOARD_CACHE_PREFIX,
    "trends",
    userId || "global",
  );
  const cached = getCache(cacheKey);
  if (cached) {
    return cached;
  }

  const trends = await Record.aggregate([
    {
      $group: {
        _id: {
          year: { $year: "$date" },
          month: { $month: "$date" },
        },
        totalIncome: {
          $sum: {
            $cond: [{ $eq: ["$type", "income"] }, "$amount", 0],
          },
        },
        totalExpense: {
          $sum: {
            $cond: [{ $eq: ["$type", "expense"] }, "$amount", 0],
          },
        },
      },
    },
    {
      $project: {
        _id: 0,
        year: "$_id.year",
        month: "$_id.month",
        totalIncome: 1,
        totalExpense: 1,
        netBalance: { $subtract: ["$totalIncome", "$totalExpense"] },
      },
    },
    { $sort: { year: 1, month: 1 } },
  ]);

  setCache(cacheKey, trends);
  return trends;
};

module.exports = {
  getSummary,
  getCategorySummary,
  getRecentRecords,
  getMonthlyTrends,
};

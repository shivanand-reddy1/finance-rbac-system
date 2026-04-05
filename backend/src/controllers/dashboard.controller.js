const dashboardService = require("../services/dashboard.service");

const getSummary = async (req, res, next) => {
  try {
    const summary = await dashboardService.getSummary(req.user.id);

    return res.status(200).json({
      success: true,
      data: summary,
      message: "Dashboard summary fetched successfully",
    });
  } catch (error) {
    return next(error);
  }
};

const getCategorySummary = async (req, res, next) => {
  try {
    const categorySummary = await dashboardService.getCategorySummary(
      req.user.id,
    );

    return res.status(200).json({
      success: true,
      data: { categorySummary },
      message: "Category summary fetched successfully",
    });
  } catch (error) {
    return next(error);
  }
};

const getRecent = async (req, res, next) => {
  try {
    const requestedLimit = Number(req.query.limit || 5);
    const limit = Number.isNaN(requestedLimit)
      ? 5
      : Math.max(1, Math.min(requestedLimit, 10));

    const records = await dashboardService.getRecentRecords(req.user.id, limit);

    return res.status(200).json({
      success: true,
      data: { records },
      message: "Recent activity fetched successfully",
    });
  } catch (error) {
    return next(error);
  }
};

const getTrends = async (req, res, next) => {
  try {
    const trends = await dashboardService.getMonthlyTrends(req.user.id);

    return res.status(200).json({
      success: true,
      data: { trends },
      message: "Monthly trends fetched successfully",
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getSummary,
  getCategorySummary,
  getRecent,
  getTrends,
};

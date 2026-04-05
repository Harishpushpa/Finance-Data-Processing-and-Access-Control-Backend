const Record = require("../models/Record");

const getDashboard = async (req, res) => {
  try {
    const totals = await Record.aggregate([
      { $match: { isDeleted: false } },
      {
        $group: {
          _id: "$type",
          total: { $sum: "$amount" },
        },
      },
    ]);

    const totalIncome = totals.find((t) => t._id === "income")?.total || 0;
    const totalExpenses = totals.find((t) => t._id === "expense")?.total || 0;

    const categoryTotals = await Record.aggregate([
      { $match: { isDeleted: false } },
      {
        $group: {
          _id: { category: "$category", type: "$type" },
          total: { $sum: "$amount" },
        },
      },
      { $sort: { total: -1 } },
    ]);

    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyTrends = await Record.aggregate([
      { $match: { isDeleted: false, date: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: {
            year: { $year: "$date" },
            month: { $month: "$date" },
            type: "$type",
          },
          total: { $sum: "$amount" },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
    ]);

    const trendsMap = {};
    monthlyTrends.forEach(({ _id, total }) => {
      const key = `${_id.year}-${String(_id.month).padStart(2, "0")}`;
      if (!trendsMap[key]) trendsMap[key] = { month: key, income: 0, expense: 0 };
      trendsMap[key][_id.type === "income" ? "income" : "expense"] = total;
    });

    const recentRecords = await Record.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .populate("createdBy", "name");

    res.json({
      totalIncome,
      totalExpenses,
      netBalance: totalIncome - totalExpenses,
      categoryTotals: categoryTotals.map(({ _id, total }) => ({
        category: _id.category,
        type: _id.type,
        total,
      })),
      monthlyTrends: Object.values(trendsMap),
      recentRecords,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = { getDashboard };
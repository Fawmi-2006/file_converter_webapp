const User = require('../models/User');
const ConversionLog = require('../models/ConversionLog');

async function showDashboard(req, res, next) {
  try {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const [
      totalUsers,
      conversionsToday,
      conversionsThisMonth,
      recentLogs,
      failureCount,
      totalRecent,
      byType,
      byPlan
    ] = await Promise.all([
      User.countDocuments(),
      ConversionLog.countDocuments({ createdAt: { $gte: startOfToday } }),
      ConversionLog.countDocuments({ createdAt: { $gte: startOfMonth } }),
      ConversionLog.find()
        .sort({ createdAt: -1 })
        .limit(20)
        .populate('userId', 'email plan')
        .lean(),
      ConversionLog.countDocuments({ status: 'failed', createdAt: { $gte: sevenDaysAgo } }),
      ConversionLog.countDocuments({ createdAt: { $gte: sevenDaysAgo } }),
      ConversionLog.aggregate([
        { $match: { createdAt: { $gte: startOfMonth } } },
        { $group: { _id: '$conversionType', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]),
      User.aggregate([
        { $group: { _id: '$plan', count: { $sum: 1 } } },
        { $sort: { _id: 1 } }
      ])
    ]);

    const failureRate = totalRecent > 0 ? ((failureCount / totalRecent) * 100).toFixed(1) : '0.0';

    res.render('admin/dashboard', {
      totalUsers,
      conversionsToday,
      conversionsThisMonth,
      recentLogs,
      failureRate,
      byType,
      byPlan
    });
  } catch (error) {
    next(error);
  }
}

async function showUsers(req, res, next) {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = 25;
    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      User.find().sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      User.countDocuments()
    ]);

    res.render('admin/users', {
      users,
      page,
      totalPages: Math.ceil(total / limit),
      total
    });
  } catch (error) {
    next(error);
  }
}

async function showLogs(req, res, next) {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = 50;
    const skip = (page - 1) * limit;

    const filter = {};
    if (req.query.status && ['success', 'failed'].includes(req.query.status)) {
      filter.status = req.query.status;
    }
    if (req.query.type) {
      filter.conversionType = String(req.query.type).slice(0, 50);
    }

    const [logs, total] = await Promise.all([
      ConversionLog.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('userId', 'email')
        .lean(),
      ConversionLog.countDocuments(filter)
    ]);

    res.render('admin/logs', {
      logs,
      page,
      totalPages: Math.ceil(total / limit),
      total,
      filter: { status: req.query.status || '', type: req.query.type || '' }
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { showDashboard, showUsers, showLogs };

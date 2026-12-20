const {
  MaintenanceRequest,
  REQUEST_CATEGORIES,
  REQUEST_PRIORITIES,
  REQUEST_STATUSES,
} = require('../models/MaintenanceRequest');
const { User } = require('../models/User');

function mapCountBuckets(buckets, keys) {
  const map = Object.fromEntries(keys.map((k) => [k, 0]));
  for (const item of buckets) {
    if (item._id && Object.prototype.hasOwnProperty.call(map, item._id)) {
      map[item._id] = item.count;
    }
  }
  return map;
}

async function computeAggregateStats(matchStage) {
  const [facetResult] = await MaintenanceRequest.aggregate([
    { $match: matchStage },
    {
      $facet: {
        totalCount: [{ $count: 'count' }],
        byStatus: [{ $group: { _id: '$status', count: { $sum: 1 } } }],
        byCategory: [{ $group: { _id: '$category', count: { $sum: 1 } } }],
        byPriority: [{ $group: { _id: '$priority', count: { $sum: 1 } } }],
        unassigned: [
          { $match: { assignedTo: null, status: { $nin: ['Resolved', 'Rejected'] } } },
          { $count: 'count' },
        ],
        urgentOpen: [
          { $match: { priority: 'Urgent', status: { $nin: ['Resolved', 'Rejected'] } } },
          { $count: 'count' },
        ],
      },
    },
  ]);

  const total = facetResult?.totalCount?.[0]?.count || 0;
  const statusCounts = mapCountBuckets(facetResult?.byStatus || [], REQUEST_STATUSES);
  const categoryCounts = mapCountBuckets(facetResult?.byCategory || [], REQUEST_CATEGORIES);
  const priorityCounts = mapCountBuckets(facetResult?.byPriority || [], REQUEST_PRIORITIES);
  const unassignedCount = facetResult?.unassigned?.[0]?.count || 0;
  const urgentOpenCount = facetResult?.urgentOpen?.[0]?.count || 0;

  return {
    total,
    statusCounts,
    categoryCounts,
    priorityCounts,
    unassignedCount,
    urgentOpenCount,
  };
}

async function getUserStats(req, res, next) {
  try {
    const match = { createdBy: req.user._id };
    const [stats, recentRequests] = await Promise.all([
      computeAggregateStats(match),
      MaintenanceRequest.find(match)
        .populate('createdBy', 'name email role department')
        .populate('assignedTo', 'name email role department')
        .sort({ updatedAt: -1 })
        .limit(5),
    ]);

    return res.status(200).json({
      total: stats.total,
      statusCounts: stats.statusCounts,
      categoryCounts: stats.categoryCounts,
      priorityCounts: stats.priorityCounts,
      urgentOpenCount: stats.urgentOpenCount,
      recentRequests,
    });
  } catch (err) {
    return next(err);
  }
}

async function getStaffStats(_req, res, next) {
  try {
    const [stats, recentRequests, staffUsers, workloadBuckets] = await Promise.all([
      computeAggregateStats({}),
      MaintenanceRequest.find({})
        .populate('createdBy', 'name email role department')
        .populate('assignedTo', 'name email role department')
        .sort({ updatedAt: -1 })
        .limit(5),
      User.find({ role: 'staff' }).select('name email role department').sort({ name: 1 }),
      MaintenanceRequest.aggregate([
        { $match: { assignedTo: { $ne: null } } },
        {
          $group: {
            _id: '$assignedTo',
            active: {
              $sum: {
                $cond: [{ $in: ['$status', ['Resolved', 'Rejected']] }, 0, 1],
              },
            },
            resolved: {
              $sum: {
                $cond: [{ $eq: ['$status', 'Resolved'] }, 1, 0],
              },
            },
          },
        },
      ]),
    ]);

    const workloadMap = new Map(
      workloadBuckets.map((w) => [String(w._id), { active: w.active, resolved: w.resolved }])
    );

    const staffWorkloads = staffUsers.map((member) => {
      const counts = workloadMap.get(String(member._id)) || { active: 0, resolved: 0 };
      return {
        id: member._id,
        name: member.name,
        email: member.email,
        department: member.department || 'Maintenance Staff',
        active: counts.active,
        resolved: counts.resolved,
      };
    });

    return res.status(200).json({
      ...stats,
      staffWorkloads,
      recentRequests,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { getUserStats, getStaffStats };

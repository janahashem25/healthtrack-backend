const { ActivityService } = require('../services/activityService');
const { asyncHandler } = require('../utils/errorHandler');

const getActivities = asyncHandler(async (req, res, next) => {
  const activities = await ActivityService.getActivities(req.user.id);

  res.status(200).json({
    status: 'success',
    results: activities.length,
    data: {
      activities
    }
  });
});

const createActivity = asyncHandler(async (req, res, next) => {
  const { title, description } = req.body;
  const activity = await ActivityService.createActivity(
    { title, description },
    req.user.id
  );

  res.status(201).json({
    status: 'success',
    message: 'Activity created successfully',
    data: {
      activity
    }
  });
});

const deleteActivity = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const result = await ActivityService.deleteActivity(id, req.user.id);

  res.status(200).json({
    status: 'success',
    message: result.message
  });
});

const getStatistics = asyncHandler(async (req, res, next) => {
  const statistics = await ActivityService.getStatistics(req.user.id);

  res.status(200).json({
    status: 'success',
    data: {
      statistics
    }
  });
});

module.exports = {
  getActivities,
  createActivity,
  deleteActivity,
  getStatistics
};
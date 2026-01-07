const Activity = require('../models/Activity');
const { AppError } = require('../utils/errorHandler');

class ActivityService {
  static async getActivities(userId) {
    const activities = await Activity.findByUserId(userId);
    return activities;
  }

  static async createActivity(activityData, userId) {
    const { title, description } = activityData;

    if (!title) {
      throw new AppError('Please provide a title for the activity', 400);
    }

    const activityId = await Activity.create({
      userId,
      title,
      description: description || ''
    });

    const activity = await Activity.findById(activityId, userId);
    return activity;
  }

  static async deleteActivity(activityId, userId) {
    if (!activityId) {
      throw new AppError('Please provide an activity ID', 400);
    }

    const activity = await Activity.findById(activityId, userId);
    if (!activity) {
      throw new AppError('Activity not found or you do not have permission to delete it', 404);
    }

    const deleted = await Activity.delete(activityId, userId);
    if (!deleted) {
      throw new AppError('Failed to delete activity', 500);
    }

    return { message: 'Activity deleted successfully' };
  }

  static async getStatistics(userId) {
    const statistics = await Activity.getStatistics(userId);
    return statistics;
  }
}

const getCurrentUser = () => {
  throw new Error('Use authService.getCurrentUser instead');
};

const getActivities = async (userId) => {
  return await ActivityService.getActivities(userId);
};

const createActivity = async (activity, userId) => {
  return await ActivityService.createActivity(activity, userId);
};

const deleteActivity = async (id, userId) => {
  return await ActivityService.deleteActivity(id, userId);
};

const getStatistics = async (userId) => {
  return await ActivityService.getStatistics(userId);
};

module.exports = {
  ActivityService,
  getCurrentUser,
  getActivities,
  createActivity,
  deleteActivity,
  getStatistics
};
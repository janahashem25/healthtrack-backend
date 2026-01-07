const { pool } = require('../config/database');

class Activity {
  static async create(activityData) {
    const { userId, title, description } = activityData;
    
    const [result] = await pool.query(
      'INSERT INTO activities (user_id, title, description) VALUES (?, ?, ?)',
      [userId, title, description]
    );
    
    return result.insertId;
  }

  static async findByUserId(userId) {
    const [activities] = await pool.query(
      'SELECT id, user_id, title, description, created_at, updated_at FROM activities WHERE user_id = ? ORDER BY created_at DESC',
      [userId]
    );
    return activities;
  }

  static async findById(id, userId) {
    const [activities] = await pool.query(
      'SELECT id, user_id, title, description, created_at, updated_at FROM activities WHERE id = ? AND user_id = ?',
      [id, userId]
    );
    return activities[0] || null;
  }

  static async delete(id, userId) {
    const [result] = await pool.query(
      'DELETE FROM activities WHERE id = ? AND user_id = ?',
      [id, userId]
    );
    return result.affectedRows > 0;
  }

  static async getStatistics(userId) {
    const [totalResult] = await pool.query(
      'SELECT COUNT(*) as total FROM activities WHERE user_id = ?',
      [userId]
    );

    const [todayResult] = await pool.query(
      'SELECT COUNT(*) as today FROM activities WHERE user_id = ? AND DATE(created_at) = CURDATE()',
      [userId]
    );

    const [weekResult] = await pool.query(
      'SELECT COUNT(*) as this_week FROM activities WHERE user_id = ? AND YEARWEEK(created_at) = YEARWEEK(NOW())',
      [userId]
    );

    const [monthResult] = await pool.query(
      'SELECT COUNT(*) as this_month FROM activities WHERE user_id = ? AND MONTH(created_at) = MONTH(NOW()) AND YEAR(created_at) = YEAR(NOW())',
      [userId]
    );

    const [recentActivity] = await pool.query(
      'SELECT created_at FROM activities WHERE user_id = ? ORDER BY created_at DESC LIMIT 1',
      [userId]
    );

    return {
      total_activities: totalResult[0].total,
      activities_today: todayResult[0].today,
      activities_this_week: weekResult[0].this_week,
      activities_this_month: monthResult[0].this_month,
      last_activity_date: recentActivity[0]?.created_at || null
    };
  }
}

module.exports = Activity;
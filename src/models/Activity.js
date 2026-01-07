const { pool } = require('../config/database');

class Activity {
  static async create({ userId, title, description }) {
    try {
      const query = `
        INSERT INTO activities (user_id, title, description)
        VALUES ($1, $2, $3)
        RETURNING id
      `;
      
      const result = await pool.query(query, [userId, title, description || '']);
      return result.rows[0].id;
    } catch (error) {
      console.error('Error creating activity:', error);
      throw error;
    }
  }

  static async findByUserId(userId) {
    try {
      const query = `
        SELECT * FROM activities 
        WHERE user_id = $1 
        ORDER BY created_at DESC
      `;
      
      const result = await pool.query(query, [userId]);
      return result.rows;
    } catch (error) {
      console.error('Error finding activities:', error);
      throw error;
    }
  }

  static async findById(id, userId) {
    try {
      const query = 'SELECT * FROM activities WHERE id = $1 AND user_id = $2';
      const result = await pool.query(query, [id, userId]);
      return result.rows[0];
    } catch (error) {
      console.error('Error finding activity by id:', error);
      throw error;
    }
  }

  static async delete(id, userId) {
    try {
      const query = 'DELETE FROM activities WHERE id = $1 AND user_id = $2 RETURNING id';
      const result = await pool.query(query, [id, userId]);
      return result.rowCount > 0;
    } catch (error) {
      console.error('Error deleting activity:', error);
      throw error;
    }
  }

  static async getStatistics(userId) {
    try {
      const query = `
        SELECT 
          COUNT(*)::integer as total_activities,
          COUNT(CASE WHEN DATE(created_at) = CURRENT_DATE THEN 1 END)::integer as activities_today,
          COUNT(CASE WHEN created_at >= CURRENT_DATE - INTERVAL '7 days' THEN 1 END)::integer as activities_this_week,
          COUNT(CASE WHEN created_at >= CURRENT_DATE - INTERVAL '30 days' THEN 1 END)::integer as activities_this_month,
          MAX(created_at) as last_activity_date
        FROM activities
        WHERE user_id = $1
      `;
      
      const result = await pool.query(query, [userId]);
      return result.rows[0];
    } catch (error) {
      console.error('Error getting statistics:', error);
      throw error;
    }
  }
}

module.exports = Activity;

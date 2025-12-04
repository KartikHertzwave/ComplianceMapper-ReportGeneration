import type { Request, Response } from 'express';
import pool from '../config/database.js';

export const getAvailableFrameworks = async (req: Request, res: Response): Promise<void> => {
  try {
    // Fetch all frameworks from database
    const result = await pool.query(
      'SELECT id, framework_name, sections FROM frameworks ORDER BY framework_name ASC'
    );

    // Parse sections JSONB data
    const frameworks = result.rows.map(row => ({
      id: row.id,
      framework_name: row.framework_name,
      sections_count: Array.isArray(row.sections) ? row.sections.length : 0,
      sections: row.sections
    }));

    res.status(200).json({
      success: true,
      count: frameworks.length,
      data: frameworks
    });

  } catch (error: any) {
    console.error('Error fetching frameworks:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch frameworks',
      error: error.message,
    });
  }
};


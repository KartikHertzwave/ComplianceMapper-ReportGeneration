import type { Request, Response } from 'express';
import cloudinary from '../utils/cloudinary.js';
import pool from '../config/database.js';

const sanitizeForCloudinary = (str: string): string => {
  return str
    .replace(/[^a-zA-Z0-9-]/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_|_$/g, '')
    .toLowerCase();
};

export const deleteFramework = async (req: Request, res: Response): Promise<void> => {
  try {
    const { framework_name } = req.body;

    if (!framework_name) {
      res.status(400).json({ 
        success: false, 
        message: 'Framework name is required' 
      });
      return;
    }

    // Get framework from database
    const frameworkResult = await pool.query(
      'SELECT id, framework_name, sections FROM frameworks WHERE framework_name = $1',
      [framework_name]
    );

    if (frameworkResult.rows.length === 0) {
      res.status(404).json({
        success: false,
        message: `Framework "${framework_name}" not found`
      });
      return;
    }

    const framework = frameworkResult.rows[0];
    const sections = framework.sections;
    const sanitizedFrameworkName = sanitizeForCloudinary(framework_name);
    let deletedCount = 0;

    // Delete entire framework folder from Cloudinary
    try {
      const folderPath = `frameworks/${sanitizedFrameworkName}`;
      
      const deleteResult = await cloudinary.api.delete_resources_by_prefix(
        folderPath,
        { resource_type: 'raw', invalidate: true }
      );
      
      if (deleteResult.deleted) {
        deletedCount = Object.keys(deleteResult.deleted).length;
      }

      // Delete the folder
      await cloudinary.api.delete_folder(folderPath).catch(() => {});
      
    } catch (cloudinaryError: any) {
      // Continue even if Cloudinary deletion fails
    }

    // Delete framework from database
    await pool.query(
      'DELETE FROM frameworks WHERE framework_name = $1',
      [framework_name]
    );

    res.status(200).json({
      success: true,
      message: `Framework "${framework_name}" deleted successfully`,
      deleted_pdfs: deletedCount
    });

  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Failed to delete framework',
      error: error.message,
    });
  }
};


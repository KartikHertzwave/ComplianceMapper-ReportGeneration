import type { Request, Response } from 'express';
import cloudinary from '../utils/cloudinary.js';
import pool from '../config/database.js';
import { Readable } from 'stream';

export const addFramework = async (req: Request, res: Response): Promise<void> => {
  try {
    const { framework_name } = req.body;
    const files = req.files as Express.Multer.File[];

    // Validation
    if (!framework_name) {
      res.status(400).json({ 
        success: false, 
        message: 'Framework name is required' 
      });
      return;
    }

    if (!files || files.length === 0) {
      res.status(400).json({ 
        success: false, 
        message: 'At least one PDF file is required' 
      });
      return;
    }

    // Check if framework already exists
    const existingFramework = await pool.query(
      'SELECT id FROM frameworks WHERE framework_name = $1',
      [framework_name]
    );

    if (existingFramework.rows.length > 0) {
      res.status(400).json({
        success: false,
        message: `Framework "${framework_name}" already exists. Please use a different name or delete the existing framework first.`
      });
      return;
    }

    // Sanitize framework name for Cloudinary (URL-safe)
    const sanitizeForCloudinary = (str: string): string => {
      return str
        .replace(/[^a-zA-Z0-9-]/g, '_')  // Replace non-alphanumeric chars with underscore
        .replace(/_+/g, '_')              // Replace multiple underscores with single
        .replace(/^_|_$/g, '')            // Remove leading/trailing underscores
        .toLowerCase();
    };

    const sanitizedFrameworkName = sanitizeForCloudinary(framework_name);

    // Sort files by name
    const sortedFiles = files.sort((a, b) => 
      a.originalname.localeCompare(b.originalname, undefined, { numeric: true, sensitivity: 'base' })
    );

    // Upload all PDFs to Cloudinary and store with original names
    const sectionsData: Array<{ pdf_name: string; url: string }> = [];
    
    for (let i = 0; i < sortedFiles.length; i++) {
      const file = sortedFiles[i];
      
      if (!file) continue;
      
      const fileNumber = String(i + 1).padStart(3, '0');
      
      // Keep original PDF name
      const originalPdfName = file.originalname;
      
      // Sanitize filename for Cloudinary
      const sanitizedFilename = sanitizeForCloudinary(
        file.originalname.replace('.pdf', '').replace(/\.pdf$/i, '')
      );
      
      const uploadResult = await new Promise<any>((resolve, reject) => {
        const uploadOptions: any = {
          resource_type: 'raw',
          folder: `frameworks/${sanitizedFrameworkName}`,
          public_id: `${fileNumber}_${sanitizedFilename}`,
          format: 'pdf',
          type: 'upload',
          access_mode: 'public',
        };

        const uploadStream = cloudinary.uploader.upload_stream(
          uploadOptions,
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          }
        );

        const bufferStream = Readable.from(file.buffer);
        bufferStream.pipe(uploadStream);
      });

      // Store original PDF name with URL
      sectionsData.push({
        pdf_name: originalPdfName,
        url: uploadResult.secure_url
      });
    }

    // Save to database - sections is already in ascending order of pdf_name (sorted earlier)
    const insertResult = await pool.query(
      'INSERT INTO frameworks (framework_name, sections) VALUES ($1, $2) RETURNING id, framework_name, sections',
      [framework_name, JSON.stringify(sectionsData)]
    );

    res.status(201).json({
      success: true,
      message: `Framework "${framework_name}" uploaded successfully with ${sectionsData.length} documents`,
      data: {
        id: insertResult.rows[0].id,
        framework_name: insertResult.rows[0].framework_name,
        sections_count: sectionsData.length,
        sections: sectionsData
      }
    });

  } catch (error: any) {
    console.error('Error adding framework:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add framework',
      error: error.message,
    });
  }
};


import type { Request, Response } from 'express';
import { PDFDocument } from 'pdf-lib';
import pool from '../config/database.js';
import axios from 'axios';

interface SectionDetails {
  sectionName: string;
  numberOfIndicators: number;
  mandatoryIndicators: number;
}

interface FrameworkDetailsResponse {
  framework: string;
  sections: SectionDetails[];
  totalIndicators: number;
  totalMandatoryIndicators: number;
}

/**
 * Analyzes a PDF from URL to count fillable fields and mandatory fields
 */
async function analyzePDF(pdfUrl: string): Promise<{ total: number; mandatory: number }> {
  try {
    // Fetch PDF from URL
    const response = await axios.get(pdfUrl, { responseType: 'arraybuffer' });
    const pdfBytes = new Uint8Array(response.data);
    const pdfDoc = await PDFDocument.load(pdfBytes);
    
    const form = pdfDoc.getForm();
    const fields = form.getFields();
    
    let totalFields = 0;
    let mandatoryFields = 0;
    
    for (const field of fields) {
      totalFields++;
      
      let isFieldMandatory = false;
      
      try {
        // Method 1: Check the Required flag bit (bit 2) in field flags
        const acroField = (field as any).acroField;
        if (acroField && acroField.dict) {
          try {
            const flagsRef = acroField.dict.get(acroField.dict.context.obj('Ff'));
            if (flagsRef) {
              const flags = typeof flagsRef === 'number' ? flagsRef : (flagsRef.asNumber ? flagsRef.asNumber() : 0);
              // Bit 2 (value 2) indicates Required flag in PDF spec
              const isRequired = (flags & 2) !== 0;
              if (isRequired) {
                isFieldMandatory = true;
              }
            }
          } catch (flagError) {
            // Continue to other methods if flag reading fails
          }
        }
        
        // Method 2: Check field name for common mandatory indicators (if not already found)
        if (!isFieldMandatory) {
          const fieldName = field.getName();
          if (fieldName && (
            fieldName.includes('*') || 
            fieldName.toLowerCase().includes('mandatory') ||
            fieldName.toLowerCase().includes('required')
          )) {
            isFieldMandatory = true;
          }
        }
        
        // Count the mandatory field
        if (isFieldMandatory) {
          mandatoryFields++;
        }
        
      } catch (fieldError) {
        // If we can't determine if a field is mandatory, then it's not mandatory
        console.error(`Could not check mandatory status for field: ${field.getName()}`, fieldError);
      }
    }
    
    console.log(`PDF Analysis: ${totalFields} total fields, ${mandatoryFields} mandatory fields`);
    return { total: totalFields, mandatory: mandatoryFields };
  } catch (error) {
    console.error(`Error analyzing PDF from URL:`, error);
    // Return 0 if PDF doesn't have form fields or error occurs
    return { total: 0, mandatory: 0 };
  }
}

/**
 * GET /get-framework-details/:framework
 * Returns details about sections, indicators, and mandatory fields in a framework
 * Fetches PDFs from database (Cloudinary URLs) instead of local files
 */
export async function getFrameworkDetails(req: Request, res: Response): Promise<void> {
  try {
    const { framework } = req.params;
    
    if (!framework) {
      res.status(400).json({ error: 'Framework parameter is required' });
      return;
    }
    
    // Query database to find framework
    const frameworkResult = await pool.query(
      'SELECT framework_name, sections FROM frameworks WHERE framework_name = $1',
      [framework]
    );
    
    if (frameworkResult.rows.length === 0) {
      res.status(404).json({ 
        error: 'Framework not found',
        message: `The framework '${framework}' does not exist in the system.`
      });
      return;
    }
    
    const frameworkData = frameworkResult.rows[0];
    const sectionsData = frameworkData.sections;
    
    // Validate sections data
    if (!Array.isArray(sectionsData) || sectionsData.length === 0) {
      res.status(404).json({ 
        error: 'No PDF sections found',
        message: `The framework '${framework}' exists but contains no PDF sections.`
      });
      return;
    }
    
    // Analyze each PDF section from Cloudinary URLs
    const sections: SectionDetails[] = [];
    let totalIndicators = 0;
    let totalMandatoryIndicators = 0;
    
    console.log(`Analyzing ${sectionsData.length} PDF sections for framework: ${framework}`);
    
    for (const section of sectionsData) {
      const { pdf_name, url } = section;
      
      if (!pdf_name || !url) {
        console.warn(`Skipping invalid section:`, section);
        continue;
      }
      
      // Use pdf_name as sectionName (remove .pdf extension if present)
      const sectionName = pdf_name.replace(/\.pdf$/i, '');
      
      console.log(`Analyzing section: ${sectionName} from ${url}`);
      
      const { total, mandatory } = await analyzePDF(url);
      
      sections.push({
        sectionName,
        numberOfIndicators: total,
        mandatoryIndicators: mandatory
      });
      
      totalIndicators += total;
      totalMandatoryIndicators += mandatory;
    }
    
    // Sections are already in the order they were stored (sorted during upload)
    
    const response: FrameworkDetailsResponse = {
      framework,
      sections,
      totalIndicators,
      totalMandatoryIndicators
    };
    
    console.log(`Framework analysis complete: ${totalIndicators} total indicators, ${totalMandatoryIndicators} mandatory`);
    
    res.status(200).json(response);
    
  } catch (error: any) {
    console.error('Error in getFrameworkDetails:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: error.message || 'An error occurred while processing the framework details.'
    });
  }
}


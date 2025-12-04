import type { Request, Response } from 'express';
import { getSectionsMetadata, extractFieldsFromPageRange } from '../utils/pdf-processor.js';
import { fetchTenant, fetchEmissions, fetchFramework } from '../utils/data-fetcher.js';
import { generatePreviewPrompt, getAIResponse } from '../utils/ai-service.js';
import { processSensitiveFields, calculateSectionStatistics } from '../utils/response-processor.js';

/**
 * POST /generate-preview
 * Generates AI-powered preview by analyzing emissions data and filling framework fields
 */
export async function generatePreview(req: Request, res: Response): Promise<void> {
  try {
    const { companyName, startDate, endDate, frameworkCode } = req.body;

    // Validate inputs
    if (!companyName || !startDate || !endDate || !frameworkCode) {
      res.status(400).json({
        success: false,
        error: 'Missing required fields: companyName, startDate, endDate, frameworkCode'
      });
      return;
    }

    console.log(`Generating preview for ${companyName}, framework: ${frameworkCode}, period: ${startDate} to ${endDate}`);

    // Step 1: Find the company and fetch all tenant details
    const tenant = await fetchTenant(companyName);
    if (!tenant) {
      res.status(404).json({
        success: false,
        error: 'Company not found',
        message: `No company found with name "${companyName}"`
      });
      return;
    }
    console.log(`Found tenant: ${tenant.name}`);

    // Step 2: Fetch emissions data
    const emissionRecords = await fetchEmissions(tenant.id, startDate, endDate);
    if (emissionRecords.length === 0) {
      res.status(404).json({
        success: false,
        error: 'No records found',
        message: `No emissions records found for "${companyName}" between ${startDate} and ${endDate}.`
      });
      return;
    }
    console.log(`Found ${emissionRecords.length} emission records for analysis`);

    // Step 3: Get framework sections
    const frameworkData = await fetchFramework(frameworkCode);
    if (!frameworkData) {
      res.status(404).json({
        success: false,
        error: 'Framework not found',
        message: `The framework '${frameworkCode}' does not exist in the system.`
      });
      return;
    }

    // Step 4: Get metadata for all sections (page counts)
    const sectionsMetadata = await getSectionsMetadata(frameworkData.sections);
    console.log(`Total sections to process: ${sectionsMetadata.length}`);

    // Step 5: Prepare NON-SENSITIVE tenant information for Gemini
    const tenantInfo = {
      company_name: tenant.name,
      entity_name: tenant.entity_name || tenant.name,
      incorporation_year: tenant.incorporation_year || 'N/A',
      registered_address: tenant.registered_address || 'N/A',
      corporate_address: tenant.corporate_address || 'N/A',
      website_url: tenant.website_url || 'N/A'
    };

    // Initialize final preview data structure
    const finalPreviewData = {
      sections: [] as any[]
    };

    // Step 6: Process each section in batches
    for (const section of sectionsMetadata) {
      console.log(`Processing section: ${section.sectionName} (Total pages: ${section.totalPages})`);

      const totalPages = section.totalPages || 1;
      const BATCH_SIZE = 5;
      const sectionFieldsAccumulated: any[] = [];

      // Process in batches of 5 pages
      for (let startPage = 0; startPage < totalPages; startPage += BATCH_SIZE) {
        // Calculate 1-based page range for extraction
        const rangeStart = startPage + 1;
        const rangeEnd = Math.min(startPage + BATCH_SIZE, totalPages);

        console.log(`  > Extracting fields from pages ${rangeStart}-${rangeEnd}...`);

        // Extract fields ONLY from this page range
        const batchFields = await extractFieldsFromPageRange(section.url, rangeStart, rangeEnd);

        if (batchFields.length === 0) {
          console.log(`  > Batch Pages ${rangeStart}-${rangeEnd}: No fields found. Skipping.`);
          continue;
        }

        console.log(`  > Processing batch: Pages ${rangeStart}-${rangeEnd} (${batchFields.length} fields)`);
        console.log(`    Fields: ${batchFields.map(f => f.fieldName).join(', ')}`);

        // Create a temporary section object for this batch
        const batchSectionData = [{
          sectionName: section.sectionName,
          pdfName: section.pdfName,
          fields: batchFields
        }];

        // Generate Prompt for this batch
        const prompt = generatePreviewPrompt(
          tenantInfo,
          startDate,
          endDate,
          emissionRecords,
          batchSectionData
        );

        // Call AI with Retry Logic (Max 2 retries)
        let batchResponse = null;
        let retries = 0;
        const MAX_RETRIES = 2;

        while (retries <= MAX_RETRIES) {
          try {
            console.log(`    > Sending batch to AI (Attempt ${retries + 1})...`);
            batchResponse = await getAIResponse(prompt);

            // Basic validation: check if response has sections and fields
            if (batchResponse && batchResponse.sections && batchResponse.sections.length > 0) {
              console.log(`    > AI Response received with ${batchResponse.sections[0].fields?.length || 0} fields.`);
              break; // Success
            } else {
              throw new Error('Invalid AI response structure');
            }
          } catch (error) {
            retries++;
            console.warn(`    ! Batch failed (Attempt ${retries}/${MAX_RETRIES + 1}). Retrying...`);
            if (retries > MAX_RETRIES) {
              console.error(`    ! Max retries reached for batch. Skipping fields.`);
            }
          }
        }

        // Collect results from successful batch
        if (batchResponse && batchResponse.sections && batchResponse.sections[0].fields) {
          sectionFieldsAccumulated.push(...batchResponse.sections[0].fields);
        } else {
          console.warn(`    ! Batch failed completely. Filling ${batchFields.length} fields with NA.`);
          // If batch failed completely, add fields as NA to avoid missing data
          batchFields.forEach(f => {
            sectionFieldsAccumulated.push({
              fieldName: f.fieldName,
              answer: "NA",
              tag: "NA",
              confidence: 0,
              mandatory: f.mandatory
            });
          });
        }
      }

      // Add completed section to final data
      finalPreviewData.sections.push({
        sectionName: section.sectionName,
        fields: sectionFieldsAccumulated
      });
    }

    // Step 7: Post-process AI response to execute queries for sensitive data
    await processSensitiveFields(finalPreviewData, companyName);

    // Step 8: Calculate statistics for each section
    const sectionsWithStats = calculateSectionStatistics(finalPreviewData.sections);

    // Return the preview data
    res.status(200).json({
      success: true,
      company: companyName,
      framework: frameworkCode,
      period: {
        start: startDate,
        end: endDate
      },
      records_analyzed: emissionRecords.length,
      sections: sectionsWithStats
    });

  } catch (error: any) {
    console.error('Error in generatePreview:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: error.message || 'An error occurred while generating the preview.'
    });
  }
}

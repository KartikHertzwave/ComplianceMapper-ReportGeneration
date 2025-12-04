import type { Request, Response } from 'express';
import { GoogleGenerativeAI } from '@google/generative-ai';
import pool from '../config/database.js';

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API || '');

interface EmissionRecord {
  id: string;
  scope_type: string;
  category: string;
  activity_data: number;
  unit: string;
  emission_factor: number;
  ef_source: string;
  emissions_kg_co2e: number;
  reporting_period: string;
  reporting_period_start: string;
  reporting_period_end: string;
  region_code: string;
  quality_score: number;
  validation_status: string;
}

/**
 * GET /configure-report/:companyName?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD
 * Fetches emissions data for a company within a date range and generates AI insights
 */
export async function configureReport(req: Request, res: Response): Promise<void> {
  try {
    const { companyName } = req.params;
    const { startDate, endDate } = req.query;

    // Validate inputs
    if (!companyName) {
      res.status(400).json({
        success: false,
        error: 'Company name is required'
      });
      return;
    }

    if (!startDate || !endDate) {
      res.status(400).json({
        success: false,
        error: 'Start date and end date are required'
      });
      return;
    }

    console.log(`Fetching emissions data for: ${companyName} from ${startDate} to ${endDate}`);

    // Step 1: Find the company in tenants table
    const tenantResult = await pool.query(
      'SELECT id, name FROM tenants WHERE name = $1',
      [companyName]
    );

    if (tenantResult.rows.length === 0) {
      res.status(404).json({
        success: false,
        error: 'Company not found',
        message: `No company found with name "${companyName}"`
      });
      return;
    }

    const tenant = tenantResult.rows[0];
    console.log(`Found tenant: ${tenant.name} (${tenant.id})`);

    // Step 2: Fetch emissions data within the date range
    const emissionsQuery = `
      SELECT 
        e.id,
        e.scope_type,
        e.category,
        e.activity_data,
        e.unit,
        e.emission_factor,
        e.ef_source,
        e.emissions_kg_co2e,
        e.reporting_period,
        e.reporting_period_start,
        e.reporting_period_end,
        e.region_code,
        e.quality_score,
        e.validation_status,
        d.name as data_source_name
      FROM emissions_data e
      LEFT JOIN data_sources d ON e.source_id = d.id
      WHERE e.tenant_id = $1
        AND e.reporting_period_start >= $2
        AND e.reporting_period_end <= $3
      ORDER BY e.reporting_period ASC
    `;

    const emissionsResult = await pool.query(emissionsQuery, [
      tenant.id,
      startDate,
      endDate
    ]);

    if (emissionsResult.rows.length === 0) {
      res.status(404).json({
        success: false,
        error: 'No records found',
        message: `No emissions records found for "${companyName}" between ${startDate} and ${endDate}. Please select a different reporting period.`
      });
      return;
    }

    console.log(`Found ${emissionsResult.rows.length} emission records`);

    const emissionRecords: EmissionRecord[] = emissionsResult.rows;

    // Step 3: Prepare data for Gemini AI
    const recordsSummary = emissionRecords.map(record => ({
      scope: record.scope_type,
      category: record.category,
      activity_data: record.activity_data,
      unit: record.unit,
      emissions_kg_co2e: record.emissions_kg_co2e,
      reporting_period: record.reporting_period,
      region: record.region_code
    }));

    // Step 4: Generate AI insights using Gemini
    const model = genAI.getGenerativeModel({ model: 'gemini-flash-latest' });

    const prompt = `You are an expert sustainability data analyst. Analyze the following emissions data and provide comprehensive insights in STRICTLY JSON format.

Company: ${companyName}
Reporting Period: ${startDate} to ${endDate}
Total Records: ${emissionRecords.length}

Emissions Data:
${JSON.stringify(recordsSummary, null, 2)}

IMPORTANT: You must respond with ONLY valid JSON, no markdown, no code blocks, no additional text. 

Generate insights in this EXACT JSON structure:
{
  "summary": {
    "total_emissions_kg_co2e": <number>,
    "reporting_period": {
      "start": "${startDate}",
      "end": "${endDate}"
    }
  },
  "emissions_by_scope": {
    "scope_1": <number>,
    "scope_2": <number>,
    "scope_3": <number>
  },
  "emissions_by_category": {
    "<category_name>": <emissions_value>,
    "<category_name>": <emissions_value>
  },
  "top_emission_sources": [
    {
      "category": "<string>",
      "emissions_kg_co2e": <number>,
      "percentage": <number>
    }
  ],
  "regional_breakdown": {
    "<region_code>": <emissions_value>
  },
  "insights": [
    "<insight_string>",
    "<insight_string>"
  ]
}

Analyze the data thoroughly and provide accurate calculations. Focus on providing meaningful insights about the emissions data patterns, trends, and key findings. Return ONLY the JSON object, nothing else.`;

    const result = await model.generateContent(prompt);
    const response = result.response;
    const aiResponse = response.text();

    // Clean up the response to ensure it's pure JSON
    let jsonResponse = aiResponse.trim();

    // Remove markdown code blocks if present
    jsonResponse = jsonResponse.replace(/```json\s*/g, '');
    jsonResponse = jsonResponse.replace(/```\s*/g, '');
    jsonResponse = jsonResponse.trim();

    // Parse to validate JSON
    let insights;
    try {
      insights = JSON.parse(jsonResponse);
    } catch (parseError) {
      console.error('Failed to parse AI response as JSON:', aiResponse);
      res.status(500).json({
        success: false,
        error: 'AI response parsing failed',
        message: 'Failed to generate valid insights. Please try again.'
      });
      return;
    }

    // Return the insights
    res.status(200).json({
      success: true,
      company: companyName,
      period: {
        start: startDate,
        end: endDate
      },
      records_analyzed: emissionRecords.length,
      insights: insights
    });

  } catch (error: any) {
    console.error('Error in configureReport:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: error.message || 'An error occurred while generating the report configuration.'
    });
  }
}


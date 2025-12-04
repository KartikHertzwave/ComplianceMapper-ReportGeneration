import { GoogleGenerativeAI } from '@google/generative-ai';
import { getTenantsTableSchema } from './schema-utils.js';

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API || '');

/**
 * Generate the prompt for the AI
 */
export function generatePreviewPrompt(
  tenantInfo: any,
  startDate: string,
  endDate: string,
  emissionRecords: any[],
  sectionsWithFields: any[]
): string {
  // Prepare emissions summary
  const recordsSummary = emissionRecords.map(record => ({
    scope: record.scope_type,
    category: record.category,
    activity_data: record.activity_data,
    unit: record.unit,
    emission_factor: record.emission_factor,
    ef_source: record.ef_source,
    emissions_kg_co2e: record.emissions_kg_co2e,
    reporting_period: record.reporting_period,
    period_start: record.reporting_period_start,
    period_end: record.reporting_period_end,
    region: record.region_code,
    supplier_id: record.supplier_id,
    material_code: record.material_code,
    quality_score: record.quality_score,
    validation_status: record.validation_status
  }));

  // Get tenants table schema
  const tenantsSchema = getTenantsTableSchema();

  return `You are an expert sustainability reporting assistant. You have access to a company's information and emissions data. Fill out their sustainability framework report accurately.

**IMPORTANT - PRIVACY NOTICE:**
Some company fields are SENSITIVE and not provided directly. For these fields, you must respond with a SQL query instead of a value.

**Available Company Information (Non-Sensitive):**
${JSON.stringify(tenantInfo, null, 2)}

**Database Schema for Sensitive Fields:**
${tenantsSchema}

**Reporting Period:**
- Start Date: ${startDate}
- End Date: ${endDate}
- Total Emission Records: ${emissionRecords.length}

**Available Emissions Data:**
${JSON.stringify(recordsSummary, null, 2)}

**Framework Sections and Questions:**
${JSON.stringify(sectionsWithFields, null, 2)}

**Your Task:**
For each field (question) in each section, provide an answer using the information above. Follow these rules:

1. **Direct Company Data (Available)**: For fields asking about company_name, entity_name, registered_address etc → Use the provided values, tag: "", confidence: 100

2. **Sensitive Company Data (Query Required)**: For fields asking about CIN, email, phone number → Respond with a SQL SELECT query to fetch from tenants table, tag: "query", confidence: 0
   Example: {"answer": "SELECT cin FROM tenants WHERE name = $1", "tag": "query", "confidence": 0}

3. **Emissions Data (Direct)**: If the exact answer is in the emissions records → Use the value, tag: "", confidence: 100

4. **Calculated/Aggregated Data**: If you calculate totals, sums, or aggregate from emissions data → tag: "AI-generated", confidence: 70-95 (based on data quality)

5. **Internet/Inference Data**: If you use general knowledge or internet information → tag: "AI-generated", confidence: 60-90 (based on accuracy)

6. **Reporting Period (Direct)**: Start date, end date are provided → tag: "", confidence: 100

7. **Unavailable Data**: If data is NOT available anywhere → answer: "NA", tag: "NA", confidence: 0

**Examples:**
- "Company Name" → Use "${tenantInfo.company_name}" (tag: "", confidence: 100)
- "CIN" / "Corporate Identification Number" → {"answer": "SELECT cin FROM tenants WHERE name = $1", "tag": "query", "confidence": 0}
- "Email" / "Contact Email" → {"answer": "SELECT email_address FROM tenants WHERE name = $1", "tag": "query", "confidence": 0}
- "Phone" / "Contact Number" → {"answer": "SELECT phone_number FROM tenants WHERE name = $1", "tag": "query", "confidence": 0}
- "Entity Name" → Use "${tenantInfo.entity_name}" (tag: "", confidence: 100)
- "Website" → Use "${tenantInfo.website_url}" (tag: "", confidence: 100)
- "Reporting Period Start" → Use "${startDate}" (tag: "", confidence: 100)
- "Total Scope 1 Emissions" → Calculate sum (tag: "AI-generated", confidence: 85)
- "Industry Best Practices" → From knowledge (tag: "internet-sourced", confidence: 75)
- "Number of Employees" → Not available (answer: "NA", tag: "NA", confidence: 0)

**Available Non-Sensitive Company Data:**
- company_name, entity_name, incorporation_year, registered_address, corporate_address, website_url

**Available Emissions Data Fields:**
Each record contains: scope (1/2/3), category, activity_data, unit, emission_factor, ef_source, emissions_kg_co2e, reporting_period, period_start, period_end, region, supplier_id, material_code, quality_score, validation_status.

**IMPORTANT:** You must respond with ONLY valid JSON in this EXACT structure (you can have any number of fields per section based on the actual PDF fields):

{
  "sections": [
    {
      "sectionName": "SECTION A_ GENERAL DISCLOSURES",
      "fields": [
        {
          "fieldName": "Company_Name",
          "answer": "${tenantInfo.company_name}",
          "tag": "",
          "confidence": 100,
          "mandatory": true
        },
        {
          "fieldName": "Reporting_Period_Start",
          "answer": "${startDate}",
          "tag": "",
          "confidence": 100,
          "mandatory": false
        },
        {
          "fieldName": "Total_Scope1_Emissions",
          "answer": "3030.81 kg CO2e",
          "tag": "AI-generated",
          "confidence": 90,
          "mandatory": true
        },
        {
          "fieldName": "Total_Emissions_All_Scopes",
          "answer": "3030.81 kg CO2e",
          "tag": "AI-generated",
          "confidence": 90,
          "mandatory": false
        },
        {
          "fieldName": "Enter the mail id of company",
          "answer": "SELECT email_address FROM tenants WHERE name = $1",
          "tag": "query",
          "confidence": 0,
          "mandatory": true
        },
        {
          "fieldName": "Number_of_Employees",
          "answer": "NA",
          "tag": "NA",
          "confidence": 0,
          "mandatory": false
        }
      ]
    }
  ]
}

**Field Definitions:**
- fieldName: The exact field name from the PDF
- answer: Your response (use company info, calculated values, or "NA")
- tag: "" (direct/exact data), "AI-generated" (calculated), "query" (database query), or "NA" (unavailable)
- confidence: 0-100 (0 for NA, 100 for exact data, 70-95 for calculated)
- mandatory: MUST be preserved exactly as provided in the input fields (true/false)

**Critical Rules:**
- For CIN, email_address, or phone_number fields → ALWAYS use SQL query with tag "query"
- For provided company info → Use directly with tag ""
- For calculations from emissions data → tag "AI-generated"
- For general knowledge → tag "AI-generated"
- For unavailable data → answer "NA", tag "NA"
- **PRESERVE the mandatory field**: Each field in the input has a "mandatory" flag (true/false). You MUST copy this exact value to your response

**Be intelligent**: Match field names to appropriate data sources. Emissions questions use emissions data. Sensitive company fields use queries. General info uses provided data.

**!!!!! CRITICAL - RESPONSE FORMAT WARNING !!!!!**

You MUST respond with PURE JSON ONLY. Your response will be parsed using JSON.parse().
Any text, explanation, or comment will cause PARSING ERROR and complete system failure.

❌ WRONG - This will FAIL:
For the Entity Name, I will use "Acme Corporation Limited".
For the CIN, I'll provide a query.
{
  "sections": [...]
}

❌ WRONG - This will FAIL:
Here is the JSON response:
{
  "sections": [...]
}

❌ WRONG - This will FAIL:
\`\`\`json
{
  "sections": [...]
}
\`\`\`

✅ CORRECT - This will SUCCEED:
{
  "sections": [
    {
      "sectionName": "SECTION A_ GENERAL DISCLOSURES",
      "fields": [
        {
          "fieldName": "Enter Corporate Identity Number (CIN) of the entity)",
          "answer": "SELECT cin FROM tenants WHERE name = $1",
          "tag": "query",
          "confidence": 0,
          "mandatory": true
        }
      ]
    }
  ]
}

DO NOT include:
- No explanatory text before JSON
- No explanatory text after JSON
- No markdown code fences (\`\`\`json)
- No comments or notes
- No reasoning or thought process
- ONLY the raw JSON object starting with { and ending with }

Your ENTIRE response must be parseable by JSON.parse(). 
First character must be {
Last character must be }

Respond with ONLY the JSON object now:`;
}

/**
 * Call Gemini AI and get the response
 */
export async function getAIResponse(prompt: string): Promise<any> {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-flash-latest' });
    const result = await model.generateContent(prompt);
    const aiResponse = result.response.text();

    // Clean and parse response
    let jsonResponse = aiResponse.trim();
    jsonResponse = jsonResponse.replace(/```json\s*/g, '');
    jsonResponse = jsonResponse.replace(/```\s*/g, '');
    jsonResponse = jsonResponse.trim();

    try {
      return JSON.parse(jsonResponse);
    } catch (parseError) {
      console.error('Failed to parse AI response:', aiResponse);
      throw new Error('AI response parsing failed');
    }
  } catch (error) {
    console.error('Error calling Gemini AI:', error);
    throw error;
  }
}

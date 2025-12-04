import { executeQuerySafely } from './schema-utils.js';

/**
 * Process sensitive fields in the AI response by executing queries
 */
export async function processSensitiveFields(previewData: any, companyName: string) {
    console.log('Post-processing AI response to execute database queries for sensitive fields...');

    for (const section of previewData.sections) {
        if (!section.fields || !Array.isArray(section.fields)) continue;

        for (const field of section.fields) {
            // Check if this field requires a database query
            if (field.tag === 'query' && field.answer) {
                console.log(`Executing query for field: ${field.fieldName}`);

                // Execute the query safely
                const queryResult = await executeQuerySafely(field.answer, companyName);

                if (queryResult !== null && queryResult !== undefined) {
                    // Successfully fetched data from database
                    field.answer = queryResult.toString();
                    field.tag = ''; // Direct database lookup
                    field.confidence = 100;
                    console.log(`✓ Query successful for ${field.fieldName}: ${queryResult}`);
                } else {
                    // Query failed or returned no data
                    field.answer = 'NA';
                    field.tag = 'NA';
                    field.confidence = 0;
                    console.log(`✗ Query failed for ${field.fieldName}`);
                }
            }
        }
    }

    return previewData;
}

/**
 * Calculate statistics for each section
 */
export function calculateSectionStatistics(sections: any[]) {
    return sections.map((section: any) => {
        const totalFields = section.fields.length;
        const completedFields = section.fields.filter((f: any) => f.tag !== 'NA').length;
        const verifiedFields = section.fields.filter((f: any) => f.tag === '').length;
        const aiGeneratedCount = section.fields.filter((f: any) => f.tag === 'AI-generated').length;
        const naCount = section.fields.filter((f: any) => f.tag === 'NA').length;

        return {
            ...section,
            statistics: {
                totalFields,
                completedFields,
                verifiedFields,
                aiGeneratedCount,
                naCount,
                completionPercentage: Math.round((completedFields / totalFields) * 100)
            }
        };
    });
}

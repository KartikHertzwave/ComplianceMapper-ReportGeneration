import pool from '../config/database.js';

/**
 * Get the tenants table schema in a format suitable for AI
 * This provides structure information without exposing actual data
 */
export function getTenantsTableSchema(): string {
    return `
Tenants Table Schema:
- id: UUID (Primary Key)
- name: VARCHAR(255) - Company/Organization name
- cin: VARCHAR(21) - Corporate Identification Number (SENSITIVE - Do not request directly)
- entity_name: VARCHAR(255) - Legal entity name
- incorporation_year: INT - Year of incorporation
- registered_address: TEXT - Registered office address
- corporate_address: TEXT - Corporate office address
- email_address: VARCHAR(255) - Company email (SENSITIVE - Do not request directly)
- phone_number: VARCHAR(20) - Company contact number (SENSITIVE - Do not request directly)
- website_url: VARCHAR(255) - Company website URL

IMPORTANT: Fields marked as SENSITIVE should ONLY be accessed via database queries.
When you need these fields, respond with a SQL SELECT query instead of the actual value.
`.trim();
}

/**
 * Validates that a query is safe to execute
 * Only allows SELECT statements on the tenants table
 */
export function isValidQuery(query: string): boolean {
    const trimmedQuery = query.trim().toLowerCase();

    // Must start with SELECT
    if (!trimmedQuery.startsWith('select')) {
        return false;
    }

    // Must not contain dangerous keywords
    const dangerousKeywords = ['insert', 'update', 'delete', 'drop', 'alter', 'create', 'truncate', 'exec', 'execute'];
    for (const keyword of dangerousKeywords) {
        if (trimmedQuery.includes(keyword)) {
            return false;
        }
    }

    // Must reference the tenants table
    if (!trimmedQuery.includes('tenants')) {
        return false;
    }

    return true;
}

/**
 * Executes a query safely with validation
 * Returns the result or null if invalid/error
 */
export async function executeQuerySafely(query: string, companyName: string): Promise<any> {
    try {
        // Validate query
        if (!isValidQuery(query)) {
            console.error('Invalid query attempted:', query);
            return null;
        }

        // Execute query with company name as parameter if the query uses $1
        // Otherwise execute as-is (for queries that have the name hardcoded)
        let result;
        if (query.includes('$1')) {
            result = await pool.query(query, [companyName]);
        } else {
            // For safety, still validate that the query references the company name
            if (!query.toLowerCase().includes(companyName.toLowerCase())) {
                console.error('Query does not reference the company name:', query);
                return null;
            }
            result = await pool.query(query);
        }

        // Return the first row's first column value if exists
        if (result.rows.length > 0) {
            const firstRow = result.rows[0];
            const firstKey = Object.keys(firstRow)[0];
            if (firstKey !== undefined) {
                return firstRow[firstKey];
            }
        }

        return null;
    } catch (error) {
        console.error('Error executing query:', query, error);
        return null;
    }
}

/**
 * Extracts the field name from common query patterns
 * Used to understand what field the query is trying to fetch
 */
export function extractFieldFromQuery(query: string): string | null {
    const trimmedQuery = query.trim().toLowerCase();

    // Pattern: SELECT field_name FROM tenants
    const match = trimmedQuery.match(/select\s+(\w+)\s+from\s+tenants/);
    if (match && match[1]) {
        return match[1];
    }

    return null;
}

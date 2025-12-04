import pool from '../config/database.js';

/**
 * Fetch tenant details by company name
 */
export async function fetchTenant(companyName: string) {
    const tenantResult = await pool.query(
        `SELECT 
      id, 
      name,  
      entity_name, 
      incorporation_year, 
      registered_address, 
      corporate_address, 
      website_url 
    FROM tenants 
    WHERE name = $1`,
        [companyName]
    );

    if (tenantResult.rows.length === 0) {
        return null;
    }

    return tenantResult.rows[0];
}

/**
 * Fetch emissions data for a tenant within a date range
 */
export async function fetchEmissions(tenantId: string, startDate: string, endDate: string) {
    const emissionsQuery = `
    SELECT 
      e.*,
      d.name as data_source_name
    FROM emissions_data e
    LEFT JOIN data_sources d ON e.source_id = d.id
    WHERE e.tenant_id = $1
      AND e.reporting_period_start >= $2
      AND e.reporting_period_end <= $3
    ORDER BY e.reporting_period ASC
  `;

    const emissionsResult = await pool.query(emissionsQuery, [tenantId, startDate, endDate]);
    return emissionsResult.rows;
}

/**
 * Fetch framework details by framework code
 */
export async function fetchFramework(frameworkCode: string) {
    const frameworkResult = await pool.query(
        'SELECT framework_name, sections FROM frameworks WHERE framework_name = $1',
        [frameworkCode]
    );

    if (frameworkResult.rows.length === 0) {
        return null;
    }

    return frameworkResult.rows[0];
}

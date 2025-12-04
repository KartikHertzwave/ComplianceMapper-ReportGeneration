import pool from '../config/database.js';

/**
 * Creates the emissions_data table
 * This is the core table containing emission tracking data with exact schema as specified
 */
const createEmissionsDataTable = async () => {
  const createTableQuery = `
    CREATE TABLE IF NOT EXISTS emissions_data (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      tenant_id UUID,
      source_id UUID,
      scope_type VARCHAR(10) NOT NULL,
      category VARCHAR(100) NOT NULL,
      activity_data DECIMAL(15,6) NOT NULL,
      unit VARCHAR(50) NOT NULL,
      emission_factor DECIMAL(15,6),
      ef_source VARCHAR(100),
      emissions_kg_co2e DECIMAL(15,6),
      reporting_period DATE NOT NULL,
      reporting_period_start DATE,
      reporting_period_end DATE,
      region_code VARCHAR(10),
      supplier_id VARCHAR(100),
      material_code VARCHAR(100),
      quality_score INTEGER,
      validation_status VARCHAR(20),
      calculation_metadata TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      
      -- Foreign Key Constraints (Simple, no cascading)
      FOREIGN KEY (tenant_id) REFERENCES tenants(id),
      FOREIGN KEY (source_id) REFERENCES data_sources(id)
    );
  `;

  try {
    console.log('Creating emissions_data table...');
    await pool.query(createTableQuery);
    console.log('✓ Emissions data table created successfully!');
  } catch (error) {
    console.error('Error creating emissions_data table:', error);
    throw error;
  }
};

// Execute when script is run
createEmissionsDataTable()
  .then(() => {
    console.log('Table creation completed');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Table creation failed:', error);
    process.exit(1);
  });

export default createEmissionsDataTable;


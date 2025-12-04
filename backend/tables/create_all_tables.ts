import createTenantsTable from './create_tenants_table.js';
import createDataSourcesTable from './create_data_sources_table.js';
import createEmissionsDataTable from './create_emissions_data_table.js';
import createFrameworksTable from './create_frameworks_table.js';
import pool from '../config/database.js';

/**
 * Creates all 4 database tables in the correct order
 * Tables: tenants, data_sources, emissions_data, frameworks
 */
const createAllTables = async () => {
  try {
    console.log('========================================');
    console.log('Creating Database Tables...');
    console.log('========================================\n');

    // Create independent tables first
    await createFrameworksTable();
    
    // Create emissions tracking tables (respecting foreign key dependencies)
    await createTenantsTable();
    await createDataSourcesTable();
    await createEmissionsDataTable();

    console.log('\n========================================');
    console.log('✓ All 4 tables created successfully!');
    console.log('========================================');
  } catch (error) {
    console.error('\n========================================');
    console.error('✗ Error creating tables:', error);
    console.error('========================================');
    throw error;
  } finally {
    await pool.end();
  }
};

// Execute when script is run
createAllTables()
  .then(() => {
    console.log('\nDatabase setup completed successfully!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\nDatabase setup failed:', error);
    process.exit(1);
  });

export default createAllTables;


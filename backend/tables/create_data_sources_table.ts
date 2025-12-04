import pool from '../config/database.js';

/**
 * Creates the data_sources table
 * This table stores information about data sources (e.g., Manual Entry, Utility API)
 */
const createDataSourcesTable = async () => {
  const createTableQuery = `
    CREATE TABLE IF NOT EXISTS data_sources (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      name VARCHAR(255) NOT NULL
    );
  `;

  try {
    console.log('Creating data_sources table...');
    await pool.query(createTableQuery);
    console.log('✓ Data sources table created successfully!');
  } catch (error) {
    console.error('Error creating data_sources table:', error);
    throw error;
  }
};

// Execute when script is run
createDataSourcesTable()
  .then(() => {
    console.log('Table creation completed');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Table creation failed:', error);
    process.exit(1);
  });

export default createDataSourcesTable;


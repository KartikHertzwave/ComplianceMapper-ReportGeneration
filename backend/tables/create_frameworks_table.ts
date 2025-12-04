import pool from '../config/database.js';

/**
 * Creates the frameworks table
 * This table stores compliance frameworks with their sections
 * sections is JSONB storing array of objects with pdf_name and url
 */
const createFrameworksTable = async () => {
  const createTableQuery = `
    CREATE TABLE IF NOT EXISTS frameworks (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      framework_name VARCHAR(255) NOT NULL,
      sections JSONB NOT NULL
    );
  `;

  try {
    console.log('Creating frameworks table...');
    await pool.query(createTableQuery);
    console.log('✓ Frameworks table created successfully!');
  } catch (error) {
    console.error('Error creating frameworks table:', error);
    throw error;
  }
};

// Execute when script is run
createFrameworksTable()
  .then(() => {
    console.log('Table creation completed');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Table creation failed:', error);
    process.exit(1);
  });

export default createFrameworksTable;


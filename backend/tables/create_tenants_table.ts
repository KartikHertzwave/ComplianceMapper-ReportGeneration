import pool from '../config/database.js';

/**
 * Creates the tenants table
 * This table stores information about companies/organizations
 */
const createTenantsTable = async () => {
  const createTableQuery = `
    CREATE TABLE IF NOT EXISTS tenants (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      name VARCHAR(255) NOT NULL,
      cin VARCHAR(21),
      entity_name VARCHAR(255),
      incorporation_year INT,
      registered_address TEXT,
      corporate_address TEXT,
      email_address VARCHAR(255),
      phone_number VARCHAR(20),
      website_url VARCHAR(255)
    );
  `;

  try {
    console.log('Creating tenants table...');
    await pool.query(createTableQuery);
    console.log('✓ Tenants table created successfully!');
  } catch (error) {
    console.error('Error creating tenants table:', error);
    throw error;
  }
};

// Execute when script is run
createTenantsTable()
  .then(() => {
    console.log('Table creation completed');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Table creation failed:', error);
    process.exit(1);
  });

export default createTenantsTable;


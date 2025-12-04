import app from './app.js';
import dotenv from 'dotenv';
import { testConnection } from './config/database.js';

dotenv.config();

const PORT = process.env.PORT || 5000;

// Database health check function
const performHealthCheck = async () => {
  console.log('\n========================================');
  console.log('Performing Database Health Check...');
  console.log('========================================');
  
  const result = await testConnection();
  
  if (result.success) {
    console.log('✓ Database Status: HEALTHY');
    console.log(`✓ ${result.message}`);
  } else {
    console.log('✗ Database Status: UNHEALTHY');
    console.log(`✗ ${result.message}`);
  }
  
  console.log('========================================\n');
  
  return result.success;
};

// Start server with health check
const startServer = async () => {
  try {
    // Perform database health check
    const isHealthy = await performHealthCheck();
    
    if (!isHealthy) {
      console.error('⚠️  Warning: Database is not healthy, but server will continue to run');
    }
    
    // Start the Express server
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📡 API Endpoint: http://localhost:${PORT}`);
      console.log(`💚 Environment: ${process.env.NODE_ENV || 'development'}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
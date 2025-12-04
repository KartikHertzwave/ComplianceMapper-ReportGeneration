import express, { type Express } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import userRoutes from './routes/user.js';
import adminRoutes from './routes/admin.js';
import { testConnection } from './config/database.js';

dotenv.config();

const app: Express = express();

// PostgreSQL Connection
const connectDB = async () => {
  try {
    const result = await testConnection();
    if (!result.success) {
      throw new Error(result.message);
    }
    console.log(result.message);
  } catch (error) {
    console.error('Database connection error:', error);
    process.exit(1);
  }
};

connectDB();

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.get('/', (req, res) => {
  res.send('API is running');
});

app.use('/users', userRoutes);
app.use('/admin', adminRoutes);

export default app;
import express from 'express';
import { getFrameworkDetails } from '../controllers/framework-details.js';
import { configureReport } from '../controllers/configure-report.js';
import { generatePreview } from '../controllers/generate-preview.js';

const router = express.Router();

// GET /users/get-framework-details/:framework - Get framework PDF details
router.get('/get-framework-details/:framework', getFrameworkDetails);

// GET /users/configure-report/:companyName - Get AI insights for emissions data
router.get('/configure-report/:companyName', configureReport);

// POST /users/generate-preview - Generate AI-powered framework preview
router.post('/generate-preview', generatePreview);

export default router;


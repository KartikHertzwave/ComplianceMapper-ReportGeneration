import express from 'express';
import uploadPdf from '../middleware/upload_pdf.js';
import { addFramework } from '../controllers/add_framework.js';
import { getAvailableFrameworks } from '../controllers/available-frameworks.js';
import { deleteFramework } from '../controllers/delete-framework.js';

const router = express.Router();

// POST /admin/add_framework - Upload framework folder with multiple PDFs
router.post('/add_framework', uploadPdf.array('files', 50), addFramework);

// GET /admin/available_frameworks - Get all available frameworks
router.get('/available_frameworks', getAvailableFrameworks);

// DELETE /admin/delete_framework - Delete a framework and its PDFs
router.delete('/delete_framework', deleteFramework);

export default router;


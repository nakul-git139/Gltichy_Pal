import express from 'express';
import { saveProject, getProjects, getProjectById, deleteProject, getStats } from '../controllers/projectController.js';

const router = express.Router();

router.get('/stats', getStats);
router.post('/save', saveProject);
router.get('/', getProjects);
router.get('/:id', getProjectById);
router.delete('/:id', deleteProject);

export default router;

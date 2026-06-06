import express from 'express';
import { generateIdeas, generateBlueprint } from '../controllers/generatorController.js';

const router = express.Router();

router.post('/ideas', generateIdeas);
router.post('/blueprint', generateBlueprint);

export default router;

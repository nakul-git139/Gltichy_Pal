import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB, dbHelper } from './config/db.js';
import { SEED_PROJECTS } from './models/Seeds.js';

// Route Imports
import authRoutes from './routes/auth.js';
import generatorRoutes from './routes/generator.js';
import projectRoutes from './routes/projects.js';

// Load Environment Configuration
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;

// Setup Middleware
app.use(cors({
  origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
  credentials: true
}));
app.use(express.json());

// Main Initialization Task
const initApp = async () => {
  // Connect to Database
  await connectDB();
  
  // Seed dataset for Uniqueness Analyzer
  try {
    await dbHelper.seedProjects(SEED_PROJECTS);
  } catch (err) {
    console.error('Failed to seed projects dataset:', err.message);
  }

  // Health Endpoint
  app.get('/api/health', (req, res) => {
    res.status(200).json({ 
      status: 'OK', 
      message: 'ProjectForge AI Server is running smoothly.',
      mode: process.env.GEMINI_API_KEY ? 'Live AI' : 'Heuristic reasoning (Fallback)'
    });
  });

  // Mount Application Routes
  app.use('/api/auth', authRoutes);
  app.use('/api/generate', generatorRoutes);
  app.use('/api/projects', projectRoutes);

  // Start Server
  app.listen(PORT, () => {
    console.log('\x1b[36m%s\x1b[0m', `🚀 ProjectForge AI Backend Server listening on http://localhost:${PORT}`);
  });
};

initApp();

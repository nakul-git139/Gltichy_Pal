import Project from '../models/Project.js';
import { dbHelper } from '../config/db.js';

export const saveProject = async (req, res) => {
  const { projectData } = req.body;
  const userId = req.body.userId || null; // supports guest saves

  if (!projectData || !projectData.title) {
    return res.status(400).json({ error: 'Missing project data payload.' });
  }

  try {
    const saved = await dbHelper.create(Project, {
      ...projectData,
      userId
    });

    res.status(201).json({
      success: true,
      project: saved
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getProjects = async (req, res) => {
  const userId = req.query.userId || null;
  
  try {
    // Return projects filtered by user (or return guest projects if query is null)
    const projects = await dbHelper.find(Project, { userId });
    res.status(200).json({
      success: true,
      projects
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getProjectById = async (req, res) => {
  const { id } = req.params;
  
  try {
    const project = await dbHelper.findById(Project, id);
    if (!project) {
      return res.status(404).json({ error: 'Project not found.' });
    }
    res.status(200).json({
      success: true,
      project
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const deleteProject = async (req, res) => {
  const { id } = req.params;

  try {
    const deleted = await dbHelper.findByIdAndDelete(Project, id);
    if (!deleted) {
      return res.status(404).json({ error: 'Project not found or already deleted.' });
    }
    res.status(200).json({
      success: true,
      message: 'Project plan deleted successfully.'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getStats = async (req, res) => {
  const userId = req.query.userId || null;

  try {
    const projects = await dbHelper.find(Project, { userId });

    const total = projects.length;
    if (total === 0) {
      return res.status(200).json({
        success: true,
        stats: {
          total: 0,
          domainCounts: {},
          avgFeasibility: 0,
          avgComplexity: 0,
          difficultyCounts: { "Easy": 0, "Medium": 0, "Hard": 0, "Extreme": 0 }
        }
      });
    }

    // 1. Domain aggregation
    const domainCounts = {};
    // 2. Diff counts
    const difficultyCounts = { "Easy": 0, "Medium": 0, "Hard": 0, "Extreme": 0 };
    let totalFeasibility = 0;
    let totalComplexity = 0;

    projects.forEach(p => {
      // Accumulate domains
      if (p.domains && Array.isArray(p.domains)) {
        p.domains.forEach(d => {
          domainCounts[d] = (domainCounts[d] || 0) + 1;
        });
      }

      // Sum scores
      if (p.feasibility) {
        totalFeasibility += p.feasibility.completionProbability || 50;
        totalComplexity += p.feasibility.complexityScore || 50;

        const diff = p.feasibility.difficulty || "Medium";
        if (diff.includes("Easy")) difficultyCounts["Easy"]++;
        else if (diff.includes("Extreme") || diff.includes("Expert")) difficultyCounts["Extreme"]++;
        else if (diff.includes("Hard")) difficultyCounts["Hard"]++;
        else difficultyCounts["Medium"]++;
      }
    });

    res.status(200).json({
      success: true,
      stats: {
        total,
        domainCounts,
        avgFeasibility: Math.round(totalFeasibility / total),
        avgComplexity: Math.round(totalComplexity / total),
        difficultyCounts
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

import { aiService } from '../services/aiService.js';
import { getDomainCompatibility } from '../services/reasoningEngine.js';

export const generateIdeas = async (req, res) => {
  const { domains } = req.body;

  if (!domains || !Array.isArray(domains) || domains.length === 0) {
    return res.status(400).json({ error: 'Please select at least one computer science domain.' });
  }

  try {
    const compatibility = getDomainCompatibility(domains);
    const ideas = await aiService.generateProjectIdeas(domains);

    res.status(200).json({
      success: true,
      compatibility,
      ideas
    });
  } catch (error) {
    console.error("Idea generation controller error:", error);
    res.status(500).json({ error: 'Failed to generate project ideas. Please try again.' });
  }
};

export const generateBlueprint = async (req, res) => {
  const { title, domains, techStack, teamSize, duration, skillLevel } = req.body;

  if (!title || !domains || !techStack || !teamSize || !duration || !skillLevel) {
    return res.status(400).json({ error: 'Missing required project parameters.' });
  }

  try {
    const blueprint = await aiService.generateProjectBlueprint(
      title,
      domains,
      techStack,
      parseInt(teamSize) || 2,
      duration,
      skillLevel
    );

    res.status(200).json({
      success: true,
      blueprint
    });
  } catch (error) {
    console.error("Blueprint generation controller error:", error);
    res.status(500).json({ error: 'Failed to generate project blueprint. Please try again.' });
  }
};

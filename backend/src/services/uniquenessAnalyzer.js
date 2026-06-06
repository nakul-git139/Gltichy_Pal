import { SEED_PROJECTS } from '../models/Seeds.js';
import { dbHelper } from '../config/db.js';

// Calculate the Jaccard similarity of two arrays
const jaccardSimilarity = (arr1, arr2) => {
  const set1 = new Set(arr1.map(s => String(s).toLowerCase()));
  const set2 = new Set(arr2.map(s => String(s).toLowerCase()));
  
  const intersection = new Set([...set1].filter(x => set2.has(x)));
  const union = new Set([...set1, ...set2]);
  
  if (union.size === 0) return 0;
  return intersection.size / union.size;
};

// Simple text token similarity after stripping common stop words
const textOverlap = (title1, title2) => {
  const stopWords = new Set(["a", "an", "the", "and", "or", "but", "with", "for", "to", "in", "on", "at", "by", "of", "system", "app", "application", "platform", "tool", "generator", "engine", "simulator", "framework"]);
  
  const words1 = title1.toLowerCase().replace(/[^\w\s]/g, '').split(/\s+/).filter(w => w && !stopWords.has(w));
  const words2 = title2.toLowerCase().replace(/[^\w\s]/g, '').split(/\s+/).filter(w => w && !stopWords.has(w));

  const set1 = new Set(words1);
  const set2 = new Set(words2);

  const intersection = new Set([...set1].filter(x => set2.has(x)));
  const union = new Set([...set1, ...set2]);

  if (union.size === 0) return 0;
  return intersection.size / union.size;
};

export const analyzeUniqueness = async (title, domains, techStack) => {
  // Try to load any additional custom projects from DB seeds to ensure we match user data as well
  let comparisonPool = SEED_PROJECTS;
  try {
    const dbSeeds = await dbHelper.getSeeds();
    if (dbSeeds && dbSeeds.length > 0) {
      comparisonPool = dbSeeds;
    }
  } catch (err) {
    console.warn("Could not load database seeds for uniqueness check, using static pool:", err.message);
  }

  const results = [];

  comparisonPool.forEach(project => {
    // 1. Domain intersection (weight = 0.4)
    const domainSim = jaccardSimilarity(domains, project.domains);
    
    // 2. Title keywords intersection (weight = 0.4)
    const titleSim = textOverlap(title, project.title);

    // 3. Tech Stack intersection (weight = 0.2)
    const techSim = jaccardSimilarity(techStack, project.techStack || []);

    const overallSimilarity = (domainSim * 0.4) + (titleSim * 0.4) + (techSim * 0.2);
    
    if (overallSimilarity > 0.05) {
      results.push({
        title: project.title,
        similarity: Math.round(overallSimilarity * 100)
      });
    }
  });

  // Sort by highest similarity
  results.sort((a, b) => b.similarity - a.similarity);

  // Highest similarity matching determines uniqueness score
  const maxSimilarity = results.length > 0 ? results[0].similarity : 0;
  const uniquenessScore = Math.max(100 - maxSimilarity, 5); // Uniqueness is 100 - highest similarity, min 5%

  // Generate analytical commentary
  let analysis = "";
  if (uniquenessScore >= 85) {
    analysis = "Highly Unique! This project represents a highly creative intersection of domains with little to no overlap in our dataset. Excellent choice for standing out in hackathons.";
  } else if (uniquenessScore >= 60) {
    analysis = "Moderately Unique. While similar projects exist in our dataset, the chosen tech stack and specific fusion offer a fresh angle. Consider highlighting your specific innovation point.";
  } else {
    analysis = "Low Uniqueness. This project is highly similar to existing models (e.g. " + (results[0] ? results[0].title : "") + "). To stand out, focus on unique feature sets, niche target audiences, or advanced performance metrics.";
  }

  return {
    score: uniquenessScore,
    analysis,
    similarProjects: results.slice(0, 3) // Return top 3 similar projects
  };
};

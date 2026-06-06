// Reasoning Engines for ProjectForge AI

// 1. Domain Similarity & Compatibility Matrix
const DOMAIN_COMPATIBILITY = {
  "Artificial Intelligence": {
    "Machine Learning": 98,
    "Cybersecurity": 80,
    "Computer Networks": 75,
    "Operating Systems": 65,
    "Databases": 85,
    "Blockchain": 70,
    "Computer Graphics": 78,
    "Cloud Computing": 88,
    "IoT": 82,
    "Web Development": 80,
    "AR/VR": 85
  },
  "Cybersecurity": {
    "Computer Networks": 92,
    "Operating Systems": 88,
    "Databases": 80,
    "Blockchain": 85,
    "Cloud Computing": 86,
    "IoT": 78,
    "Web Development": 70,
    "Artificial Intelligence": 80,
    "Machine Learning": 82
  },
  "Blockchain": {
    "Cybersecurity": 85,
    "Databases": 70,
    "Cloud Computing": 75,
    "IoT": 72,
    "Web Development": 80,
    "Computer Networks": 80
  },
  "AR/VR": {
    "Computer Graphics": 95,
    "Cloud Computing": 70,
    "IoT": 65,
    "Web Development": 75,
    "Artificial Intelligence": 85
  },
  "IoT": {
    "Computer Networks": 85,
    "Cloud Computing": 88,
    "Databases": 78,
    "Operating Systems": 72,
    "Artificial Intelligence": 82
  }
};

export const getDomainCompatibility = (domains) => {
  if (!domains || domains.length <= 1) return { score: 100, relation: "N/A - Single Domain" };

  let totalScore = 0;
  let pairs = 0;

  for (let i = 0; i < domains.length; i++) {
    for (let j = i + 1; j < domains.length; j++) {
      const d1 = domains[i];
      const d2 = domains[j];
      let score = 50; // Default baseline compatibility

      if (DOMAIN_COMPATIBILITY[d1] && DOMAIN_COMPATIBILITY[d1][d2] !== undefined) {
        score = DOMAIN_COMPATIBILITY[d1][d2];
      } else if (DOMAIN_COMPATIBILITY[d2] && DOMAIN_COMPATIBILITY[d2][d1] !== undefined) {
        score = DOMAIN_COMPATIBILITY[d2][d1];
      }

      totalScore += score;
      pairs++;
    }
  }

  const averageScore = Math.round(totalScore / pairs);
  let relation = "Moderate Synergy";
  if (averageScore >= 85) relation = "High Synergy (Natural Fit)";
  else if (averageScore < 70) relation = "Low Synergy (Experimental Fusion / High Innovation)";

  return {
    score: averageScore,
    relation
  };
};

// 2. Complexity Prediction Engine
// Predicts complexity score (0-100), difficulty, and estimated completion probability
export const predictComplexity = (domains, techStack, teamSize, duration, skillLevel) => {
  // Base complexity from domains
  let baseComplexity = domains.length * 15; // More domains = more complex
  
  // Tech stack weights
  let techWeight = techStack.length * 4;
  const hardTech = ["solidity", "c++", "rust", "blockchain", "tensorflow", "pytorch", "three.js", "kubernetes", "docker"];
  techStack.forEach(tech => {
    if (hardTech.includes(tech.toLowerCase())) {
      techWeight += 12;
    }
  });

  let rawComplexity = baseComplexity + techWeight;
  let complexityScore = Math.min(Math.max(Math.round(rawComplexity), 20), 98);

  // Time conversion to hours
  let hours = 48; // default for hackathon
  const durStr = String(duration).toLowerCase();
  if (durStr.includes("hour")) {
    hours = parseInt(durStr) || 24;
  } else if (durStr.includes("day")) {
    hours = (parseInt(durStr) || 2) * 24;
  } else if (durStr.includes("week")) {
    hours = (parseInt(durStr) || 1) * 24 * 7;
  }

  // Skill factor: Beginner increases challenge, Advanced reduces it
  let skillFactor = 1.0;
  if (skillLevel === "Beginner") skillFactor = 1.4;
  if (skillLevel === "Advanced") skillFactor = 0.7;

  // Completion probability calculation
  // Base probability: starts high, decreases with complexity, increases with team size and time, decreases with skill challenge
  let teamCapacity = teamSize * hours * 0.8; // Effective developer hours (80% efficiency)
  let requiredEffort = complexityScore * 4.5 * skillFactor;

  let ratio = teamCapacity / requiredEffort;
  let completionProbability = Math.round(Math.min(Math.max(ratio * 55, 10), 95));

  let difficulty = "Medium";
  if (complexityScore >= 80) difficulty = "Expert / Extreme";
  else if (complexityScore >= 60) difficulty = "Hard";
  else if (complexityScore < 40) difficulty = "Easy / Beginner-friendly";

  let riskLevel = "Medium";
  if (completionProbability < 40) riskLevel = "Critical / High Risk";
  else if (completionProbability >= 75) riskLevel = "Low Risk";

  return {
    complexityScore,
    difficulty,
    completionProbability,
    riskLevel
  };
};

// 3. Risk Assessment Engine
export const assessRisks = (domains, techStack, teamSize, duration, skillLevel, complexityScore) => {
  const risks = [];

  // 1. Skill/Experience Risks
  if (skillLevel === "Beginner" && complexityScore > 50) {
    risks.push({
      category: "Skill Risk",
      description: "Team skill level is 'Beginner' but project complexity is rated high. The stack may require advanced concepts like state management, distributed sync, or complex APIs.",
      mitigation: "Reduce scope. Limit the stack to 2 primary frameworks. Use proven, highly documented boilerplate templates.",
      severity: "High"
    });
  }

  // 2. Time Risks
  let hours = 48;
  const durStr = String(duration).toLowerCase();
  if (durStr.includes("hour")) hours = parseInt(durStr) || 24;
  if (hours <= 48 && complexityScore > 70) {
    risks.push({
      category: "Time Risk",
      description: "Short hackathon timeframe limits the ability to implement a full production-ready environment for these domains.",
      mitigation: "Build a high-fidelity frontend prototype. Mock the database endpoints or write simple memory arrays for backend responses. Avoid setting up multi-node servers.",
      severity: "High"
    });
  }

  // 3. Integration/Domain Fusion Risks
  if (domains.includes("Blockchain") && domains.includes("Web Development")) {
    risks.push({
      category: "Integration Risk",
      description: "Connecting smart contracts to web layouts (Web3 RPC latency, gas fee estimations, waller connect states) can take substantial time.",
      mitigation: "Use pre-built libraries like Thirdweb or Wagmi. Run a local Ganache/Anvil node for instant testing.",
      severity: "Medium"
    });
  }
  if (domains.includes("Artificial Intelligence") && domains.includes("IoT")) {
    risks.push({
      category: "Integration Risk",
      description: "Deploying high-latency AI/ML models on low-power IoT microcontrollers requires complex optimization (quantization).",
      mitigation: "Host the ML model on a cloud server/Express endpoint. Use the IoT device strictly as an API client.",
      severity: "High"
    });
  }

  // 4. Resource/Team Size Risks
  if (teamSize === 1 && complexityScore > 60) {
    risks.push({
      category: "Resource Risk",
      description: "Single developer attempting to execute frontend, backend, and specialized domain tasks (like 3D graphics or smart contract testing).",
      mitigation: "Use standard component libraries (e.g. glassmorphism CSS templates). Build a serverless backend or use simple node scripts.",
      severity: "High"
    });
  }

  // General risk fallback if list is empty
  if (risks.length === 0) {
    risks.push({
      category: "Technical Risk",
      description: "API key exposure, dev environment sync across devices, or network connectivity constraints during demo.",
      mitigation: "Store sensitive keys in server `.env` files. Write mock fallback files to run the app entirely local/offline.",
      severity: "Low"
    });
  }

  return risks;
};

// 4. Feature Prioritization (MoSCoW Method)
export const prioritizeFeatures = (coreFeaturesList, completionProbability) => {
  // Dynamic feature cuts based on feasibility
  const prioritized = [];
  const recommendedCuts = [];

  let cutThreshold = 50; // Cut nice-to-haves if probability is < 50%
  let cutShouldThreshold = 35; // Cut should-haves if probability is < 35%

  coreFeaturesList.forEach((feature, idx) => {
    let priority = "Must";
    if (idx === 0 || idx === 1) {
      priority = "Must";
    } else if (idx === 2 || idx === 3) {
      if (completionProbability < cutShouldThreshold) {
        priority = "Cut First";
        recommendedCuts.push({
          feature: feature.title || feature,
          reason: `Time constraints: team capacity is low for hard completion. Recommend removing this feature from the initial MVP.`
        });
      } else {
        priority = "Should";
      }
    } else {
      if (completionProbability < cutThreshold) {
        priority = "Nice to Have (Optional)";
        recommendedCuts.push({
          feature: feature.title || feature,
          reason: `High risk score: feature requires extensive logic or complex graphics. Can be deferred to post-hackathon scope.`
        });
      } else {
        priority = "Nice to Have";
      }
    }

    prioritized.push({
      title: feature.title || feature,
      description: feature.description || `Feature implementation for ${feature.title || feature}`,
      priority
    });
  });

  return {
    features: prioritized,
    cuts: recommendedCuts
  };
};

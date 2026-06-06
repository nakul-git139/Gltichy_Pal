import { GoogleGenerativeAI } from '@google/generative-ai';
import { getDomainCompatibility, predictComplexity, assessRisks, prioritizeFeatures } from './reasoningEngine.js';
import { analyzeUniqueness } from './uniquenessAnalyzer.js';

// Setup Gemini Client
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY; // can use as fallback
  if (!apiKey) return null;
  // GoogleGenerativeAI requires apiKey string directly
  try {
    return new GoogleGenerativeAI(apiKey);
  } catch (err) {
    console.error("Error creating Gemini client:", err.message);
    return null;
  }
};

// ==========================================
// HEURISTIC DYNAMIC FALLBACK BLUEPRINTS
// ==========================================
const DOMAIN_PROJECT_CATALOG = [
  {
    key: "cybersecurity_graphics",
    title: "Cyber Attack Propagation Simulator (CAPS)",
    domains: ["Cybersecurity", "Computer Graphics"],
    description: "An interactive visual simulator displaying how malware and vulnerability exploits spread across a 3D network topology, highlighting node infections and firewall blocks.",
    problemStatement: "Securing modern enterprise networks requires understanding complex attack vectors. Standard log files are hard to parse for non-security staff, leading to slow incident response times.",
    solutionOverview: "CAPS visualizes network architecture in a 3D interface using Three.js. It simulates malware propagation (like worm replication or ransomware encryption) based on node vulnerabilities, allowing administrators to test and visualize defenses in real-time.",
    techStack: ["React", "Express", "Three.js", "MongoDB", "WebSockets"],
    innovationPoints: ["3D visualization of live routing and firewall packets", "Deterministic sandbox virus propagation math", "Interactive threat vector injection console"],
    folderStructure: "caps-app/\n├── backend/\n│   ├── src/\n│   │   ├── config/ (db.js, sockets.js)\n│   │   ├── models/ (Node.js, Vulnerability.js)\n│   │   ├── routes/ (simulation.js)\n│   │   └── server.js\n├── frontend/\n│   ├── src/\n│   │   ├── components/ (Visualizer3D.jsx, ThreatConsole.jsx)\n│   │   └── App.jsx\n│   └── index.html\n└── package.json",
    roadmap: [
      { phase: "Phase 1: Setup & 3D Math", duration: "12 hours", tasks: ["Design 3D node layout", "Implement Socket.io server connection"] },
      { phase: "Phase 2: Simulation Engine", duration: "18 hours", tasks: ["Code contagion formulas", "Implement interactive click-to-attack handlers"] },
      { phase: "Phase 3: Dashboard & Refinement", duration: "18 hours", tasks: ["Integrate analytics charts", "Write PDF risk reporter"] }
    ],
    schemaDesign: [
      {
        collectionName: "NetworkNodes",
        fields: [
          { name: "ipAddress", type: "String", required: true, notes: "Unique identifier of target node" },
          { name: "status", type: "String", required: true, notes: "healthy, infected, vulnerable, patched" },
          { name: "connections", type: "Array", required: false, notes: "Linked IP addresses of connected devices" }
        ],
        relationships: []
      },
      {
        collectionName: "ThreatLogs",
        fields: [
          { name: "nodeId", type: "ObjectId", required: true, notes: "Reference to NetworkNodes" },
          { name: "exploitName", type: "String", required: true, notes: "CVE-202X vulnerability code used" },
          { name: "timestamp", type: "Date", required: true, notes: "Infection timestamp" }
        ],
        relationships: [{ field: "nodeId", refCollection: "NetworkNodes", type: "One-to-Many" }]
      }
    ],
    apiRoutes: [
      { method: "GET", path: "/api/network/topology", description: "Fetch all active network nodes and links", requestBody: "", responsePayload: "{\n  \"nodes\": [{ \"_id\": \"1\", \"ip\": \"192.168.1.1\", \"status\": \"healthy\" }],\n  \"links\": [{ \"source\": \"1\", \"target\": \"2\" }]\n}" },
      { method: "POST", path: "/api/simulation/infect", description: "Trigger infection on a specific node", requestBody: "{\n  \"nodeId\": \"1\",\n  \"vulnerability\": \"CVE-2024-3802\"\n}", responsePayload: "{\n  \"success\": true,\n  \"infectedCount\": 3\n}" }
    ]
  },
  {
    key: "artificial intelligence_computer networks",
    title: "Internet Traffic Digital Twin & Predictor",
    domains: ["Artificial Intelligence", "Computer Networks"],
    description: "A real-time network optimizer using machine learning models to simulate packet distribution, predict upcoming bandwidth bottlenecks, and suggest routing adjustments.",
    problemStatement: "Enterprise networks suffer from traffic congestion due to static routing configurations that do not adapt dynamically to usage shifts.",
    solutionOverview: "This platform simulates a network's topology as a digital twin in a 3D interface. An AI agent analyzes historical traffic trends to predict queue buildup at routers, notifying administrators before failures happen.",
    techStack: ["React", "Node.js", "Python FastAPI", "TensorFlow", "Three.js"],
    innovationPoints: ["Predictive congestion heuristics using neural networks", "3D network queue simulation visualizer", "Automated smart routing configurations"],
    folderStructure: "traffic-twin/\n├── server/\n│   ├── controllers/ (trafficController.js)\n│   └── server.js\n├── ai-service/\n│   ├── predictor.py\n│   └── requirements.txt\n├── client/\n│   └── src/ (components/Visualizer.jsx, App.jsx)\n└── package.json",
    roadmap: [
      { phase: "Phase 1: Traffic Simulator", duration: "16 hours", tasks: ["Set up express server with socket endpoints", "Write random packet traffic generator"] },
      { phase: "Phase 2: AI Integration", duration: "16 hours", tasks: ["Build Python neural network model", "Integrate Flask/FastAPI REST wrapper"] },
      { phase: "Phase 3: UI Dashboard", duration: "16 hours", tasks: ["Develop Three.js layout with glowing traffic flows", "Polish analytics and recommendations card"] }
    ],
    schemaDesign: [
      {
        collectionName: "Routers",
        fields: [
          { name: "name", type: "String", required: true, notes: "Router hostname" },
          { name: "currentLoad", type: "Number", required: true, notes: "Bandwidth usage (Mbps)" },
          { name: "capacity", type: "Number", required: true, notes: "Maximum capacity (Mbps)" }
        ],
        relationships: []
      },
      {
        collectionName: "TrafficMetrics",
        fields: [
          { name: "routerId", type: "ObjectId", required: true, notes: "Linked router" },
          { name: "lossRate", type: "Number", required: true, notes: "Packet loss percentage" },
          { name: "timestamp", type: "Date", required: true, notes: "Collection time" }
        ],
        relationships: [{ field: "routerId", refCollection: "Routers", type: "One-to-Many" }]
      }
    ],
    apiRoutes: [
      { method: "GET", path: "/api/traffic/forecast", description: "Get predicted network load for the next 60 minutes", requestBody: "", responsePayload: "{\n  \"predictions\": [{ \"routerId\": \"r1\", \"predictedLoad\": 850, \"status\": \"high-risk\" }]\n}" },
      { method: "POST", path: "/api/routing/optimize", description: "Apply AI routing adjustments to ease bandwidth", requestBody: "{\n  \"congestedRouterId\": \"r1\"\n}", responsePayload: "{\n  \"status\": \"re-routed\",\n  \"newPath\": [\"r1\", \"r4\", \"r3\"]\n}" }
    ]
  }
];

// Fallback logic to generate custom text if no specific catalog match is found
const generateDynamicMockProject = (domains, techStack) => {
  const d1 = domains[0] || "Software Development";
  const d2 = domains[1] || "Cloud Computing";
  
  const title = `${d1} + ${d2} Synergy Core Engine`;
  const description = `An advanced platform designed to leverage the fusion of ${d1} and ${d2} to automate planning, optimize computational throughput, and visualizes architectures.`;
  
  return {
    title,
    domains,
    techStack: techStack.length > 0 ? techStack : ["React", "Express", "MongoDB", "Three.js"],
    description,
    problemStatement: `Developers and architects find it difficult to combine ${d1} workflows with the strict structural boundaries of ${d2}, resulting in integration lag.`,
    solutionOverview: `This system provides an automated pipeline that connects the workflows of ${d1} directly to the infrastructure requirements of ${d2}, showing all connections inside an interactive 3D layout.`,
    innovationPoints: [
      `Seamless programmatic bridge between ${d1} APIs and ${d2} frameworks.`,
      `Dynamic monitoring of data streams mapped directly in a 3D interface.`,
      `Advanced predictive scheduling algorithm minimizing server overhead.`
    ],
    folderStructure: "project-root/\n├── backend/\n│   ├── src/\n│   │   ├── config/ (db.js)\n│   │   ├── controllers/\n│   │   ├── routes/\n│   │   └── server.js\n├── frontend/\n│   ├── src/\n│   │   ├── components/ (Visualizer3D.jsx)\n│   │   └── App.jsx\n│   └── index.html\n└── package.json",
    roadmap: [
      { phase: "Phase 1: Prototype Core API", duration: "12 hours", tasks: ["Set up database connections", "Code Express controller paths"] },
      { phase: "Phase 2: Add Visualizer Canvas", duration: "18 hours", tasks: ["Create Three.js workspace", "Bind API endpoints to 3D graph coordinates"] },
      { phase: "Phase 3: Integration & Polish", duration: "18 hours", tasks: ["Deploy user session saving", "Refine glassmorphism dashboard aesthetics"] }
    ],
    schemaDesign: [
      {
        collectionName: "Users",
        fields: [
          { name: "username", type: "String", required: true, notes: "Unique username" },
          { name: "email", type: "String", required: true, notes: "Primary email address" }
        ],
        relationships: []
      },
      {
        collectionName: "DataStreams",
        fields: [
          { name: "streamName", type: "String", required: true, notes: "Data channel identifier" },
          { name: "frequency", type: "Number", required: true, notes: "Data updates per minute" },
          { name: "status", type: "String", required: true, notes: "active, inactive, warning" }
        ],
        relationships: []
      }
    ],
    apiRoutes: [
      { method: "GET", path: "/api/streams", description: "Get active data channels", requestBody: "", responsePayload: "{\n  \"streams\": [{ \"id\": \"s1\", \"name\": \"Core Analytics\", \"status\": \"active\" }]\n}" },
      { method: "POST", path: "/api/streams/create", description: "Provision a new data channel", requestBody: "{\n  \"name\": \"IoT Hub Telemetry\",\n  \"frequency\": 30\n}", responsePayload: "{\n  \"success\": true,\n  \"streamId\": \"s2\"\n}" }
    ]
  };
};

export const aiService = {
  // Generate a list of project ideas combining domains
  generateProjectIdeas: async (domains) => {
    const gemini = getGeminiClient();

    if (gemini) {
      try {
        console.log("Generating ideas using Google Gemini API...");
        const model = gemini.getGenerativeModel({ model: "gemini-1.5-flash" });
        
        const prompt = `You are a computer science professor and hackathon mentor. 
Generate 3 innovative, unique project ideas that combine the following computer science domains: ${domains.join(', ')}.
Your response MUST be valid JSON conforming strictly to this structure:
{
  "ideas": [
    {
      "title": "Project Title",
      "description": "Short, catchy, high-impact description of how the project combines the domains.",
      "techStack": ["React", "Express", "etc."]
    }
  ]
}`;

        const response = await model.generateContent({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: "application/json"
          }
        });
        
        const text = response.response.text();
        return JSON.parse(text).ideas;
      } catch (err) {
        console.error("Gemini API Idea Generation failed, using Mock Fallback:", err.message);
      }
    }

    // Heuristic mock fallbacks if API offline
    const matched = DOMAIN_PROJECT_CATALOG.filter(proj => 
      proj.domains.some(d => domains.includes(d))
    );

    if (matched.length > 0) {
      return matched.map(m => ({
        title: m.title,
        description: m.description,
        techStack: m.techStack
      }));
    }

    // Dynamic mock builder
    const dynamicProj = generateDynamicMockProject(domains, []);
    return [
      {
        title: dynamicProj.title,
        description: dynamicProj.description,
        techStack: dynamicProj.techStack
      },
      {
        title: `Secured Decentralized ${domains[0] || 'Domain'} Network`,
        description: `A system built to enforce cryptographic proof and high-availability endpoints for ${domains[0] || 'Domain'} frameworks.`,
        techStack: ["React", "Web3", "Express", "Cryptography"]
      },
      {
        title: `Visual Analytics Twin for ${domains.join(' & ')}`,
        description: `Tracks live data pipelines and provides interactive 3D visualizations for analysis.`,
        techStack: ["React", "Three.js", "Node.js", "D3"]
      }
    ];
  },

  // Generate complete project blueprint including schema, APIs, tasks, and pitch
  generateProjectBlueprint: async (title, domains, techStack, teamSize, duration, skillLevel) => {
    // 1. Calculate offline stats
    const compatibility = getDomainCompatibility(domains);
    const { complexityScore, difficulty, completionProbability, riskLevel } = predictComplexity(domains, techStack, teamSize, duration, skillLevel);
    const risks = assessRisks(domains, techStack, teamSize, duration, skillLevel, complexityScore);
    const uniqueness = await analyzeUniqueness(title, domains, techStack);

    // 2. Fetch/Build content details
    let details = null;
    const gemini = getGeminiClient();

    if (gemini) {
      try {
        console.log("Generating full blueprint details using Google Gemini API...");
        const model = gemini.getGenerativeModel({ model: "gemini-1.5-flash" });
        
        const prompt = `You are a Project Architect and Hackathon Mentor.
Generate a complete, production-grade project blueprint for a project titled "${title}" combining CS domains: ${domains.join(', ')} using tech stack: ${techStack.join(', ')}.
Constraints: Team size: ${teamSize}, Duration: ${duration}, Skill level: ${skillLevel}.

Provide details in a strict JSON format matching this EXACT structure:
{
  "problemStatement": "Detailed problem description.",
  "solutionOverview": "How this solution resolves the problem using the chosen domains.",
  "coreFeatures": [
    { "title": "Feature Name", "description": "Detailed explanation." }
  ],
  "futureFeatures": ["Feature 1", "Feature 2"],
  "innovationPoints": ["Point 1", "Point 2"],
  "folderStructure": "Text tree representation of the code folder structure.",
  "roadmap": [
    { "phase": "Phase title", "duration": "Duration (e.g. 12 hours)", "tasks": ["Task 1", "Task 2"] }
  ],
  "schemaDesign": [
    {
      "collectionName": "CollectionName",
      "fields": [
        { "name": "field_name", "type": "String", "required": true, "notes": "Description of field usage" }
      ],
      "relationships": [
        { "field": "field_name", "refCollection": "OtherCollection", "type": "One-to-Many" }
      ]
    }
  ],
  "apiRoutes": [
    { "method": "GET/POST/PUT/DELETE", "path": "/api/route", "description": "Details", "requestBody": "JSON format or empty", "responsePayload": "JSON format response example" }
  ],
  "tasks": [
    { "id": "t1", "title": "Setup repository", "assignee": "Alice/Bob/Charlie/David (Must distribute evenly)", "estimatedHours": 2, "priority": "High/Medium/Low", "status": "To Do", "dependencies": [] }
  ],
  "pitch": {
    "problem": "One liner problem description.",
    "solution": "One liner solution description.",
    "innovation": "Core innovation point.",
    "technicalArchitecture": "Quick breakdown of frontend, backend, database and APIs.",
    "impact": "Social/technical benefit.",
    "futureScope": "Commercialization or scalability plans.",
    "elevatorPitch": "30 second speech explaining why this project wins.",
    "demoScript": [
      { "step": "Step 1", "action": "Click login and view dashboard", "narration": "Welcome the judges..." }
    ],
    "qa": [
      { "question": "Typical Judge Question", "answer": "Detailed technical defense." }
    ]
  }
}`;

        const response = await model.generateContent({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: "application/json"
          }
        });
        
        details = JSON.parse(response.response.text());
      } catch (err) {
        console.error("Gemini full blueprint generation failed, using Mock Fallback:", err.message);
      }
    }

    // Heuristic mock fallbacks if API failed or offline
    if (!details) {
      // Find matches in catalog
      const catalogMatch = DOMAIN_PROJECT_CATALOG.find(
        m => m.title.toLowerCase() === title.toLowerCase() || 
             m.domains.every(d => domains.includes(d))
      );

      if (catalogMatch) {
        details = { ...catalogMatch };
      } else {
        // Fallback to dynamic template builder
        details = generateDynamicMockProject(domains, techStack);
      }

      // Add default team tasks distribution (Alice, Bob, Charlie, David)
      // Alice = React / Frontend, Bob = Backend, Charlie = MongoDB / DB, David = AI / Specialized
      const assignees = ["Alice", "Bob", "Charlie", "David"];
      // Adjust assignees based on actual team size
      const activeAssignees = assignees.slice(0, Math.min(teamSize, 4));

      const mockTasks = [
        {
          id: "t1",
          title: "Initialize Project Repo & Theme Setup",
          assignee: activeAssignees[0],
          estimatedHours: 2,
          priority: "High",
          status: "To Do",
          dependencies: []
        },
        {
          id: "t2",
          title: "Develop Express API Server & DB Config",
          assignee: activeAssignees[1] || activeAssignees[0],
          estimatedHours: 4,
          priority: "High",
          status: "To Do",
          dependencies: ["t1"]
        },
        {
          id: "t3",
          title: "Implement Database Schema Collections & Seeds",
          assignee: activeAssignees[2] || activeAssignees[0],
          estimatedHours: 3,
          priority: "Medium",
          status: "To Do",
          dependencies: ["t2"]
        },
        {
          id: "t4",
          title: "Build Three.js Interactive Architecture Graph",
          assignee: activeAssignees[3] || activeAssignees[0],
          estimatedHours: 8,
          priority: "High",
          status: "To Do",
          dependencies: ["t1"]
        },
        {
          id: "t5",
          title: "Connect Frontend Components with Express APIs",
          assignee: activeAssignees[0],
          estimatedHours: 5,
          priority: "High",
          status: "To Do",
          dependencies: ["t2", "t3"]
        },
        {
          id: "t6",
          title: "Integrate Presentation Pitch deck & Demo Script",
          assignee: activeAssignees[activeAssignees.length - 1],
          estimatedHours: 3,
          priority: "Low",
          status: "To Do",
          dependencies: ["t5"]
        }
      ];

      details.tasks = mockTasks;

      // Add Default Pitch deck info if not present
      details.pitch = {
        problem: details.problemStatement.slice(0, 100) + "...",
        solution: details.solutionOverview.slice(0, 100) + "...",
        innovation: details.innovationPoints[0] || "Advanced domain integration",
        technicalArchitecture: `Express web server routing requests to MongoDB, visualized through a Three.js canvas.`,
        impact: "Reduces implementation overhead, enables developers to pivot, and supports educational code structures.",
        futureScope: "Incorporate live agent execution, enabling code to be compiled and pushed directly to production clouds.",
        elevatorPitch: `Good afternoon judges. We present ${title}. Built to solve the disconnect between modern ${domains.join(' and ')} frameworks, this app enables users to seamlessly plan, structure, and inspect architectures in 3D in just minutes. It's time to build better, faster.`,
        demoScript: [
          { step: "Step 1", action: "Load home dashboard", narration: "First we land on the futuristic dark layout..." },
          { step: "Step 2", action: "Open Three.js architecture workspace", narration: "Here we can inspect the virtual system nodes in 3D..." },
          { step: "Step 3", action: "Submit schema tests", narration: "Watch the queries flow in real-time..." }
        ],
        qa: [
          { question: "How does the complexity prediction ensure accuracy?", answer: "We leverage statistical ratios between team availability hours and hard technology coefficients, tuned through previous hackathon completions." }
        ]
      };
    }

    // 3. Apply MoSCoW prioritization based on completion probability
    const featureAllocation = prioritizeFeatures(details.coreFeatures || [], completionProbability);

    // Assemble final Project Object
    return {
      title,
      domains,
      techStack,
      teamSize,
      duration,
      skillLevel,
      feasibility: {
        difficulty,
        riskLevel,
        completionProbability,
        complexityScore,
        recommendedCuts: featureAllocation.cuts,
        risks
      },
      uniqueness,
      blueprint: {
        problemStatement: details.problemStatement,
        solutionOverview: details.solutionOverview,
        coreFeatures: featureAllocation.features,
        futureFeatures: details.futureFeatures || ["Real-time collaborative editing", "One-click deployment script generation"],
        innovationPoints: details.innovationPoints,
        folderStructure: details.folderStructure,
        roadmap: details.roadmap
      },
      schemaDesign: details.schemaDesign,
      apiRoutes: details.apiRoutes,
      tasks: details.tasks,
      pitch: details.pitch
    };
  }
};
export default aiService;

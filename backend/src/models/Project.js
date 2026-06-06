import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  title: {
    type: String,
    required: true
  },
  domains: [{
    type: String
  }],
  techStack: [{
    type: String
  }],
  teamSize: {
    type: Number,
    required: true
  },
  duration: {
    type: String, // e.g. "48 hours", "2 weeks"
    required: true
  },
  skillLevel: {
    type: String, // e.g. "Beginner", "Intermediate", "Advanced"
    required: true
  },
  feasibility: {
    difficulty: String,
    riskLevel: String,
    completionProbability: Number, // 0 to 100
    complexityScore: Number, // 0 to 100
    recommendedCuts: [{
      feature: String,
      reason: String
    }],
    risks: [{
      category: String, // Technical, Time, Integration, Skill
      description: String,
      mitigation: String,
      severity: String // High, Medium, Low
    }]
  },
  uniqueness: {
    score: Number, // 0 to 100
    analysis: String,
    similarProjects: [{
      title: String,
      similarity: Number
    }]
  },
  blueprint: {
    problemStatement: String,
    solutionOverview: String,
    coreFeatures: [{
      title: String,
      description: String,
      priority: String // Must, Should, Could, Won't
    }],
    futureFeatures: [String],
    innovationPoints: [String],
    folderStructure: String, // representation of folders
    roadmap: [{
      phase: String,
      duration: String,
      tasks: [String]
    }]
  },
  schemaDesign: [{
    collectionName: String,
    fields: [{
      name: String,
      type: String,
      required: Boolean,
      notes: String
    }],
    relationships: [{
      field: String,
      refCollection: String,
      type: String // One-to-One, One-to-Many, Many-to-Many
    }]
  }],
  apiRoutes: [{
    method: {
      type: String, // GET, POST, PUT, DELETE
      required: true
    },
    path: String,
    description: String,
    requestBody: String, // JSON payload example
    responsePayload: String // JSON response example
  }],
  tasks: [{
    id: String,
    title: String,
    assignee: String, // Alice, Bob, Charlie, David
    estimatedHours: Number,
    priority: {
      type: String, // High, Medium, Low
      default: 'Medium'
    },
    status: {
      type: String, // To Do, In Progress, Review, Done
      default: 'To Do'
    },
    dependencies: [String] // List of task IDs
  }],
  pitch: {
    problem: String,
    solution: String,
    innovation: String,
    technicalArchitecture: String,
    impact: String,
    futureScope: String,
    elevatorPitch: String,
    demoScript: [{
      step: String,
      action: String,
      narration: String
    }],
    qa: [{
      question: String,
      answer: String
    }]
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

export default mongoose.models.Project || mongoose.model('Project', projectSchema);

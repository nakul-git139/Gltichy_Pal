import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MOCK_DB_FILE = path.join(__dirname, '../../data/db.json');

export let isMockDb = false;

// Initialize mock DB file if it doesn't exist
const initMockDb = () => {
  const dir = path.dirname(MOCK_DB_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(MOCK_DB_FILE)) {
    fs.writeFileSync(MOCK_DB_FILE, JSON.stringify({
      users: [],
      projects: [],
      seeds: [] // preloaded projects
    }, null, 2));
  }
};

export const connectDB = async () => {
  const mongoURI = process.env.MONGODB_URI;
  if (!mongoURI) {
    console.warn('\x1b[33m%s\x1b[0m', '⚠️  No MONGODB_URI environment variable found. Falling back to local JSON database.');
    isMockDb = true;
    initMockDb();
    return;
  }

  try {
    mongoose.set('strictQuery', false);
    await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 3000 // 3 seconds timeout
    });
    console.log('\x1b[32m%s\x1b[0m', '✅ MongoDB Connected Successfully!');
  } catch (error) {
    console.error('\x1b[31m%s\x1b[0m', `❌ MongoDB Connection Failed: ${error.message}`);
    console.warn('\x1b[33m%s\x1b[0m', '⚠️  Falling back to local JSON database.');
    isMockDb = true;
    initMockDb();
  }
};

// JSON database operations helper
const readMockData = () => {
  initMockDb();
  const raw = fs.readFileSync(MOCK_DB_FILE, 'utf-8');
  return JSON.parse(raw);
};

const writeMockData = (data) => {
  fs.writeFileSync(MOCK_DB_FILE, JSON.stringify(data, null, 2));
};

export const dbHelper = {
  find: async (Model, query = {}) => {
    if (!isMockDb && mongoose.connection.readyState === 1) {
      return await Model.find(query).sort({ createdAt: -1 });
    }

    const data = readMockData();
    const collectionName = Model.modelName.toLowerCase() + 's';
    let results = data[collectionName] || [];

    // Basic filtering support
    if (Object.keys(query).length > 0) {
      results = results.filter(item => {
        return Object.entries(query).every(([key, val]) => {
          if (val === null || val === undefined) return item[key] === null || item[key] === undefined;
          return String(item[key]) === String(val);
        });
      });
    }

    // Sort by createdAt descending (newest first)
    return results.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  },

  findById: async (Model, id) => {
    if (!isMockDb && mongoose.connection.readyState === 1) {
      return await Model.findById(id);
    }

    const data = readMockData();
    const collectionName = Model.modelName.toLowerCase() + 's';
    const list = data[collectionName] || [];
    return list.find(item => String(item._id) === String(id)) || null;
  },

  create: async (Model, documentData) => {
    if (!isMockDb && mongoose.connection.readyState === 1) {
      const doc = new Model(documentData);
      return await doc.save();
    }

    const data = readMockData();
    const collectionName = Model.modelName.toLowerCase() + 's';
    if (!data[collectionName]) data[collectionName] = [];

    const newDoc = {
      _id: new mongoose.Types.ObjectId().toString(),
      createdAt: new Date().toISOString(),
      ...documentData
    };

    data[collectionName].push(newDoc);
    writeMockData(data);
    return newDoc;
  },

  findByIdAndUpdate: async (Model, id, updateData) => {
    if (!isMockDb && mongoose.connection.readyState === 1) {
      return await Model.findByIdAndUpdate(id, updateData, { new: true });
    }

    const data = readMockData();
    const collectionName = Model.modelName.toLowerCase() + 's';
    const list = data[collectionName] || [];
    const index = list.findIndex(item => String(item._id) === String(id));

    if (index === -1) return null;

    list[index] = {
      ...list[index],
      ...updateData,
      updatedAt: new Date().toISOString()
    };

    data[collectionName] = list;
    writeMockData(data);
    return list[index];
  },

  findByIdAndDelete: async (Model, id) => {
    if (!isMockDb && mongoose.connection.readyState === 1) {
      return await Model.findByIdAndDelete(id);
    }

    const data = readMockData();
    const collectionName = Model.modelName.toLowerCase() + 's';
    const list = data[collectionName] || [];
    const index = list.findIndex(item => String(item._id) === String(id));

    if (index === -1) return null;

    const deleted = list.splice(index, 1)[0];
    data[collectionName] = list;
    writeMockData(data);
    return deleted;
  },

  // Custom helper to seed initial projects for similarity check
  seedProjects: async (seedProjectsList) => {
    if (!isMockDb && mongoose.connection.readyState === 1) {
      // Seed Mongoose
      const count = await ModelSeed.countDocuments();
      if (count === 0) {
        await ModelSeed.insertMany(seedProjectsList);
        console.log('🌱 Database seeded with preloaded projects for Uniqueness Analyzer.');
      }
      return;
    }

    // Seed mock JSON database
    const data = readMockData();
    if (!data.seeds || data.seeds.length === 0) {
      data.seeds = seedProjectsList.map((proj, idx) => ({
        _id: `seed_${idx + 1}`,
        title: proj.title,
        domains: proj.domains,
        techStack: proj.techStack,
        complexityScore: proj.complexityScore,
        createdAt: new Date().toISOString()
      }));
      writeMockData(data);
      console.log('🌱 Mock database seeded with preloaded projects for Uniqueness Analyzer.');
    }
  },

  getSeeds: async () => {
    if (!isMockDb && mongoose.connection.readyState === 1) {
      return await ModelSeed.find({});
    }
    const data = readMockData();
    return data.seeds || [];
  }
};

// Tiny helper seed model for Mongoose
const seedSchema = new mongoose.Schema({
  title: String,
  domains: [String],
  techStack: [String],
  complexityScore: Number
});
const ModelSeed = mongoose.models.Seed || mongoose.model('Seed', seedSchema);

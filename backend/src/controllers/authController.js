import crypto from 'crypto';
import User from '../models/User.js';
import { dbHelper } from '../config/db.js';

const hashPassword = (password) => {
  return crypto.createHash('sha256').update(password).digest('hex');
};

export const register = async (req, res) => {
  const { username, password } = req.body;
  
  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required.' });
  }

  try {
    const existing = await dbHelper.find(User, { username });
    if (existing && existing.length > 0) {
      return res.status(400).json({ error: 'Username already exists.' });
    }

    const hashedPassword = hashPassword(password);
    const newUser = await dbHelper.create(User, {
      username,
      password: hashedPassword
    });

    res.status(201).json({
      success: true,
      user: {
        id: newUser._id,
        username: newUser.username
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const login = async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required.' });
  }

  try {
    const users = await dbHelper.find(User, { username });
    const user = users[0];
    
    if (!user || user.password !== hashPassword(password)) {
      return res.status(401).json({ error: 'Invalid username or password.' });
    }

    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        username: user.username
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

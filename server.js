import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';
import path from 'path';
import { fileURLToPath } from 'url';
import { initDB, Project, Message } from './db.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret_key';
const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'admin';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';

// Middleware
app.use(cors());
app.use(express.json());

// Initialize DB connection
initDB();

// Authentication Middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access denied. Token missing.' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token.' });
    }
    if (user.username !== ADMIN_USERNAME) {
      return res.status(403).json({ error: 'Unauthorized user.' });
    }
    req.user = user;
    next();
  });
};

// --- AUTHENTICATION ENDPOINTS ---

// Admin Login
app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;

  if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
    const token = jwt.sign({ username }, JWT_SECRET, { expiresIn: '24h' });
    return res.json({ token });
  }

  return res.status(401).json({ error: 'Invalid credentials. Access denied.' });
});

// Verify Token
app.get('/api/auth/verify', authenticateToken, (req, res) => {
  res.json({ valid: true, username: req.user.username });
});

// --- PROJECTS ENDPOINTS (CRUD) ---

// Get all projects (Public)
app.get('/api/projects', async (req, res) => {
  try {
    const projects = await Project.findAll({
      order: [['createdAt', 'DESC']],
    });
    res.json(projects);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch projects.' });
  }
});

// Create a project (Admin)
app.post('/api/projects', authenticateToken, async (req, res) => {
  try {
    const { title, description, category, techStack, githubUrl, liveUrl, imageUrl, featured } = req.body;
    
    if (!title || !description || !category || !techStack) {
      return res.status(400).json({ error: 'Required fields: title, description, category, techStack' });
    }

    const newProject = await Project.create({
      title,
      description,
      category,
      techStack,
      githubUrl,
      liveUrl,
      imageUrl: imageUrl || 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80',
      featured: featured || false,
    });

    res.status(201).json(newProject);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create project.' });
  }
});

// Update a project (Admin)
app.put('/api/projects/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, category, techStack, githubUrl, liveUrl, imageUrl, featured } = req.body;

    const project = await Project.findByPk(id);
    if (!project) {
      return res.status(404).json({ error: 'Project not found.' });
    }

    await project.update({
      title: title !== undefined ? title : project.title,
      description: description !== undefined ? description : project.description,
      category: category !== undefined ? category : project.category,
      techStack: techStack !== undefined ? techStack : project.techStack,
      githubUrl: githubUrl !== undefined ? githubUrl : project.githubUrl,
      liveUrl: liveUrl !== undefined ? liveUrl : project.liveUrl,
      imageUrl: imageUrl !== undefined ? imageUrl : project.imageUrl,
      featured: featured !== undefined ? featured : project.featured,
    });

    res.json(project);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update project.' });
  }
});

// Delete a project (Admin)
app.delete('/api/projects/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const project = await Project.findByPk(id);

    if (!project) {
      return res.status(404).json({ error: 'Project not found.' });
    }

    await project.destroy();
    res.json({ message: 'Project successfully deleted.' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete project.' });
  }
});

// --- MESSAGES ENDPOINTS ---

// Send a contact message (Public)
app.post('/api/messages', async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    if (!name || !email || !subject || !message) {
      return res.status(400).json({ error: 'All fields are required (name, email, subject, message).' });
    }

    const newMessage = await Message.create({
      name,
      email,
      subject,
      message,
    });

    res.status(201).json({ success: true, message: 'Message sent successfully.', data: newMessage });
  } catch (error) {
    res.status(500).json({ error: 'Failed to send message.' });
  }
});

// Get all contact messages (Admin)
app.get('/api/messages', authenticateToken, async (req, res) => {
  try {
    const messages = await Message.findAll({
      order: [['createdAt', 'DESC']],
    });
    res.json(messages);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch messages.' });
  }
});

// Mark message as read/unread (Admin)
app.put('/api/messages/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { read } = req.body;

    const message = await Message.findByPk(id);
    if (!message) {
      return res.status(404).json({ error: 'Message not found.' });
    }

    await message.update({ read: read !== undefined ? read : message.read });
    res.json(message);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update message.' });
  }
});

// Delete a message (Admin)
app.delete('/api/messages/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const message = await Message.findByPk(id);

    if (!message) {
      return res.status(404).json({ error: 'Message not found.' });
    }

    await message.destroy();
    res.json({ message: 'Message successfully deleted.' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete message.' });
  }
});

// --- CLIENT STATIC FILE SERVING ---

// Serve static assets from built frontend
app.use(express.static(path.join(__dirname, 'dist')));

// SPA route fallback - serve index.html for unknown frontend routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server is running in ${process.env.NODE_ENV || 'production'} mode on http://localhost:${PORT}`);
});

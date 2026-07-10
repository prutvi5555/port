import { Sequelize, DataTypes } from 'sequelize';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize Sequelize with SQLite
const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: path.join(__dirname, 'portfolio.sqlite'),
  logging: false, // Set to console.log to see SQL queries
});

// Define Project Model
export const Project = sequelize.define('Project', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  category: {
    type: DataTypes.STRING,
    allowNull: false, // e.g. 'Frontend', 'Backend', 'Full Stack'
  },
  techStack: {
    type: DataTypes.STRING, // Comma-separated list e.g. "React, Node.js, Express"
    allowNull: false,
  },
  githubUrl: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  liveUrl: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  imageUrl: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  featured: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  }
});

// Define Message Model
export const Message = sequelize.define('Message', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      isEmail: true,
    },
  },
  subject: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  message: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  read: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  }
});

// Seed Initial Projects
const seedProjects = async () => {
  const count = await Project.count();
  if (count === 0) {
    await Project.bulkCreate([
      {
        title: 'AuraCommerce',
        description: 'A premium full-stack e-commerce marketplace featuring glassmorphism design, real-time inventory management, a secure Stripe-integrated checkout system, and a comprehensive admin inventory dashboard.',
        category: 'Full Stack',
        techStack: 'React, Node.js, Express, Sequelize, SQLite, Redux',
        githubUrl: 'https://github.com/example/auracommerce',
        liveUrl: 'https://auracommerce.example.com',
        imageUrl: 'https://images.unsplash.com/photo-1557821552-17105176677c?auto=format&fit=crop&w=800&q=80',
        featured: true,
      },
      {
        title: 'GlassyWeather',
        description: 'A gorgeous weather application utilizing visual glassmorphism effects, dynamic CSS animations reflecting current conditions, auto-location detection, and hourly/daily forecast data from the OpenWeather API.',
        category: 'Frontend',
        techStack: 'HTML5, CSS3 (Vanilla), JavaScript (ES6+), OpenWeather API',
        githubUrl: 'https://github.com/example/glassyweather',
        liveUrl: 'https://glassyweather.example.com',
        imageUrl: 'https://images.unsplash.com/photo-1504608524841-42fe6f032b4b?auto=format&fit=crop&w=800&q=80',
        featured: true,
      },
      {
        title: 'DevFlow Backend REST API',
        description: 'A robust and scalable backend RESTful service supporting user registration, authentication (JWT), secure query execution, caching with Redis, detailed endpoint rate-limiting, and Swagger documentation.',
        category: 'Backend',
        techStack: 'Node.js, Express, PostgreSQL, Redis, JWT, Swagger',
        githubUrl: 'https://github.com/example/devflow-api',
        liveUrl: 'https://api.devflow.example.com',
        imageUrl: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80',
        featured: false,
      },
      {
        title: 'TaskSync Workspace',
        description: 'A real-time workspace collaboration tool utilizing WebSockets to sync board layouts, task cards, and collaborative text document editing across multiple connected team members simultaneously.',
        category: 'Full Stack',
        techStack: 'React, TailwindCSS, Express, Socket.io, Node.js, MongoDB',
        githubUrl: 'https://github.com/example/tasksync',
        liveUrl: 'https://tasksync.example.com',
        imageUrl: 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=800&q=80',
        featured: true,
      }
    ]);
    console.log('Database seeded with initial portfolio projects!');
  }
};

// Database Initialization
export const initDB = async () => {
  try {
    await sequelize.authenticate();
    console.log('Database connection established successfully.');
    
    // Sync tables
    await sequelize.sync({ alter: true });
    console.log('Database tables synchronized.');
    
    // Seed database
    await seedProjects();
  } catch (error) {
    console.error('Unable to connect to the database:', error);
  }
};

export default sequelize;

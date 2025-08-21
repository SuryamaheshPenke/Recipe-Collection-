const express = require('express');
const { MongoClient } = require('mongodb');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/recipes_db';

let db;

// Middleware
app.use(cors());
app.use(express.json());

// Connect to MongoDB
MongoClient.connect(MONGODB_URI)
  .then(client => {
    console.log('Connected to MongoDB');
    db = client.db('recipes_db');
  })
  .catch(error => console.error('MongoDB connection error:', error));

// Helper function to build search query
function buildSearchQuery(queryParams) {
  const query = {};
  
  // Title search (partial match, case-insensitive)
  if (queryParams.title) {
    query.title = { $regex: queryParams.title, $options: 'i' };
  }
  
  // Cuisine search (exact match, case-insensitive)
  if (queryParams.cuisine) {
    query.cuisine = { $regex: `^${queryParams.cuisine}$`, $options: 'i' };
  }
  
  // Numeric filters
  ['rating', 'total_time', 'prep_time', 'cook_time'].forEach(field => {
    if (queryParams[field]) {
      const value = queryParams[field];
      if (value.startsWith('>=')) {
        query[field] = { $gte: parseFloat(value.slice(2)) };
      } else if (value.startsWith('<=')) {
        query[field] = { $lte: parseFloat(value.slice(2)) };
      } else if (value.startsWith('=')) {
        query[field] = parseFloat(value.slice(1));
      } else {
        // Default to exact match for plain numbers
        query[field] = parseFloat(value);
      }
    }
  });
  
  // Calories filter (nested in nutrients)
  if (queryParams.calories) {
    const value = queryParams.calories;
    if (value.startsWith('>=')) {
      query['nutrients.calories'] = { $gte: parseFloat(value.slice(2)) };
    } else if (value.startsWith('<=')) {
      query['nutrients.calories'] = { $lte: parseFloat(value.slice(2)) };
    } else if (value.startsWith('=')) {
      query['nutrients.calories'] = parseFloat(value.slice(1));
    } else {
      query['nutrients.calories'] = parseFloat(value);
    }
  }
  
  return query;
}

// API Routes

// Get all recipes (paginated and sorted by rating)
app.get('/api/recipes', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    
    // Validate pagination parameters
    if (page < 1 || limit < 1 || limit > 100) {
      return res.status(400).json({ error: 'Invalid pagination parameters' });
    }
    
    const recipes = await db.collection('recipes')
      .find()
      .sort({ rating: -1 })
      .skip(skip)
      .limit(limit)
      .toArray();
    
    const total = await db.collection('recipes').countDocuments();
    
    res.json({
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      data: recipes
    });
  } catch (error) {
    console.error('Error fetching recipes:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Search recipes
app.get('/api/recipes/search', async (req, res) => {
  try {
    const query = buildSearchQuery(req.query);
    
    const recipes = await db.collection('recipes')
      .find(query)
      .sort({ rating: -1 })
      .toArray();
    
    res.json({ data: recipes });
  } catch (error) {
    console.error('Error searching recipes:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get recipe by ID
app.get('/api/recipes/:id', async (req, res) => {
  try {
    const { ObjectId } = require('mongodb');
    const recipe = await db.collection('recipes')
      .findOne({ _id: new ObjectId(req.params.id) });
    
    if (!recipe) {
      return res.status(404).json({ error: 'Recipe not found' });
    }
    
    res.json(recipe);
  } catch (error) {
    console.error('Error fetching recipe:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors());

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI);

// Define the Animal Card Schema
const cardSchema = new mongoose.Schema({
  jersey_no: Number,
  name: String,
  card_tier: String,
  animal_theme: String,
  position: String,
  style: String,
  ability: String,
  player_stats: {
    control: Number,
    defense: Number,
    balance: Number,
    passing: Number,
    strength: Number,
    tactics: Number,
    passing: Number,
    vision: Number,
    dribbling: Number,
    speed: Number,
    agility: Number,
    attack: Number,
    flair: Number
  }
});

const Card = mongoose.model('Card', cardSchema);

// Unlimited API Key Middleware (No quotas or limits)
const verifyApiKey = (req, res, next) => {
  // Allows the key to be passed in the header OR the URL (?api_key=...)
  const apiKey = req.headers['x-api-key'] || req.query.api_key;
  
  if (apiKey !== process.env.API_KEY) {
    return res.status(401).json({ error: "Invalid API Key" });
  }
  next(); // Passes instantly with no rate-limit check
};

// The ShezanLukoAPI Endpoint
app.get('/football/animals/:jersey_no', verifyApiKey, async (req, res) => {
  try {
    const jerseyNo = parseInt(req.params.jersey_no);
    
    // Find the card and hide the default MongoDB __v and _id fields
    const card = await Card.findOne({ jersey_no: jerseyNo }).select('-_id -__v');

    if (!card) {
      return res.status(404).json({ error: "Jersey not found" });
    }

    res.json(card);
  } catch (error) {
    res.status(500).json({ error: "Internal Server Error" });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`ShezanLukoAPI running on port ${PORT}`);
});

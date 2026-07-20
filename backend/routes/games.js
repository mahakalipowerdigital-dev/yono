const express = require('express');
const router = express.Router();
const Game = require('../models/Game');

// GET /api/games - List games with filters & pagination
router.get('/', async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      category,
      tag,
      featured,
      trending,
      sort = '-createdAt'
    } = req.query;

    const filter = { isActive: true };
    if (category) filter.category = category;
    if (tag) filter.tags = tag;
    if (featured === 'true') filter.featured = true;
    if (trending === 'true') filter.trending = true;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Build compound sort object: primary sort by position (ASC), secondary sort by requested field
    const sortObj = { position: 1 };
    if (sort) {
      if (sort.startsWith('-')) {
        sortObj[sort.substring(1)] = -1;
      } else {
        sortObj[sort] = 1;
      }
    } else {
      sortObj.createdAt = -1;
    }
    
    const [games, total] = await Promise.all([
      Game.find(filter)
        .select('-downloadUrl -referralUrl -description -howToDownload -faq')
        .sort(sortObj)
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      Game.countDocuments(filter)
    ]);

    res.json({
      games,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/games/search?q= - Search games
router.get('/search', async (req, res) => {
  try {
    const { q = '', limit = 100 } = req.query;
    if (!q.trim()) return res.json({ games: [] });

    const games = await Game.find({
      isActive: true,
      $or: [
        { title: { $regex: q, $options: 'i' } },
        { tags: { $regex: q, $options: 'i' } },
        { category: { $regex: q, $options: 'i' } }
      ]
    })
      .select('-downloadUrl -referralUrl -description -howToDownload -faq')
      .sort({ position: 1, downloads: -1 })
      .limit(parseInt(limit))
      .lean();

    res.json({ games });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/games/:slug - Get single game
router.get('/:slug', async (req, res) => {
  try {
    const game = await Game.findOne({ slug: req.params.slug, isActive: true })
      .select('-downloadUrl')
      .lean();
    
    if (!game) return res.status(404).json({ error: 'Game not found' });

    // Get related games (same category, exclude current)
    const related = await Game.find({
      category: game.category,
      slug: { $ne: game.slug },
      isActive: true
    })
      .select('title slug logo category rating version downloads')
      .limit(6)
      .lean();

    res.json({ game, related });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

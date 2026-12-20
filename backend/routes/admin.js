const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const multer = require('multer');
const Game = require('../models/Game');
const Category = require('../models/Category');
const Admin = require('../models/Admin');
const Download = require('../models/Download');
const auth = require('../middleware/auth');
const { uploadImage, uploadScreenshot } = require('../utils/cloudinary');

// Multer config for file uploads
const upload = multer({ dest: 'uploads/', limits: { fileSize: 10 * 1024 * 1024 } });

// POST /api/admin/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const admin = await Admin.findOne({ email });
    if (!admin || !(await admin.comparePassword(password))) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    
    // Generate session ID and store it
    const sessionId = crypto.randomBytes(16).toString('hex');
    admin.sessions.push({
      sessionId,
      ip: req.ip,
      userAgent: req.headers['user-agent']
    });
    await admin.save();

    const token = jwt.sign({ id: admin._id, sessionId }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, admin: { id: admin._id, email: admin.email, name: admin.name } });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/admin/dashboard - Dashboard stats
router.get('/dashboard', auth, async (req, res) => {
  try {
    const [totalGames, totalDownloads, topGames, recentGames, categories, adminUser] = await Promise.all([
      Game.countDocuments({ isActive: true }),
      Download.countDocuments(),
      Game.find({ isActive: true }).sort('-downloads').limit(5).select('title slug downloads logo').lean(),
      Game.find({ isActive: true }).sort('-createdAt').limit(10).select('title slug createdAt logo category').lean(),
      Category.find().sort('order').lean(),
      Admin.findById(req.adminId)
    ]);

    const activeSessions = adminUser ? adminUser.sessions.length : 0;

    res.json({ totalGames, totalDownloads, topGames, recentGames, categories, activeSessions });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/admin/games - Create game
router.post('/games', auth, async (req, res) => {
  try {
    const {
      title, slug, description, shortDescription,
      logo, screenshots, category, tags,
      version, size, downloads, rating,
      downloadUrl, referralUrl, bonus,
      featured, trending, isNewGame, isComingSoon, releaseDate, seoTitle, seoDescription,
      faq, howToDownload, isActive, position
    } = req.body;

    // Validate required fields
    if (!title || !title.trim()) {
      return res.status(400).json({ error: 'Title is required' });
    }
    if (!category || !category.trim()) {
      return res.status(400).json({ error: 'Category is required' });
    }

    // Build game data with only valid fields
    const gameData = {
      title: title.trim(),
      slug: slug ? slug.trim() : undefined,
      description: description || '',
      shortDescription: shortDescription || '',
      logo: logo || '',
      screenshots: Array.isArray(screenshots) ? screenshots.filter(Boolean) : [],
      category: category.trim(),
      tags: Array.isArray(tags) ? tags.filter(Boolean) : [],
      version: version || '1.0',
      size: size || '',
      downloads: downloads || 0,
      rating: typeof rating === 'number' ? Math.min(5, Math.max(1, rating)) : 4.5,
      downloadUrl: downloadUrl || '',
      referralUrl: referralUrl || '',
      bonus: bonus || '',
      featured: !!featured,
      trending: !!trending,
      isNewGame: !!isNewGame,
      isComingSoon: !!isComingSoon,
      releaseDate: releaseDate || null,
      seoTitle: seoTitle || '',
      seoDescription: seoDescription || '',
      faq: Array.isArray(faq) ? faq.filter(f => f && f.question && f.answer) : [],
      howToDownload: howToDownload || '',
      isActive: isActive !== false,
      position: typeof position === 'number' ? position : (position ? parseInt(position) : 1000)
    };

    const game = new Game(gameData);
    
    // Shift positions if taking a top slot
    if (game.position < 1000) {
      await Game.updateMany(
        { position: { $gte: game.position, $lt: 1000 } },
        { $inc: { position: 1 } }
      );
    }
    
    await game.save();

    // Update category game count
    await Category.findOneAndUpdate(
      { slug: game.category },
      { $inc: { gameCount: 1 } },
      { upsert: true, new: true }
    );

    console.log(`Game created: ${game.title} (${game.slug})`);
    res.status(201).json({ game });
  } catch (error) {
    console.error('Create game error:', error);
    if (error.code === 11000) {
      return res.status(400).json({ error: 'A game with this slug already exists. Please use a different title or slug.' });
    }
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(e => e.message).join(', ');
      return res.status(400).json({ error: `Validation error: ${messages}` });
    }
    res.status(500).json({ error: error.message });
  }
});

// PUT /api/admin/games/:id - Update game
router.put('/games/:id', auth, async (req, res) => {
  try {
    const oldGame = await Game.findById(req.params.id);
    if (!oldGame) return res.status(404).json({ error: 'Game not found' });

    let newPosition = req.body.position;
    if (newPosition !== undefined) {
      newPosition = parseInt(newPosition);
      if (!isNaN(newPosition) && newPosition !== oldGame.position && newPosition < 1000) {
        // Shift other games down to make room for this one
        await Game.updateMany(
          { position: { $gte: newPosition, $lt: 1000 }, _id: { $ne: oldGame._id } },
          { $inc: { position: 1 } }
        );
      }
    }

    const game = await Game.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    // Update category counts if category changed
    if (oldGame.category !== game.category) {
      await Promise.all([
        Category.findOneAndUpdate({ slug: oldGame.category }, { $inc: { gameCount: -1 } }),
        Category.findOneAndUpdate({ slug: game.category }, { $inc: { gameCount: 1 } }, { upsert: true })
      ]);
    }

    res.json({ game });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE /api/admin/games/:id - Soft delete game
router.delete('/games/:id', auth, async (req, res) => {
  try {
    const game = await Game.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!game) return res.status(404).json({ error: 'Game not found' });

    await Category.findOneAndUpdate({ slug: game.category }, { $inc: { gameCount: -1 } });
    res.json({ message: 'Game deleted', game });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/admin/games - List all games (including inactive)
router.get('/games', auth, async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.max(1, Math.min(200, parseInt(req.query.limit, 10) || 50));
    const skip = (page - 1) * limit;

    const [games, total] = await Promise.all([
      Game.find().sort({ position: 1, createdAt: -1 }).skip(skip).limit(limit).lean(),
      Game.countDocuments()
    ]);

    res.json({
      games,
      pagination: {
        page,
        limit,
        total,
        pages: Math.max(1, Math.ceil(total / limit))
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/admin/games/:id - Get a single game by ID (including inactive)
router.get('/games/:id', auth, async (req, res) => {
  try {
    const game = await Game.findById(req.params.id).lean();
    if (!game) return res.status(404).json({ error: 'Game not found' });
    res.json({ game });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(404).json({ error: 'Game not found' });
    }
    res.status(500).json({ error: error.message });
  }
});

// POST /api/admin/upload - Upload image to Cloudinary
router.post('/upload', auth, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

    const type = req.body.type || 'logo'; // 'logo' or 'screenshot'
    let url;
    if (type === 'screenshot') {
      url = await uploadScreenshot(req.file.path);
    } else {
      url = await uploadImage(req.file.path);
    }

    // Clean up temp file
    const fs = require('fs');
    fs.unlink(req.file.path, () => {});

    res.json({ url });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/admin/categories - Create/update category
router.post('/categories', auth, async (req, res) => {
  try {
    const category = await Category.findOneAndUpdate(
      { slug: req.body.slug },
      req.body,
      { upsert: true, new: true, runValidators: true }
    );
    res.json({ category });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PUT /api/admin/password - Change admin password
router.put('/password', auth, async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    if (!oldPassword || !newPassword) {
      return res.status(400).json({ error: 'Old password and new password are required' });
    }
    
    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'New password must be at least 6 characters long' });
    }

    const admin = await Admin.findById(req.adminId);
    if (!admin) {
      return res.status(404).json({ error: 'Admin not found' });
    }

    const isMatch = await admin.comparePassword(oldPassword);
    if (!isMatch) {
      return res.status(400).json({ error: 'Incorrect old password' });
    }

    // Keep only the current session, log out all others
    admin.sessions = admin.sessions.filter(s => s.sessionId === req.sessionId);
    admin.password = newPassword;
    await admin.save();

    res.json({ message: 'Password updated successfully. Other devices logged out.' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/admin/logout-all - Logout all other devices
router.post('/logout-all', auth, async (req, res) => {
  try {
    const admin = await Admin.findById(req.adminId);
    if (!admin) return res.status(404).json({ error: 'Admin not found' });

    // Keep only the current session
    admin.sessions = admin.sessions.filter(s => s.sessionId === req.sessionId);
    await admin.save();

    res.json({ message: 'All other devices have been logged out successfully.' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

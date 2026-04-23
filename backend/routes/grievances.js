const express = require('express');
const router = express.Router();
const Grievance = require('../models/Grievance');
const auth = require('../middleware/auth');

// IMPORTANT: /search must come BEFORE /:id

// GET /api/grievances/search?title=xyz
router.get('/search', async (req, res) => {
  try {
    const { title, category } = req.query;
    let query = {};
    if (title) query.title = { $regex: title, $options: 'i' };
    if (category) query.category = category;
    const results = await Grievance.find(query)
      .populate('submittedBy', 'name email')
      .sort({ date: -1 });
    res.json(results);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// POST /api/grievances
router.post('/', auth, async (req, res) => {
  try {
    const { title, description, category } = req.body;
    if (!title || !description || !category)
      return res.status(400).json({ message: 'All fields are required' });
    const grievance = new Grievance({
      title, description, category,
      submittedBy: req.user.id
    });
    await grievance.save();
    const populated = await grievance.populate('submittedBy', 'name email');
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET /api/grievances
router.get('/', async (req, res) => {
  try {
    const grievances = await Grievance.find()
      .populate('submittedBy', 'name email')
      .sort({ date: -1 });
    res.json(grievances);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET /api/grievances/:id
router.get('/:id', async (req, res) => {
  try {
    const grievance = await Grievance.findById(req.params.id)
      .populate('submittedBy', 'name email');
    if (!grievance)
      return res.status(404).json({ message: 'Grievance not found' });
    res.json(grievance);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// PUT /api/grievances/:id
router.put('/:id', auth, async (req, res) => {
  try {
    const grievance = await Grievance.findById(req.params.id);
    if (!grievance)
      return res.status(404).json({ message: 'Grievance not found' });
    if (grievance.submittedBy.toString() !== req.user.id)
      return res.status(403).json({ message: 'Not authorized' });
    const { title, description, category, status } = req.body;
    if (title) grievance.title = title;
    if (description) grievance.description = description;
    if (category) grievance.category = category;
    if (status) grievance.status = status;
    await grievance.save();
    const updated = await grievance.populate('submittedBy', 'name email');
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// DELETE /api/grievances/:id
router.delete('/:id', auth, async (req, res) => {
  try {
    const grievance = await Grievance.findById(req.params.id);
    if (!grievance)
      return res.status(404).json({ message: 'Grievance not found' });
    if (grievance.submittedBy.toString() !== req.user.id)
      return res.status(403).json({ message: 'Not authorized' });
    await grievance.deleteOne();
    res.json({ message: 'Grievance deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;

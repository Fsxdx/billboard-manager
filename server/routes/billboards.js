const express = require('express');
const router = express.Router();
const Billboard = require('../models/Billboard');

// Get all billboards
router.get('/', async (req, res, next) => {
  try {
    const billboards = await Billboard.getAll();
    res.json(billboards);
  } catch (error) {
    next(error);
  }
});

// Get billboard by ID
router.get('/:id', async (req, res, next) => {
  try {
    const billboard = await Billboard.getById(req.params.id);
    if (!billboard) {
      return res.status(404).json({ error: 'Billboard not found' });
    }
    res.json(billboard);
  } catch (error) {
    next(error);
  }
});

// Create billboard
router.post('/', async (req, res, next) => {
  try {
    const { address } = req.body;
    
    if (!address || address.trim() === '') {
      return res.status(400).json({ error: 'Address is required' });
    }

    const billboard = await Billboard.create(address);
    res.status(201).json(billboard);
  } catch (error) {
    next(error);
  }
});

// Update billboard
router.put('/:id', async (req, res, next) => {
  try {
    const { address } = req.body;
    
    if (!address || address.trim() === '') {
      return res.status(400).json({ error: 'Address is required' });
    }

    const billboard = await Billboard.update(req.params.id, address);
    res.json(billboard);
  } catch (error) {
    next(error);
  }
});

// Delete billboard
router.delete('/:id', async (req, res, next) => {
  try {
    await Billboard.delete(req.params.id);
    res.json({ message: 'Billboard deleted successfully' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

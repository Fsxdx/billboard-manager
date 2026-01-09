const express = require('express');
const router = express.Router();
const Request = require('../models/Request');
const Billboard = require('../models/Billboard');

const MIN_RENTAL_DAYS = parseInt(process.env.MIN_RENTAL_DAYS) || 1;
const MAX_RENTAL_DAYS = parseInt(process.env.MAX_RENTAL_DAYS) || 365;

// Helper function to calculate days between dates
function getDaysDifference(startDate, endDate) {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const diffTime = end - start;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
}

// Validate rental period
function validateRentalPeriod(startDate, endDate) {
  const days = getDaysDifference(startDate, endDate);
  
  if (days < MIN_RENTAL_DAYS) {
    return { valid: false, message: `Rental period must be at least ${MIN_RENTAL_DAYS} day(s)` };
  }
  
  if (days > MAX_RENTAL_DAYS) {
    return { valid: false, message: `Rental period cannot exceed ${MAX_RENTAL_DAYS} day(s)` };
  }
  
  return { valid: true };
}

// Get all requests for a billboard
router.get('/billboard/:billboardId', async (req, res, next) => {
  try {
    const requests = await Request.getByBillboardId(req.params.billboardId);
    res.json(requests);
  } catch (error) {
    next(error);
  }
});

// Get request by ID
router.get('/:id', async (req, res, next) => {
  try {
    const request = await Request.getById(req.params.id);
    if (!request) {
      return res.status(404).json({ error: 'Request not found' });
    }
    res.json(request);
  } catch (error) {
    next(error);
  }
});

// Create request
router.post('/', async (req, res, next) => {
  try {
    const { billboard_id, company_name, start_date, end_date } = req.body;

    // Validate required fields
    if (!billboard_id || !company_name || !start_date || !end_date) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    // Check if billboard exists
    const billboard = await Billboard.getById(billboard_id);
    if (!billboard) {
      return res.status(404).json({ error: 'Billboard not found' });
    }

    // Validate dates
    const startDateObj = new Date(start_date);
    const endDateObj = new Date(end_date);

    if (isNaN(startDateObj.getTime()) || isNaN(endDateObj.getTime())) {
      return res.status(400).json({ error: 'Invalid date format' });
    }

    if (startDateObj >= endDateObj) {
      return res.status(400).json({ error: 'End date must be after start date' });
    }

    // Validate rental period
    const periodValidation = validateRentalPeriod(start_date, end_date);
    if (!periodValidation.valid) {
      return res.status(400).json({ error: periodValidation.message });
    }

    // Check for date overlap
    const hasOverlap = await Request.checkDateOverlap(billboard_id, start_date, end_date);
    if (hasOverlap) {
      return res.status(409).json({ error: 'Date range overlaps with existing request' });
    }

    const request = await Request.create(billboard_id, company_name, start_date, end_date);
    res.status(201).json(request);
  } catch (error) {
    next(error);
  }
});

// Update request
router.put('/:id', async (req, res, next) => {
  try {
    const { company_name, start_date, end_date } = req.body;

    // Get existing request
    const existingRequest = await Request.getById(req.params.id);
    if (!existingRequest) {
      return res.status(404).json({ error: 'Request not found' });
    }

    // Validate required fields
    if (!company_name || !start_date || !end_date) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    // Validate dates
    const startDateObj = new Date(start_date);
    const endDateObj = new Date(end_date);

    if (isNaN(startDateObj.getTime()) || isNaN(endDateObj.getTime())) {
      return res.status(400).json({ error: 'Invalid date format' });
    }

    if (startDateObj >= endDateObj) {
      return res.status(400).json({ error: 'End date must be after start date' });
    }

    // Validate rental period
    const periodValidation = validateRentalPeriod(start_date, end_date);
    if (!periodValidation.valid) {
      return res.status(400).json({ error: periodValidation.message });
    }

    // Check for date overlap (excluding current request)
    const hasOverlap = await Request.checkDateOverlap(
      existingRequest.billboard_id,
      start_date,
      end_date,
      req.params.id
    );
    if (hasOverlap) {
      return res.status(409).json({ error: 'Date range overlaps with existing request' });
    }

    const request = await Request.update(req.params.id, company_name, start_date, end_date);
    res.json(request);
  } catch (error) {
    next(error);
  }
});

// Move request to another billboard
router.patch('/:id/move', async (req, res, next) => {
  try {
    const { new_billboard_id } = req.body;

    if (!new_billboard_id) {
      return res.status(400).json({ error: 'New billboard ID is required' });
    }

    // Get existing request
    const existingRequest = await Request.getById(req.params.id);
    if (!existingRequest) {
      return res.status(404).json({ error: 'Request not found' });
    }

    // Check if new billboard exists
    const newBillboard = await Billboard.getById(new_billboard_id);
    if (!newBillboard) {
      return res.status(404).json({ error: 'New billboard not found' });
    }

    // Check for date overlap on new billboard
    const hasOverlap = await Request.checkDateOverlap(
      new_billboard_id,
      existingRequest.start_date,
      existingRequest.end_date
    );
    if (hasOverlap) {
      return res.status(409).json({ error: 'Date range overlaps with existing request on target billboard' });
    }

    const request = await Request.move(req.params.id, new_billboard_id);
    res.json(request);
  } catch (error) {
    next(error);
  }
});

// Delete request
router.delete('/:id', async (req, res, next) => {
  try {
    await Request.delete(req.params.id);
    res.json({ message: 'Request deleted successfully' });
  } catch (error) {
    next(error);
  }
});

// Get rental constraints
router.get('/config/constraints', (req, res) => {
  res.json({
    minRentalDays: MIN_RENTAL_DAYS,
    maxRentalDays: MAX_RENTAL_DAYS
  });
});

module.exports = router;

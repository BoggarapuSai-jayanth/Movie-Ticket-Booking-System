const express = require('express');
const router = express.Router();
const Theatre = require('../models/Theatre');

// @route   GET /api/theatres/cities
// @desc    Get a list of all distinct cities where theatres are located
// @access  Public
router.get('/cities', async (req, res) => {
    try {
        const cities = await Theatre.distinct('city');
        // Filter out null or empty strings just in case
        const validCities = cities.filter(city => city && city.trim() !== '');
        res.json(validCities);
    } catch (err) {
        console.error("Error fetching cities:", err);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;

const express = require('express');
const router = express.Router();
const data = require('../data/cafes.json');

router.get('/cafes', (req, res) => {
    res.json(data.cafes);
});

router.get('/hotels', (req, res) => {
    res.json(data.hotels);
});

router.get('/specialties', (req, res) => {
    res.json(data.localSpecialties);
});

router.get('/avoid', (req, res) => {
    res.json(data.avoidPlaces);
});

module.exports = router;

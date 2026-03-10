const express = require('express');
const router = express.Router();
const traffic = require('../data/traffic.json');

router.get('/', (req, res) => {
    res.json(traffic);
});

module.exports = router;

const express = require('express');
const router = express.Router();
const publicController = require('../controllers/public.controller');

// Public route to get currently broadcasting content
router.get('/broadcast', publicController.getBroadcastContent);

module.exports = router;

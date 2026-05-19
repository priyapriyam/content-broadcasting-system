const express = require('express');
const router = express.Router();
const principalController = require('../controllers/principal.controller');
const { verifyToken, authorize } = require('../middlewares/auth.middleware');

// All principal routes require principal role
router.use(verifyToken, authorize('principal'));

// Get all pending content
router.get('/pending', principalController.getPendingContent);

// Approve content
router.patch('/approve/:id', principalController.approveContent);

// Reject content
router.patch('/reject/:id', principalController.rejectContent);

module.exports = router;

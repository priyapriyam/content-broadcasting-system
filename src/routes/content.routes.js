const express = require('express');
const router = express.Router();
const contentController = require('../controllers/content.controller');
const { verifyToken, authorize } = require('../middlewares/auth.middleware');
const upload = require('../middlewares/upload.middleware');

// Route for uploading content (Teacher only)
router.post('/upload', 
    verifyToken, 
    authorize('teacher'), 
    upload.single('file'), 
    contentController.uploadContent
);

// Route for checking status of uploaded content (Teacher only)
router.get('/status', 
    verifyToken, 
    authorize('teacher'), 
    contentController.getTeacherContentStatus
);

module.exports = router;

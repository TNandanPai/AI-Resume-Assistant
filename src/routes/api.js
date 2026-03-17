const express = require('express');
const router = express.Router();
const documentController = require('../controllers/documentController');
const queryController = require('../controllers/queryController');

// Route for uploading and processing resume
router.post('/upload', documentController.uploadResume);

// Route for questioning the resume (RAG)
router.post('/query', queryController.askQuestion);

module.exports = router;

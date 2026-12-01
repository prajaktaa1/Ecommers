const express = require('express');
const { createRecommendation } = require('../controllers/aiController');
const { createCompleteLook } = require('../controllers/completeLookController');
const { generateProductDescription } = require('../controllers/productDescriptionController');
const authenticate = require('../middleware/authenticate');
const authorizeAdmin = require('../middleware/authorizeAdmin');
const { buildOutfit } = require('../controllers/outfitBuilderController');

const router = express.Router();
router.post('/recommend', createRecommendation);
router.get('/complete-the-look/:id', createCompleteLook);
router.get('/outfit-builder/:id', buildOutfit);
router.post('/product-description', authenticate, authorizeAdmin, generateProductDescription);

module.exports = router;

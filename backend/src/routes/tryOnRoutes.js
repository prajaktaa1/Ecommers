const express = require('express');
const authenticate = require('../middleware/authenticate');
const { generateTryOn } = require('../controllers/tryOnController');
const router = express.Router();
router.post('/', authenticate, generateTryOn);
module.exports = router;

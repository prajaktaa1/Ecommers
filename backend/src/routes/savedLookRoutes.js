const router = require('express').Router();
const authenticate = require('../middleware/authenticate');
const { createLook, listLooks, deleteLook } = require('../controllers/savedLookController');
router.use(authenticate);
router.get('/', listLooks);
router.post('/', createLook);
router.delete('/:id', deleteLook);
module.exports = router;

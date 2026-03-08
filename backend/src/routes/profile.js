const express = require('express');
const {
  addProfile,
  verifyProfile,
  getStats,
  deleteProfile
} = require('../controllers/profileController');

const router = express.Router();

router.post('/add', addProfile);
router.post('/verify', verifyProfile);
router.get('/stats', getStats);
router.delete('/', deleteProfile);

module.exports = router;


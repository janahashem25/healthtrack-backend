const express = require('express');
const router = express.Router();
const activityController = require('../controllers/activityController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/', activityController.getActivities);
router.post('/', activityController.createActivity);
router.delete('/:id', activityController.deleteActivity);
router.get('/statistics', activityController.getStatistics);

module.exports = router;
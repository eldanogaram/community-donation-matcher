const express = require('express');

const { searchNeeds } = require('../controllers/needsController');
const {
    getShelterNeeds,
    createNeed,
    updateNeed,
} = require('../controllers/shelterManageController');

const router = express.Router();

router.get('/needs/search', searchNeeds);
router.get('/shelters/:shelterId/needs', getShelterNeeds);
router.post('/shelters/:shelterId/needs', createNeed);
router.patch('/needs/:needId', updateNeed);

module.exports = router;
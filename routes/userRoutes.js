const express = require('express');
const router = express.Router();
const { createUser, getUsers, getUserProfile } = require('../controllers/userController');

router.route('/').post(createUser).get(getUsers);
router.get('/users/:email', getUserProfile);

module.exports = router;

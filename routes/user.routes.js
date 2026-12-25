const express = require('express');
const controller = require('../controllers/user.controller');
const router = express.Router();

router.post('/users/signup', controller.signup);
router.put('/users/:id', controller.createOrUpdateUser);
router.get('/users/by-email', controller.getUserByEmail);
router.get('/user/:id', controller.getUserById);

module.exports = router;

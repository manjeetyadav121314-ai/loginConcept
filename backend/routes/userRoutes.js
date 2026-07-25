const express = require("express");
const { postUser, loginUser } = require('../controllers/userController')

const router = express.Router();
router.post('/user', postUser)
router.post('/login', loginUser)

module.exports = router;
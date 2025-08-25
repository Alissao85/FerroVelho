const express = require('express');
const router = express.Router();
const { listUsers, createUser, updateUser, deleteUser } = require('../controllers/userController');

router.get('/list', listUsers);
router.post('/create', createUser);
router.put('/update/:id', updateUser);
router.delete('/delete/:id', deleteUser);

module.exports = router;
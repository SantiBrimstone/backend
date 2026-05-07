const express = require('express');
const upload = require('../middlewares/upload');
const auth = require('../middlewares/auth');
const isAdmin = require('../middlewares/isAdmin');
const {
  register,
  login,
  getUsers,
  getUserById,
  updateUser,
  updateUserRole,
  addItemsToUser,
  removeItemFromUser,
  deleteUser,
} = require('../controllers/users.controller');

const router = express.Router();

router.post('/users/register', upload.single('image'), register);
router.post('/users/login', login);
router.get('/users', auth, isAdmin, getUsers);
router.get('/users/:id', auth, getUserById);
router.put('/users/:id', auth, upload.single('image'), updateUser);
router.patch('/users/:id/role', auth, isAdmin, updateUserRole);
router.patch('/users/:id/items', auth, addItemsToUser);
router.delete('/users/:id/items/:itemId', auth, removeItemFromUser);
router.delete('/users/:id', auth, deleteUser);

module.exports = router;

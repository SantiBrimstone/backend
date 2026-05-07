const express = require('express');
const upload = require('../middlewares/upload');
const auth = require('../middlewares/auth');
const isAdmin = require('../middlewares/isAdmin');
const {
  getItems,
  getItemById,
  createItem,
  updateItem,
  deleteItem,
} = require('../controllers/items.controller');

const router = express.Router();

router.get('/items', getItems);
router.get('/items/:id', getItemById);
router.post('/items', auth, isAdmin, upload.single('image'), createItem);
router.put('/items/:id', auth, isAdmin, upload.single('image'), updateItem);
router.delete('/items/:id', auth, isAdmin, deleteItem);

module.exports = router;

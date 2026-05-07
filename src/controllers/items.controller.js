const Item = require('../models/Item');
const User = require('../models/User');
const deleteCloudinaryImage = require('../utils/deleteCloudinaryImage');

const getItems = async (req, res) => {
  try {
    const items = await Item.find();
    return res.status(200).json(items);
  } catch (error) {
    return res.status(500).json({ message: 'Error obteniendo items', error: error.message });
  }
};

const getItemById = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item no encontrado' });
    return res.status(200).json(item);
  } catch (error) {
    return res.status(500).json({ message: 'Error obteniendo item', error: error.message });
  }
};

const createItem = async (req, res) => {
  try {
    const item = await Item.create({
      ...req.body,
      image: req.file?.path || '',
      imagePublicId: req.file?.filename || '',
    });
    return res.status(201).json(item);
  } catch (error) {
    return res.status(500).json({ message: 'Error creando item', error: error.message });
  }
};

const updateItem = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item no encontrado' });

    const updates = { ...req.body };
    if (req.file) {
      await deleteCloudinaryImage(item.imagePublicId);
      updates.image = req.file.path;
      updates.imagePublicId = req.file.filename;
    }

    const updatedItem = await Item.findByIdAndUpdate(req.params.id, updates, { new: true });
    return res.status(200).json(updatedItem);
  } catch (error) {
    return res.status(500).json({ message: 'Error actualizando item', error: error.message });
  }
};

const deleteItem = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item no encontrado' });

    await deleteCloudinaryImage(item.imagePublicId);
    await User.updateMany({}, { $pull: { items: item._id } });
    await Item.findByIdAndDelete(req.params.id);

    return res.status(200).json({ message: 'Item eliminado correctamente' });
  } catch (error) {
    return res.status(500).json({ message: 'Error eliminando item', error: error.message });
  }
};

module.exports = {
  getItems,
  getItemById,
  createItem,
  updateItem,
  deleteItem,
};

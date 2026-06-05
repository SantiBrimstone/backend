const bcrypt = require("bcryptjs");
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Item = require('../models/Item');
const deleteCloudinaryImage = require('../utils/deleteCloudinaryImage');

const signToken = user => jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });

const register = async (req, res) => {
  try {
    const { userName, email, password } = req.body;
    if (!userName || !email || !password) {
      return res.status(400).json({ message: 'userName, email y password son obligatorios' });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(409).json({ message: 'El email ya está registrado' });
    }

    const newUser = await User.create({
      userName,
      email,
      password,
      role: 'user',
      image: req.file?.path || '',
      imagePublicId: req.file?.filename || '',
    });

    const userResponse = await User.findById(newUser._id).select('-password').populate('items');
    return res.status(201).json({ user: userResponse, token: signToken(newUser) });
  } catch (error) {
    return res.status(500).json({ message: 'Error registrando usuario', error: error.message });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: 'Credenciales incorrectas' });

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) return res.status(401).json({ message: 'Credenciales incorrectas' });

    const userResponse = await User.findById(user._id).select('-password').populate('items');
    return res.status(200).json({ user: userResponse, token: signToken(user) });
  } catch (error) {
    return res.status(500).json({ message: 'Error iniciando sesión', error: error.message });
  }
};

const getUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').populate('items');
    return res.status(200).json(users);
  } catch (error) {
    return res.status(500).json({ message: 'Error obteniendo usuarios', error: error.message });
  }
};

const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password').populate('items');
    if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });
    return res.status(200).json(user);
  } catch (error) {
    return res.status(500).json({ message: 'Error obteniendo usuario', error: error.message });
  }
};

const updateUser = async (req, res) => {
  try {
    const targetUser = await User.findById(req.params.id);

    if (!targetUser) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    const isOwner = targetUser._id.toString() === req.user._id.toString();
    const admin = req.user.role === 'admin';

    if (!isOwner && !admin) {
      return res.status(403).json({ message: 'No puedes modificar otro usuario' });
    }

    const { userName, email, password } = req.body;

    if (userName !== undefined) targetUser.userName = userName;
    if (email !== undefined) targetUser.email = email;
    if (password !== undefined) targetUser.password = password;

    if (req.file) {
      await deleteCloudinaryImage(targetUser.imagePublicId);
      targetUser.image = req.file.path;
      targetUser.imagePublicId = req.file.filename;
    }

    await targetUser.save();

    const updatedUser = await User.findById(targetUser._id)
      .select('-password')
      .populate('items');

    return res.status(200).json(updatedUser);
  } catch (error) {
    return res.status(500).json({
      message: 'Error actualizando usuario',
      error: error.message,
    });
  }
};

const updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;
    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Rol no válido. Usa user o admin' });
    }

    if (req.params.id === req.user._id.toString()) {
      return res.status(403).json({ message: 'Un administrador no puede cambiarse su propio rol desde este endpoint' });
    }

    const updatedUser = await User.findByIdAndUpdate(req.params.id, { role }, { new: true })
      .select('-password')
      .populate('items');

    if (!updatedUser) return res.status(404).json({ message: 'Usuario no encontrado' });
    return res.status(200).json(updatedUser);
  } catch (error) {
    return res.status(500).json({ message: 'Error actualizando rol', error: error.message });
  }
};

const addItemsToUser = async (req, res) => {
  try {
    const targetUser = await User.findById(req.params.id);
    if (!targetUser) return res.status(404).json({ message: 'Usuario no encontrado' });

    const isOwner = targetUser._id.toString() === req.user._id.toString();
    const admin = req.user.role === 'admin';
    if (!isOwner && !admin) {
      return res.status(403).json({ message: 'No puedes añadir datos a otro usuario' });
    }

    const itemIds = Array.isArray(req.body.items) ? req.body.items : [req.body.itemId];
    const cleanItemIds = itemIds.filter(Boolean);
    const existingItems = await Item.find({ _id: { $in: cleanItemIds } });

    if (existingItems.length !== cleanItemIds.length) {
      return res.status(400).json({ message: 'Alguno de los items enviados no existe' });
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      { $addToSet: { items: { $each: cleanItemIds } } },
      { new: true }
    )
      .select('-password')
      .populate('items');

    return res.status(200).json(updatedUser);
  } catch (error) {
    return res.status(500).json({ message: 'Error añadiendo items al usuario', error: error.message });
  }
};

const removeItemFromUser = async (req, res) => {
  try {
    const targetUser = await User.findById(req.params.id);
    if (!targetUser) return res.status(404).json({ message: 'Usuario no encontrado' });

    const isOwner = targetUser._id.toString() === req.user._id.toString();
    const admin = req.user.role === 'admin';
    if (!isOwner && !admin) {
      return res.status(403).json({ message: 'No puedes modificar otro usuario' });
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      { $pull: { items: req.params.itemId } },
      { new: true }
    )
      .select('-password')
      .populate('items');

    return res.status(200).json(updatedUser);
  } catch (error) {
    return res.status(500).json({ message: 'Error eliminando item del usuario', error: error.message });
  }
};

const deleteUser = async (req, res) => {
  try {
    const targetUser = await User.findById(req.params.id);
    if (!targetUser) return res.status(404).json({ message: 'Usuario no encontrado' });

    const isOwner = targetUser._id.toString() === req.user._id.toString();
    const admin = req.user.role === 'admin';
    if (!isOwner && !admin) {
      return res.status(403).json({ message: 'Solo puedes eliminar tu propia cuenta, salvo que seas admin' });
    }

    await deleteCloudinaryImage(targetUser.imagePublicId);
    await User.findByIdAndDelete(req.params.id);
    return res.status(200).json({ message: 'Usuario eliminado correctamente' });
  } catch (error) {
    return res.status(500).json({ message: 'Error eliminando usuario', error: error.message });
  }
};

module.exports = {
  register,
  login,
  getUsers,
  getUserById,
  updateUser,
  updateUserRole,
  addItemsToUser,
  removeItemFromUser,
  deleteUser,
};

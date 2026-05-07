require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Item = require('../models/Item');
const items = require('../data/items');

const seedItems = async () => {
  try {
    await connectDB();
    await Item.deleteMany();
    await Item.insertMany(items);
    console.log('✅ Semilla de items insertada correctamente');
  } catch (error) {
    console.error('❌ Error ejecutando semilla:', error.message);
  } finally {
    await mongoose.connection.close();
  }
};

seedItems();

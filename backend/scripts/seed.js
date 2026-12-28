require('dotenv').config();
const pool = require('../src/config/db');

async function seed() {
  try {
    const Category = require('../src/models/Category');
    await Category.seedDefaultCategories();
    console.log('Default categories seeded successfully.');
    process.exit(0);
  } catch (err) {
    console.error('Seeding failed:', err.message);
    process.exit(1);
  }
}

seed();

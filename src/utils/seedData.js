const Pet = require('../models/Pet');
const { PETS } = require('./gameConstants');

const seedPets = async () => {
  try {
    const count = await Pet.countDocuments();
    if (count === 0) {
      await Pet.insertMany(PETS);
      console.log('Pets seeded successfully');
    }
  } catch (err) {
    console.error('Error seeding pets:', err.message);
  }
};

module.exports = { seedPets };

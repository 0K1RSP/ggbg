const app = require('./app');
const connectDB = require('./config/db');
const env = require('./config/env');
const { seedPets } = require('./utils/seedData');
const User = require('./models/User');
const bcrypt = require('bcryptjs');

const createDefaultAdmin = async () => {
  try {
    const existingAdmin = await User.findOne({ username: 'ansaru' });
    if (!existingAdmin) {
      const passwordHash = await bcrypt.hash('ansarudev', 12);
      const admin = new User({
        username: 'ansaru',
        passwordHash,
        isAdmin: true
      });
      await admin.save();
      console.log('Default admin account created (username: ansaru, password: ansarudev)');
    }
  } catch (err) {
    console.error('Error creating default admin:', err.message);
  }
};

const startServer = async () => {
  try {
    await connectDB();
    await seedPets();
    await createDefaultAdmin();

    const PORT = env.PORT || 3000;
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log(`Environment: ${env.CLIENT_URL}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
};

startServer();

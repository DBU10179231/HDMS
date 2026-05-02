const mongoose = require('mongoose');
const User = require('./models/User');
const dotenv = require('dotenv');

dotenv.config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    // Create Admin User
    const admin = await User.create({
      name: 'Admin User',
      username: 'Admin',
      email: 'admin@akufada.com',
      password: 'Admin123!',
      role: 'Admin',
      branch: 'HQ',
      directorate: 'IT'
    });

    console.log('Admin user created');
    process.exit();
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

seedData();

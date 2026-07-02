const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const User = require('./models/User');

async function seedAdmin() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const adminEmail = '24eg112a44@anurag.edu.in';
    const existing = await User.findOne({ email: adminEmail });

    if (existing) {
      if (existing.role !== 'admin') {
        existing.role = 'admin';
        await existing.save();
        console.log(`✅ "${existing.name}" (${adminEmail}) promoted to Super Admin.`);
      } else {
        console.log(`ℹ️  Admin already exists: ${adminEmail}`);
      }
      process.exit(0);
    }

    await User.create({
      name: 'System Admin',
      email: adminEmail,
      password: 'Admin@123',
      role: 'admin',
      provider: 'email',
      emailVerified: true,
      profileComplete: true,
      rollNumber: '24EG112A44',
      branch: 'Information Technology',
      year: '3rd Year',
      section: 'A',
    });

    console.log(`✅ Super Admin created: ${adminEmail}`);
    process.exit(0);
  } catch (err) {
    console.error('❌ Error seeding admin:', err.message);
    process.exit(1);
  }
}

seedAdmin();

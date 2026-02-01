const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

const checkUsers = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/examlyze');
        console.log('✅ Connected to MongoDB');

        const users = await User.find().select('+password');
        console.log(`\n📊 Found ${users.length} users:\n`);

        for (const user of users) {
            console.log(`Email: ${user.email}`);
            console.log(`Name: ${user.fullName}`);
            console.log(`Role: ${user.role}`);
            console.log(`Password hash exists: ${!!user.password}`);
            console.log(`Password hash length: ${user.password ? user.password.length : 0}`);

            // Test password comparison
            const testPassword = user.email === 'admin@example.com' ? 'admin123' : 'password123';
            const isMatch = await user.comparePassword(testPassword);
            console.log(`Password "${testPassword}" matches: ${isMatch}`);
            console.log('---');
        }

        await mongoose.connection.close();
    } catch (error) {
        console.error('❌ Error:', error.message);
        process.exit(1);
    }
};

checkUsers();

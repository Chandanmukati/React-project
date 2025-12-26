const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
require('dotenv').config();

const connectDB = async () => {
    try {
        const dbURI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/mental_health_db';

        // Short timeout for local to fail fast
        await mongoose.connect(dbURI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
            serverSelectionTimeoutMS: 2000
        });

        console.log('✅ MongoDB Connected Successfully');
    } catch (err) {
        console.log('⚠️ Local MongoDB connection failed. Attempting to start In-Memory MongoDB...');
        try {
            const mongod = await MongoMemoryServer.create();
            const uri = mongod.getUri();

            await mongoose.connect(uri, {
                useNewUrlParser: true,
                useUnifiedTopology: true
            });
            console.log(`✅ Connected to In-Memory MongoDB at ${uri}`);
        } catch (memErr) {
            console.error('❌ MongoDB Connection Error:', memErr.message);
        }
    }
};

module.exports = connectDB;

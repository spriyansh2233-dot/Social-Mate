const mongoose = require('mongoose');
const env = require('./enviornment');

async function connectDB() {
  try {
    await mongoose.connect(env.db, { serverSelectionTimeoutMS: 2000 });
    console.log('Sucessfully connected to DataBase :: MongoDB (Local)');
  } catch (err) {
    console.log('Local MongoDB not running. Starting in-memory MongoDB...');
    try {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      const mongoServer = await MongoMemoryServer.create();
      const mongoUri = mongoServer.getUri();
      await mongoose.connect(mongoUri);
      console.log('Sucessfully connected to DataBase :: MongoDB (In-Memory)');
    } catch (memErr) {
      console.log('Error connecting to DataBase :: MongoDB (In-Memory)', memErr);
    }
  }
}

connectDB();

const db = mongoose.connection;

db.on('error', function () {
  console.log('Error connecting to DataBase :: MongoDB');
});

module.exports = db;

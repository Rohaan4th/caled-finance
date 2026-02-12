// lib/dbConnect.ts - FINAL VERSION
import mongoose from 'mongoose';

// Provide fallback for development
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/caled_finance';

if (!MONGODB_URI) {
  console.error('❌ MONGODB_URI is not defined in environment variables');
  console.log('⚠️  Using fallback: mongodb://localhost:27017/caled_finance');
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Please define the MONGODB_URI environment variable');
  }
}

const connectionOptions: mongoose.ConnectOptions = {
  maxPoolSize: 10,
  serverSelectionTimeoutMS: 10000,
  socketTimeoutMS: 45000,
  connectTimeoutMS: 10000,
  family: 4,
  retryWrites: true,
  w: 'majority'
};

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  // eslint-disable-next-line no-var
  var mongoose: MongooseCache | undefined;
}

// Initialize cache
const cached: MongooseCache = global.mongoose || { conn: null, promise: null };

if (!global.mongoose) {
  global.mongoose = cached;
}

async function dbConnect(): Promise<typeof mongoose> {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    console.log('🔌 Connecting to MongoDB...');
    
    // Log connection info (hide credentials)
    const safeUri = MONGODB_URI.replace(/\/\/[^@]+@/, '//***:***@');
    console.log('📁 Connection string:', safeUri);

    const opts = {
      bufferCommands: false,
      ...connectionOptions
    };

    cached.promise = mongoose.connect(MONGODB_URI, opts)
      .then((mongooseInstance) => {
        console.log('✅ MongoDB connected successfully');
        console.log('📊 Database:', mongooseInstance.connection.name);
        console.log('🔄 Connection state:', mongooseInstance.connection.readyState);
        return mongooseInstance;
      })
      .catch((error) => {
        console.error('❌ MongoDB connection failed:', error.message);
        throw error;
      });
  }

  try {
    cached.conn = await cached.promise;
  } catch (error) {
    cached.promise = null;
    console.error('❌ Failed to establish MongoDB connection:', error);
    throw error;
  }

  return cached.conn;
}

export default dbConnect;
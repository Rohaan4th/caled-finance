/* eslint-disable @typescript-eslint/no-explicit-any */
// lib/dbConnect.ts (Simplified version)
import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI;

// Connection caching
let cached = (global as any).mongoose;

if (!cached) {
  cached = (global as any).mongoose = { conn: null, promise: null };
}

async function dbConnect() {
  // During Vercel build, skip actual connection
  if (process.env.VERCEL && process.env.NODE_ENV === 'production') {
    console.log('⚠️ Vercel build - skipping MongoDB connection');
    return mongoose;
  }

  if (!MONGODB_URI) {
    console.error('❌ MONGODB_URI is not defined');
    // Return mongoose instance without connection for build
    return mongoose;
  }

  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
    };

    cached.promise = mongoose.connect(MONGODB_URI, opts).then((mongoose) => {
      console.log('✅ MongoDB connected');
      return mongoose;
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    console.error('MongoDB connection error:', e);
    // Don't throw during build
    return mongoose;
  }

  return cached.conn;
}

export default dbConnect;
// lib/dbConnect.ts - For Mongoose 6+
import mongoose from 'mongoose'

const MONGODB_URI = process.env.MONGODB_URI as string

if (!MONGODB_URI) {
  throw new Error('Please define MONGODB_URI in .env.local')
}

// Define connection interface
interface MongooseCache {
  conn: typeof mongoose | null
  promise: Promise<typeof mongoose> | null
}

// Extend global type
declare global {
  var mongooseCache: MongooseCache
}

// Initialize or use existing cache
if (!global.mongooseCache) {
  global.mongooseCache = { conn: null, promise: null }
}

const cached = global.mongooseCache

async function dbConnect(): Promise<typeof mongoose> {
  if (cached.conn) {
    return cached.conn
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
    }

    cached.promise = mongoose.connect(MONGODB_URI, opts).then((mongooseInstance) => {
      console.log('✅ MongoDB connected successfully')
      return mongooseInstance
    }).catch((error) => {
      console.error('❌ MongoDB connection failed:', error)
      cached.promise = null
      throw error
    })
  }

  cached.conn = await cached.promise
  return cached.conn
}

export default dbConnect
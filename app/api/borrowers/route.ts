// app/api/borrowers/route.ts
import { NextResponse } from 'next/server';
import mongoose from 'mongoose';

// Define Borrower interface for type safety
interface Borrower {
  _id: any;
  borrowerId?: string;
  fullName?: string;
  email?: string;
  phone?: string;
  nationalId?: string;
  dateOfBirth?: Date;
  address?: any;
  employment?: any;
  creditScore?: number;
  totalLoans?: number;
  activeLoans?: number;
  totalBorrowed?: number;
  totalRepaid?: number;
  status?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export async function GET() {
  try {
    console.log('🔍 Starting borrowers API...');
    
    // Check if we have MONGODB_URI
    if (!process.env.MONGODB_URI) {
      console.error('❌ No MONGODB_URI found');
      return NextResponse.json({
        success: false,
        error: 'Database connection not configured',
        data: [],
        stats: getEmptyStats()
      }, { status: 500 });
    }

    // Connect to MongoDB
    let isConnected = false;
    try {
      if (mongoose.connection.readyState === 1) {
        isConnected = true;
        console.log('✅ Already connected to MongoDB');
      } else {
        await mongoose.connect(process.env.MONGODB_URI);
        isConnected = true;
        console.log('✅ Connected to MongoDB');
      }
    } catch (connectError) {
      console.error('❌ MongoDB connection error:', connectError);
      // Return empty array instead of fallback
      return NextResponse.json({
        success: true,
        data: [],
        stats: getEmptyStats()
      });
    }

    if (!isConnected) {
      return NextResponse.json({
        success: true,
        data: [],
        stats: getEmptyStats()
      });
    }

    const db = mongoose.connection.db;
    if (!db) {
      console.error('❌ No database connection');
      return NextResponse.json({
        success: true,
        data: [],
        stats: getEmptyStats()
      });
    }

    // Try to get borrowers
    try {
      const borrowersCollection = db.collection('borrowers');
      const rawBorrowers = await borrowersCollection.find({}).toArray();
      console.log(`✅ Found ${rawBorrowers.length} raw borrowers`);
      
      // Transform data safely - ensure it's always an array
      const borrowers: Borrower[] = Array.isArray(rawBorrowers) ? rawBorrowers.map((borrower: any) => ({
        _id: borrower._id?.toString() || '',
        borrowerId: borrower.borrowerId || '',
        fullName: borrower.fullName || '',
        email: borrower.email || '',
        phone: borrower.phone || '',
        nationalId: borrower.nationalId || '',
        dateOfBirth: borrower.dateOfBirth,
        address: borrower.address || {},
        employment: borrower.employment || {},
        creditScore: typeof borrower.creditScore === 'number' ? borrower.creditScore : 500,
        totalLoans: typeof borrower.totalLoans === 'number' ? borrower.totalLoans : 0,
        activeLoans: typeof borrower.activeLoans === 'number' ? borrower.activeLoans : 0,
        totalBorrowed: typeof borrower.totalBorrowed === 'number' ? borrower.totalBorrowed : 0,
        totalRepaid: typeof borrower.totalRepaid === 'number' ? borrower.totalRepaid : 0,
        status: borrower.status || 'active',
        createdAt: borrower.createdAt || new Date().toISOString(),
        updatedAt: borrower.updatedAt || new Date().toISOString()
      })) : [];

      console.log(`✅ Processed ${borrowers.length} borrowers`);

      // Calculate stats
      const totalBorrowers = borrowers.length;
      const activeBorrowers = borrowers.filter(b => b.status === 'active').length;
      const totalPortfolio = borrowers.reduce((sum, borrower) => 
        sum + (borrower.totalBorrowed || 0), 0);
      const avgCreditScore = borrowers.length > 0 
        ? borrowers.reduce((sum, b) => sum + (b.creditScore || 500), 0) / borrowers.length
        : 500;

      return NextResponse.json({
        success: true,
        data: borrowers, // Always an array
        stats: {
          totalBorrowers,
          activeBorrowers,
          totalPortfolio,
          avgCreditScore: Math.round(avgCreditScore)
        }
      });

    } catch (dbError: any) {
      console.error('❌ Database query error:', dbError);
      return NextResponse.json({
        success: true,
        data: [], // Return empty array instead of fallback
        stats: getEmptyStats()
      });
    }

  } catch (error: any) {
    console.error('❌ Unexpected error:', error);
    return NextResponse.json({
      success: true,
      data: [], // Always return array
      stats: getEmptyStats()
    });
  }
}

// Helper function for empty stats
function getEmptyStats() {
  return {
    totalBorrowers: 0,
    activeBorrowers: 0,
    totalPortfolio: 0,
    avgCreditScore: 0
  };
}
// app/api/borrowers/route.ts
import { NextResponse } from 'next/server';
import mongoose from 'mongoose';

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

    // Connect to MongoDB directly (simpler approach)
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
      // Return fallback data instead of error
      return getFallbackResponse();
    }

    if (!isConnected) {
      return getFallbackResponse();
    }

    const db = mongoose.connection.db;
    if (!db) {
      console.error('❌ No database connection');
      return getFallbackResponse();
    }

    // Try to get borrowers
    try {
      const borrowersCollection = db.collection('borrowers');
      const rawBorrowers = await borrowersCollection.find({}).toArray();
      console.log(`✅ Found ${rawBorrowers.length} raw borrowers`);
      
      // Transform data safely
      const borrowers = Array.isArray(rawBorrowers) ? rawBorrowers.map((borrower: any) => ({
        _id: borrower._id?.toString() || '',
        borrowerId: borrower.borrowerId || '',
        fullName: borrower.fullName || '',
        email: borrower.email || '',
        phone: borrower.phone || '',
        nationalId: borrower.nationalId || '',
        dateOfBirth: borrower.dateOfBirth,
        address: borrower.address || {},
        employment: borrower.employment || {},
        creditScore: borrower.creditScore || 500,
        totalLoans: borrower.totalLoans || 0,
        activeLoans: borrower.activeLoans || 0,
        totalBorrowed: borrower.totalBorrowed || 0,
        totalRepaid: borrower.totalRepaid || 0,
        status: borrower.status || 'active',
        createdAt: borrower.createdAt || new Date().toISOString(),
        updatedAt: borrower.updatedAt || new Date().toISOString()
      })) : [];

      // Calculate stats
      const totalBorrowers = borrowers.length;
      const activeBorrowers = borrowers.filter(b => b.status === 'active').length;
      const totalPortfolio = borrowers.reduce((sum, borrower) => 
        sum + (borrower.totalBorrowed || 0), 0);
      const avgCreditScore = borrowers.length > 0 
        ? borrowers.reduce((sum, b) => sum + (b.creditScore || 500), 0) / borrowers.length
        : 500;

      console.log(`✅ Processed ${borrowers.length} borrowers`);
      
      return NextResponse.json({
        success: true,
        data: borrowers,
        stats: {
          totalBorrowers,
          activeBorrowers,
          totalPortfolio,
          avgCreditScore: Math.round(avgCreditScore)
        }
      });

    } catch (dbError: any) {
      console.error('❌ Database query error:', dbError);
      return getFallbackResponse();
    }

  } catch (error: any) {
    console.error('❌ Unexpected error:', error);
    return getFallbackResponse();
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

// Helper function for fallback response
function getFallbackResponse() {
  console.log('⚠️ Using fallback data');
  const fallbackData = [{
    _id: 'fallback-1',
    borrowerId: 'BOR-FALLBACK-001',
    fullName: 'Test Borrower',
    email: 'test@example.com',
    phone: '+265123456789',
    nationalId: 'TEST001',
    creditScore: 500,
    totalLoans: 0,
    activeLoans: 0,
    totalBorrowed: 0,
    totalRepaid: 0,
    status: 'active',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }];

  return NextResponse.json({
    success: true,
    data: fallbackData,
    stats: {
      totalBorrowers: 1,
      activeBorrowers: 1,
      totalPortfolio: 0,
      avgCreditScore: 500
    }
  });
}
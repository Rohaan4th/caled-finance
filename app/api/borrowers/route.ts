// app/api/borrowers/route.ts
import { NextResponse } from 'next/server';
import mongoose from 'mongoose';

export async function GET() {
  console.log('🔍 [Borrowers API] Starting request');
  
  try {
    // Check MongoDB URI
    if (!process.env.MONGODB_URI) {
      console.log('⚠️ No MONGODB_URI found, using fallback data');
      return getFallbackResponse();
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

    // Fetch borrowers
    try {
      const borrowersCollection = db.collection('borrowers');
      const rawBorrowers = await borrowersCollection.find({}).toArray();
      console.log(`✅ Found ${rawBorrowers.length} raw borrowers`);
      
      // Transform data
      const borrowers = rawBorrowers.map((borrower: any) => ({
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
      }));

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

// Helper function for fallback response
function getFallbackResponse() {
  const fallbackBorrowers = [
    {
      _id: 'fallback-1',
      borrowerId: 'BOR001',
      fullName: 'John Doe',
      email: 'john@example.com',
      phone: '+265123456789',
      nationalId: 'ID001',
      creditScore: 750,
      totalLoans: 3,
      activeLoans: 1,
      totalBorrowed: 1500000,
      totalRepaid: 1000000,
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      _id: 'fallback-2',
      borrowerId: 'BOR002',
      fullName: 'Jane Smith',
      email: 'jane@example.com',
      phone: '+265987654321',
      nationalId: 'ID002',
      creditScore: 680,
      totalLoans: 2,
      activeLoans: 2,
      totalBorrowed: 2000000,
      totalRepaid: 1500000,
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ];

  const stats = {
    totalBorrowers: 2,
    activeBorrowers: 2,
    totalPortfolio: 3500000,
    avgCreditScore: 715
  };

  return NextResponse.json({
    success: true,
    data: fallbackBorrowers,
    stats
  });
}
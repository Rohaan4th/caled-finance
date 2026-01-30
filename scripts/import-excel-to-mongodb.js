const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const xlsx = require('xlsx');
const { Loan } = require('../lib/database'); // Adjust path as needed
require('dotenv').config();

async function importExcelToMongoDB() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Read Excel file
    const filePath = path.join(__dirname, '../CALED CONSOLIDATED LOAN FILE Jan23 2026.xlsx');
    
    if (!fs.existsSync(filePath)) {
      console.error('❌ Excel file not found:', filePath);
      process.exit(1);
    }

    const workbook = xlsx.readFile(filePath);
    const worksheet = workbook.Sheets[workbook.SheetNames[0]];
    const data = xlsx.utils.sheet_to_json(worksheet, { header: 1 });

    console.log(`📊 Found ${data.length} rows in Excel file`);

    // Skip header rows (first 2 rows)
    const loanRows = data.slice(2).filter(row => row.length > 0);

    console.log(`📝 Processing ${loanRows.length} loans...`);

    const loans = [];
    let loanCount = await Loan.countDocuments();
    
    for (const row of loanRows) {
      try {
        // Extract data from Excel row (adjust indices based on your Excel structure)
        const [
          clientName,
          address,
          dateDisbursedRaw,
          females,
          male,
          loanAmount,
          interest,
          loanPlusInterest,
          firstRepayment,
          secondRepayment,
          thirdRepayment,
          fourthRepayment,
          runningBalance
        ] = row;

        // Skip empty rows
        if (!clientName || !loanAmount) continue;

        // Generate loan ID
        const loanId = `LN-${new Date().getFullYear()}-${String(loanCount + 1).padStart(4, '0')}`;
        
        // Parse dates
        let disbursedDate = new Date();
        try {
          // Try different date formats
          if (dateDisbursedRaw instanceof Date) {
            disbursedDate = dateDisbursedRaw;
          } else if (typeof dateDisbursedRaw === 'string') {
            // Handle different date formats
            if (dateDisbursedRaw.includes('/')) {
              const [day, month, year] = dateDisbursedRaw.split('/');
              disbursedDate = new Date(year, month - 1, day);
            } else {
              disbursedDate = new Date(dateDisbursedRaw);
            }
          }
        } catch (error) {
          console.warn(`⚠️ Could not parse date: ${dateDisbursedRaw}, using current date`);
        }

        // Determine gender
        const gender = females === 1 ? 'female' : male === 1 ? 'male' : 'not specified';

        // Calculate loan type based on amount or other criteria
        let loanType = 'personal';
        if (loanAmount >= 1000000) {
          loanType = 'business';
        }

        // Calculate status based on repayments
        let status = 'active';
        let totalPaid = (firstRepayment || 0) + (secondRepayment || 0) + 
                       (thirdRepayment || 0) + (fourthRepayment || 0);
        
        if (totalPaid >= loanPlusInterest) {
          status = 'completed';
        } else if (runningBalance < 0) {
          status = 'defaulted';
        } else if (totalPaid === 0) {
          status = 'approved';
        }

        // Calculate interest rate (approximate)
        const interestRate = interest ? (interest / loanAmount * 100).toFixed(2) : 12.5;

        // Create loan object
        const loanData = {
          loanId,
          borrowerName: clientName,
          borrowerEmail: `${clientName.toLowerCase().replace(/\s+/g, '.')}@example.com`,
          borrowerPhone: '+265 000 000 000', // Default phone
          nationalId: '', // Will need to be updated
          loanAmount: parseFloat(loanAmount) || 0,
          interestRate: parseFloat(interestRate),
          loanType,
          loanTerm: 12, // Default 12 months
          monthlyPayment: Math.round((loanPlusInterest || loanAmount) / 12),
          totalPayment: loanPlusInterest || loanAmount,
          totalInterest: interest || 0,
          collateral: 'Not specified',
          employmentStatus: 'Self-Employed',
          monthlyIncome: Math.round((loanAmount || 0) / 6), // Approximate
          purpose: 'Business/Personal Loan',
          status,
          applicationDate: disbursedDate,
          approvedDate: status !== 'pending' ? disbursedDate : null,
          disbursedDate: status === 'active' || status === 'completed' || status === 'defaulted' ? disbursedDate : null,
          dueDate: new Date(disbursedDate.getFullYear(), disbursedDate.getMonth() + 12, disbursedDate.getDate()),
          location: address,
          gender,
          repayments: [
            ...(firstRepayment ? [{ amount: firstRepayment, date: new Date(disbursedDate.getFullYear(), disbursedDate.getMonth() + 1, disbursedDate.getDate()), status: 'paid' }] : []),
            ...(secondRepayment ? [{ amount: secondRepayment, date: new Date(disbursedDate.getFullYear(), disbursedDate.getMonth() + 2, disbursedDate.getDate()), status: 'paid' }] : []),
            ...(thirdRepayment ? [{ amount: thirdRepayment, date: new Date(disbursedDate.getFullYear(), disbursedDate.getMonth() + 3, disbursedDate.getDate()), status: 'paid' }] : []),
            ...(fourthRepayment ? [{ amount: fourthRepayment, date: new Date(disbursedDate.getFullYear(), disbursedDate.getMonth() + 4, disbursedDate.getDate()), status: 'paid' }] : [])
          ],
          runningBalance: runningBalance || (loanPlusInterest - totalPaid),
          createdBy: 'system-import'
        };

        loans.push(loanData);
        loanCount++;

      } catch (error) {
        console.error(`❌ Error processing row:`, row);
        console.error(error);
      }
    }

    // Insert into MongoDB
    if (loans.length > 0) {
      console.log(`📤 Inserting ${loans.length} loans into MongoDB...`);
      
      // Clear existing data (optional)
      // await Loan.deleteMany({ createdBy: 'system-import' });
      
      const result = await Loan.insertMany(loans);
      console.log(`✅ Successfully imported ${result.length} loans`);
    } else {
      console.log('⚠️ No valid loans to import');
    }

    // Disconnect
    await mongoose.disconnect();
    console.log('👋 Disconnected from MongoDB');

  } catch (error) {
    console.error('❌ Import failed:', error);
    process.exit(1);
  }
}

// Run the import
importExcelToMongoDB();
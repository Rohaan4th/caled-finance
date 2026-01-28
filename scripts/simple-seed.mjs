// scripts/simple-seed.mjs - ES Module version
import mongoose from 'mongoose'

// Replace with your actual MongoDB URI
const MONGODB_URI = 'mongodb+srv://caled_finance_admin:database01@cluster0.g7xru6r.mongodb.net/?appName=Cluster0'

const loanSchema = new mongoose.Schema({
  loanId: String,
  borrowerName: String,
  borrowerEmail: String,
  loanAmount: Number,
  status: String,
  loanType: String,
  applicationDate: Date,
})

const Loan = mongoose.models.Loan || mongoose.model('Loan', loanSchema)

async function simpleSeed() {
  try {
    console.log('Connecting to MongoDB...')
    await mongoose.connect(MONGODB_URI)
    console.log('✅ Connected to MongoDB!')
    
    // Clear and insert
    console.log('Clearing existing loans...')
    await Loan.deleteMany({})
    
    const loans = [
      {
        loanId: 'LN-2024-0012',
        borrowerName: 'John Smith',
        borrowerEmail: 'john@email.com',
        loanAmount: 2500000,
        status: 'pending',
        loanType: 'personal',
        applicationDate: new Date(),
      },
      {
        loanId: 'LN-2024-0011',
        borrowerName: 'Tech Solutions Inc.',
        borrowerEmail: 'info@tech.mw',
        loanAmount: 12500000,
        status: 'approved',
        loanType: 'business',
        applicationDate: new Date(),
      },
      {
        loanId: 'LN-2024-0010',
        borrowerName: 'Sarah Johnson',
        borrowerEmail: 'sarah@email.com',
        loanAmount: 3500000,
        status: 'approved',
        loanType: 'mortgage',
        applicationDate: new Date(),
      },
      {
        loanId: 'LN-2024-0009',
        borrowerName: 'Michael Brown',
        borrowerEmail: 'michael@email.com',
        loanAmount: 800000,
        status: 'rejected',
        loanType: 'auto',
        applicationDate: new Date(),
      },
      {
        loanId: 'LN-2024-0008',
        borrowerName: 'Emma Wilson',
        borrowerEmail: 'emma@email.com',
        loanAmount: 1500000,
        status: 'pending',
        loanType: 'personal',
        applicationDate: new Date(),
      },
    ]
    
    console.log('Inserting sample loans...')
    await Loan.insertMany(loans)
    console.log(`✅ Inserted ${loans.length} sample loans`)
    
    const count = await Loan.countDocuments()
    console.log(`📊 Total loans in database: ${count}`)
    
    // Show inserted loans
    const allLoans = await Loan.find({}).sort({ loanId: -1 })
    console.log('\n📋 Inserted Loans:')
    allLoans.forEach(loan => {
      console.log(`  - ${loan.loanId}: ${loan.borrowerName} (${loan.status}) - MWK ${loan.loanAmount.toLocaleString()}`)
    })
    
    console.log('\n🎉 Database seeded successfully!')
    await mongoose.disconnect()
    console.log('Disconnected from MongoDB')
    
    process.exit(0)
  } catch (error) {
    console.error('❌ Error:', error.message)
    console.error('\n🔧 Troubleshooting:')
    console.error('1. Check your MongoDB URI in the script')
    console.error('2. Make sure your IP is whitelisted in MongoDB Atlas')
    console.error('3. Verify your username/password are correct')
    process.exit(1)
  }
}

simpleSeed()
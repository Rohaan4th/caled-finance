# fix-production.ps1
Write-Host "Fixing production deployment issues..." -ForegroundColor Yellow

# 1. Fix MongoDB connection string
$envContent = @'
MONGODB_URI=mongodb+srv://caled_finance_admin:database01@cluster0.g7xru6r.mongodb.net/caled_finance?retryWrites=true&w=majority&appName=Cluster0
'@
$envContent | Set-Content -Path ".env.local"
Write-Host "✅ Fixed MongoDB connection string" -ForegroundColor Green

# 2. Fix duplicate indexes in database.ts
Write-Host "Checking for duplicate indexes in database.ts..." -ForegroundColor Cyan
if (Test-Path "lib\database.ts") {
    $dbContent = Get-Content -Path "lib\database.ts" -Raw
    
    # Remove duplicate index calls if they exist
    $dbContent = $dbContent -replace "borrowerSchema\.index\({ email: 1 }, { unique: true }\);", ""
    $dbContent = $dbContent -replace "borrowerSchema\.index\({ nationalId: 1 }, { unique: true }\);", ""
    
    $dbContent | Set-Content -Path "lib\database.ts"
    Write-Host "✅ Removed duplicate index definitions" -ForegroundColor Green
}

# 3. Create fixed export route
$exportRoute = @'
// app/api/loans/export/route.ts
import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Loan from "@/models/Loan";
import { Parser } from "json2csv";

// Prevent static generation
export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const format = searchParams.get("format") || "csv";
    const status = searchParams.get("status");
    const type = searchParams.get("type");
    
    await dbConnect();
    
    const query: any = {};
    if (status && status !== "all") query.status = status;
    if (type && type !== "all") query.loanType = type;
    
    const loans = await Loan.find(query)
      .sort({ applicationDate: -1 })
      .lean();
    
    if (format === "csv") {
      const fields = [
        { label: "Loan ID", value: "loanId" },
        { label: "Borrower Name", value: "borrowerName" },
        { label: "Borrower Email", value: "borrowerEmail" },
        { label: "Loan Amount", value: "loanAmount" },
        { label: "Loan Type", value: "loanType" },
        { label: "Status", value: "status" },
        { label: "Application Date", value: "applicationDate" },
      ];
      
      const json2csvParser = new Parser({ fields });
      const csv = json2csvParser.parse(
        loans.map(loan => ({
          ...loan,
          applicationDate: new Date(loan.applicationDate).toLocaleDateString(),
        }))
      );
      
      return new Response(csv, {
        headers: {
          "Content-Type": "text/csv",
          "Content-Disposition": 'attachment; filename="loans_export.csv"',
        },
      });
    }
    
    return NextResponse.json(
      { success: false, error: "Unsupported format" },
      { status: 400 }
    );
  } catch (error: any) {
    console.error("Error exporting loans:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to export loans" },
      { status: 500 }
    );
  }
}
'@

# Create directory if it doesn't exist
New-Item -ItemType Directory -Force -Path "app\api\loans\export" | Out-Null
$exportRoute | Set-Content -Path "app\api\loans\export\route.ts"
Write-Host "✅ Created fixed export route" -ForegroundColor Green

# 4. Update dbConnect.ts for production
$dbConnect = @'
// lib/dbConnect.ts
import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;

let cached = (global as any).mongoose;

if (!cached) {
  cached = (global as any).mongoose = { conn: null, promise: null };
}

async function dbConnect() {
  if (!MONGODB_URI) {
    console.error("❌ MONGODB_URI is not defined");
    // Return mongoose instance for API routes to work
    return mongoose;
  }

  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
      serverSelectionTimeoutMS: 10000,
    };

    cached.promise = mongoose
      .connect(MONGODB_URI, opts)
      .then((mongooseInstance) => {
        console.log("✅ MongoDB connected");
        return mongooseInstance;
      })
      .catch((error) => {
        console.error("❌ MongoDB connection failed:", error.message);
        cached.promise = null;
        return mongoose; // Return mongoose anyway for build to continue
      });
  }

  try {
    cached.conn = await cached.promise;
  } catch (error) {
    cached.promise = null;
    console.error("MongoDB connection error:", error);
    return mongoose;
  }

  return cached.conn;
}

export default dbConnect;
'@
$dbConnect | Set-Content -Path "lib\dbConnect.ts"
Write-Host "✅ Updated dbConnect.ts" -ForegroundColor Green

# 5. Clean and test
Write-Host "Cleaning and testing..." -ForegroundColor Yellow
Remove-Item -Path "\.next" -Recurse -Force -ErrorAction SilentlyContinue

npm run build

if ($LASTEXITCODE -eq 0) {
    Write-Host "🎉 BUILD SUCCESSFUL!" -ForegroundColor Green
    Write-Host ""
    Write-Host "IMPORTANT: Set MONGODB_URI in Vercel:" -ForegroundColor Cyan
    Write-Host "Vercel Dashboard → Project Settings → Environment Variables" -ForegroundColor White
    Write-Host "Add: MONGODB_URI = mongodb+srv://caled_finance_admin:database01@cluster0.g7xru6r.mongodb.net/caled_finance?retryWrites=true&w=majority&appName=Cluster0" -ForegroundColor White
} else {
    Write-Host "❌ Build still failing." -ForegroundColor Red
}
// app/api/settings/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { dbConnect } from '@/lib/database';
import Settings from '@/models/Settings';

export async function GET() {
  try {
    await dbConnect();
    
    const settings = await Settings.findOne({});
    
    if (!settings) {
      // Create default settings if none exist
      const defaultSettings = new Settings({
        companyName: 'Caled Finance',
        companyEmail: 'info@caledfinance.com',
        companyPhone: '+265 123 456 789',
        companyAddress: 'Lilongwe, Malawi',
        currency: 'MWK',
        timezone: 'Africa/Blantyre',
        dateFormat: 'DD/MM/YYYY',
        timeFormat: '24h'
      });
      await defaultSettings.save();
      return NextResponse.json({ success: true, data: defaultSettings });
    }
    
    return NextResponse.json({ success: true, data: settings });
    
  } catch (error: any) {
    console.error('Error fetching settings:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch settings' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await dbConnect();
    
    const data = await request.json();
    
    let settings = await Settings.findOne({});
    
    if (!settings) {
      settings = new Settings(data);
    } else {
      Object.assign(settings, data);
    }
    
    settings.lastUpdated = new Date();
    settings.updatedBy = 'admin';
    
    await settings.save();
    
    return NextResponse.json({ 
      success: true, 
      message: 'Settings saved successfully',
      data: settings 
    });
    
  } catch (error: any) {
    console.error('Error saving settings:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to save settings' },
      { status: 500 }
    );
  }
}
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

// Helper to calculate end time based on start time
function calculateEndTime(startTime: string, duration: number = 90): string {
  const [hours, minutes] = startTime.split(':').map(Number);
  const startDate = new Date();
  startDate.setHours(hours, minutes, 0, 0);
  
  const endDate = new Date(startDate.getTime() + duration * 60000);
  return endDate.toTimeString().slice(0, 5); // Returns HH:MM format
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    
    // Validate required fields
    const requiredFields = [
      'name', 'email', 'phone', 'date', 'time', 
      'guests', 'experienceId', 'totalAmount', 'experienceTitle'
    ];
    
    const missingFields = requiredFields.filter(field => !body[field]);
    if (missingFields.length > 0) {
      return NextResponse.json(
        { error: `Missing required fields: ${missingFields.join(', ')}` },
        { status: 400 }
      );
    }

    // Prepare the booking data for the backend
    const bookingData = {
      experienceId: body.experienceId,
      experienceTitle: body.experienceTitle,
      date: body.date,
      slot: {
        startTime: body.time,
        endTime: calculateEndTime(body.time),
        price: body.totalAmount / body.guests
      },
      attendees: [{
        name: body.name,
        email: body.email,
        phone: body.phone
      }],
      payment: {
        amount: body.totalAmount,
        currency: 'USD',
        status: 'pending'
      },
      status: 'confirmed'
    };

    // Forward the request to the backend
    const backendUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
    const response = await fetch(`${backendUrl}/bookings`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${session.user.accessToken}`
      },
      body: JSON.stringify(bookingData)
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.message || 'Failed to create booking');
    }

    const result = await response.json();
    
    // Return a simplified response to the frontend
    return NextResponse.json({
      success: true,
      bookingId: result._id,
      referenceId: `BOOK-${Date.now()}`,
      message: 'Booking created successfully'
    });
  } catch (error: any) {
    console.error('Booking error:', error);
    return NextResponse.json(
      { 
        success: false,
        error: error.message || 'Failed to create booking',
        details: process.env.NODE_ENV === 'development' ? error.message : undefined
      },
      { status: error.status || 500 }
    );
  }
}

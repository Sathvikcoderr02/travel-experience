import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { getToken } from 'next-auth/jwt';
import { NextApiRequest } from 'next';

// Helper to calculate end time based on start time
function calculateEndTime(startTime: string, duration: number = 90): string {
  const [hours, minutes] = startTime.split(':').map(Number);
  const startDate = new Date();
  startDate.setHours(hours, minutes, 0, 0);
  
  const endDate = new Date(startDate.getTime() + duration * 60000);
  return endDate.toTimeString().slice(0, 5); // Returns HH:MM format
}

export async function POST(request: Request) {
  console.log('=== New Booking Request ===');
  console.log('Request URL:', request.url);
  console.log('Request Headers:', Object.fromEntries(request.headers.entries()));
  
  try {
    // Check for token in Authorization header
    const authHeader = request.headers.get('authorization');
    const token = authHeader && authHeader.split(' ')[1];
    console.log('Auth Token Present:', !!token);

    if (!token) {
      console.log('No token in header, checking session...');
      const session = await getServerSession(authOptions);
      console.log('Session data:', session);
      
      if (!session?.user?.id) {
        console.error('No valid session or token found');
        return NextResponse.json(
          { error: 'Unauthorized - No valid session or token' },
          { status: 401 }
        );
      }
      console.log('Using session user ID:', session.user.id);
    }

    const body = await request.json();
    console.log('Request Body:', JSON.stringify(body, null, 2));
    
    // Validate required fields
    const requiredFields = [
      'guests', 'experienceId', 'totalAmount', 'experienceTitle'
    ];
    
    const missingFields = requiredFields.filter(field => !body[field]);
    if (missingFields.length > 0) {
      const errorMsg = `Missing required fields: ${missingFields.join(', ')}`;
      console.error('Validation Error:', errorMsg);
      return NextResponse.json(
        { error: errorMsg },
        { status: 400 }
      );
    }

    // Get the user ID from either the token or session
    let userId = '';
    if (token) {
      console.log('Decoding token...');
      const decoded = await getToken({ req: request as unknown as NextApiRequest });
      console.log('Decoded token:', decoded);
      userId = decoded?.sub || '';
    } else {
      console.log('Getting user ID from session...');
      const session = await getServerSession(authOptions);
      userId = session?.user?.id || '';
    }
    
    if (!userId) {
      console.error('No user ID found in token or session');
      return NextResponse.json(
        { error: 'Unable to determine user identity' },
        { status: 401 }
      );
    }

    // Prepare the booking data for the backend
    const bookingData = {
      userId,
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
        ...(token && { 'Authorization': `Bearer ${token}` })
      },
      body: JSON.stringify({
        ...bookingData,
        userId // Make sure userId is included in the request
      })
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

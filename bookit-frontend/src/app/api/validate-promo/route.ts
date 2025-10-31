import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { code, amount, experienceId } = await request.json();
    
    if (!code) {
      return NextResponse.json(
        { isValid: false, message: 'Promo code is required' },
        { status: 400 }
      );
    }
    
    // Call your backend API to validate the promo code
    const response = await fetch('http://localhost:3001/promo-codes/validate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ 
        code: code.toUpperCase(), 
        orderAmount: amount,
        experienceId 
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      return NextResponse.json(
        { isValid: false, message: error.message || 'Invalid promo code' },
        { status: 400 }
      );
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error validating promo code:', error);
    return NextResponse.json(
      { isValid: false, message: 'Failed to validate promo code' },
      { status: 500 }
    );
  }
}

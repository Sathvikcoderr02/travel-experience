'use client';

import { useState, useCallback, useEffect } from 'react';
import { useForm, SubmitHandler } from 'react-hook-form';
import { useRouter, useSearchParams } from 'next/navigation';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Experience as APIExperience } from '@/lib/api/experiences';
import { PromoCodeInput } from './PromoCodeInput';

// Extend the API Experience type with our local properties
interface Experience extends Omit<APIExperience, 'slots'> {
  slots?: Array<{
    _id?: string;
    date: string;
    startTime: string;
    endTime: string;
    maxGuests: number;
    price?: number;
  }>;
}

const schema = yup.object({
  firstName: yup.string().required('First name is required'),
  lastName: yup.string().required('Last name is required'),
  email: yup.string().email('Invalid email').required('Email is required'),
  phone: yup.string().required('Phone number is required'),
  specialRequests: yup.string().optional().default(''),
  promoCode: yup.string().optional().default(''),
  date: yup.string().required('Date is required'),
  time: yup.string().required('Time is required'),
  guests: yup.number().required('Number of guests is required').min(1, 'At least 1 guest is required'),
}).required();

type FormData = yup.InferType<typeof schema>;

type CheckoutFormProps = {
  experience: Experience;
  initialValues: {
    date: string;
    time: string;
    guests: number;
  };
};

export function CheckoutForm({ experience, initialValues }: CheckoutFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Promo code state
  const [appliedPromoCode, setAppliedPromoCode] = useState('');
  const [promoDiscount, setPromoDiscount] = useState(0);
  const [promoError, setPromoError] = useState('');
  
  // Price state
  const [originalPrice, setOriginalPrice] = useState(experience.price * initialValues.guests);
  const [finalPrice, setFinalPrice] = useState(experience.price * initialValues.guests);

  // Initialize form
  const form = useForm<FormData>({
    resolver: yupResolver(schema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      specialRequests: '',
      promoCode: '',
      ...initialValues,
    },
  });

  // Calculate the subtotal based on the selected date/time slot
  const calculateSubtotal = useCallback(() => {
    const guests = form.watch('guests') || 1;
    const selectedDate = form.watch('date');
    const selectedTime = form.watch('time');
    
    if (selectedDate && selectedTime && experience.slots) {
      const slot = experience.slots.find(s => 
        s.date === selectedDate && s.startTime === selectedTime
      );
      
      if (slot?.price !== undefined) {
        return slot.price * guests;
      }
    }
    
    return experience.price * guests;
  }, [experience, form]);
  
  // Calculate the total price with tax and promo discount
  const calculateTotal = useCallback(() => {
    const subtotal = calculateSubtotal();
    const tax = subtotal * 0.1; // 10% tax
    return Math.max(0, subtotal + tax - promoDiscount);
  }, [calculateSubtotal, promoDiscount]);
  
  // Calculate the total price
  const subtotal = calculateSubtotal();
  const tax = subtotal * 0.1; // 10% tax for example
  const total = Math.max(0, subtotal + tax - promoDiscount);
  
  // Update final price when dependencies change
  useEffect(() => {
    const newSubtotal = calculateSubtotal();
    setOriginalPrice(newSubtotal);
    setFinalPrice(Math.max(0, newSubtotal + (newSubtotal * 0.1) - promoDiscount));
  }, [calculateSubtotal, promoDiscount]);
  
  // Handle promo code application
  const handlePromoCodeApply = useCallback(async (code: string, discount: number) => {
    setAppliedPromoCode(code);
    setPromoDiscount(discount);
    setPromoError('');
    form.setValue('promoCode', code);
  }, [form]);
  
  // Handle promo code removal
  const handlePromoCodeRemove = useCallback(() => {
    setAppliedPromoCode('');
    setPromoDiscount(0);
    setPromoError('');
    form.setValue('promoCode', '');
  }, [form]);

  const { register, handleSubmit, formState: { errors }, watch } = form;

  const selectedDate = watch('date');
  const selectedTime = watch('time');
  const guestCount = watch('guests', initialValues.guests);

  const selectedSlot = experience.slots?.find(
    (slot) => slot.date === selectedDate && slot.startTime === selectedTime
  );

  const onSubmit: SubmitHandler<FormData> = async (data) => {
    if (!selectedSlot) {
      setError('Please select a valid time slot');
      return;
    }

    setIsLoading(true);
    try {
      const bookingData = {
        experienceId: experience._id,
        slotId: selectedSlot._id, // Changed from id to _id to match the type definition
        date: selectedDate,
        time: selectedTime,
        guests: guestCount,
        contactInfo: {
          firstName: data.firstName,
          lastName: data.lastName,
          email: data.email,
          phone: data.phone,
        },
        specialRequests: data.specialRequests,
        promoCode: appliedPromoCode ? appliedPromoCode : undefined,
        discountAmount: promoDiscount ? promoDiscount : 0,
        amount: total,
      };

      // In a real app, this would be an API call
      // const result = await bookExperience(bookingData);
      
      // Mock booking
      const result = {
        success: true,
        bookingId: `B${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
        paymentIntent: `pi_${Math.random().toString(36).substr(2, 24)}`,
      };

      // Redirect to confirmation page with booking details
      router.push(`/booking-confirmation?bookingId=${result.bookingId}&experienceId=${experience._id}`);
    } catch (err) {
      console.error('Booking failed:', err);
      setError('Failed to process booking. Please try again.');
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div>
        <h2 className="text-lg font-medium text-gray-900 mb-4">Contact Information</h2>
        <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-6">
          <div className="sm:col-span-3">
            <label htmlFor="firstName" className="block text-sm font-medium text-gray-700">
              First name <span className="text-red-500">*</span>
            </label>
            <div className="mt-1">
              <input
                type="text"
                id="firstName"
                {...register('firstName')}
                className={`block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm ${
                  errors.firstName ? 'border-red-300' : 'border'
                }`}
              />
              {errors.firstName && (
                <p className="mt-1 text-sm text-red-600">{errors.firstName.message}</p>
              )}
            </div>
          </div>

          <div className="sm:col-span-3">
            <label htmlFor="lastName" className="block text-sm font-medium text-gray-700">
              Last name <span className="text-red-500">*</span>
            </label>
            <div className="mt-1">
              <input
                type="text"
                id="lastName"
                {...register('lastName')}
                className={`block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm ${
                  errors.lastName ? 'border-red-300' : 'border'
                }`}
              />
              {errors.lastName && (
                <p className="mt-1 text-sm text-red-600">{errors.lastName.message}</p>
              )}
            </div>
          </div>

          <div className="sm:col-span-4">
            <label htmlFor="email" className="block text-sm font-medium text-gray-700">
              Email address <span className="text-red-500">*</span>
            </label>
            <div className="mt-1">
              <input
                id="email"
                type="email"
                autoComplete="email"
                {...register('email')}
                className={`block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm ${
                  errors.email ? 'border-red-300' : 'border'
                }`}
              />
              {errors.email && (
                <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
              )}
            </div>
          </div>

          <div className="sm:col-span-4">
            <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
              Phone number <span className="text-red-500">*</span>
            </label>
            <div className="mt-1">
              <input
                type="tel"
                id="phone"
                {...register('phone')}
                className={`block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm ${
                  errors.phone ? 'border-red-300' : 'border'
                }`}
              />
              {errors.phone && (
                <p className="mt-1 text-sm text-red-600">{errors.phone.message}</p>
              )}
            </div>
          </div>
        </div>
      </div>

      <div>
        <h2 className="text-lg font-medium text-gray-900 mb-4">Booking Details</h2>
        <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-6">
          <div className="sm:col-span-3">
            <label htmlFor="date" className="block text-sm font-medium text-gray-700">
              Date
            </label>
            <div className="mt-1">
              <input
                type="text"
                id="date"
                value={selectedDate ? new Date(selectedDate).toLocaleDateString('en-US', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                }) : ''}
                readOnly
                className="block w-full rounded-md border border-gray-300 bg-gray-50 py-2 px-3 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
              />
            </div>
          </div>

          <div className="sm:col-span-3">
            <label htmlFor="time" className="block text-sm font-medium text-gray-700">
              Time
            </label>
            <div className="mt-1">
              <select
                id="time"
                {...register('time')}
                className="block w-full rounded-md border border-gray-300 py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
              >
                <option value="">Select a time</option>
                {experience.availableSlots
                  .filter((slot: { date: string }) => slot.date === selectedDate)
                  .map((slot: { date: string; startTime: string; endTime: string; availableSpots: number }) => (
                    <option key={slot.startTime} value={slot.startTime}>
                      {slot.startTime} - {slot.endTime} ({slot.availableSpots} spots left)
                    </option>
                  ))}
              </select>
            </div>
          </div>

          <div className="sm:col-span-3">
            <label htmlFor="guests" className="block text-sm font-medium text-gray-700">
              Number of guests
            </label>
            <div className="mt-1">
              <select
                id="guests"
                {...register('guests', { valueAsNumber: true })}
                className="block w-full rounded-md border border-gray-300 py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
              >
                {Array.from({ length: experience.maxGroupSize }, (_, i) => i + 1).map((num) => (
                  <option key={num} value={num}>
                    {num} {num === 1 ? 'person' : 'people'}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      <div>
        <h2 className="text-lg font-medium text-gray-900 mb-4">Special Requests</h2>
        <div className="mt-1">
          <textarea
            id="specialRequests"
            rows={4}
            {...register('specialRequests')}
            className="block w-full rounded-md border border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
            placeholder="Any special requirements or requests?"
          />
        </div>
      </div>
      <div className="mt-4">
        <PromoCodeInput
          amount={subtotal}
          onApply={handlePromoCodeApply}
          onRemove={handlePromoCodeRemove}
          appliedCode={appliedPromoCode}
          discountAmount={promoDiscount}
        />
        {promoError && (
          <p className="mt-1 text-sm text-red-600">{promoError}</p>
        )}
      </div>

      <div className="border-t border-gray-200 pt-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Payment</h2>
        <div className="bg-gray-50 p-4 rounded-lg">
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-600">Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            {appliedPromoCode && (
              <div className="flex justify-between">
                <span className="text-gray-600">Promo Code ({appliedPromoCode})</span>
                <span className="text-green-600">-${promoDiscount.toFixed(2)}</span>
              </div>
            )}
            <div className="border-t border-gray-200 pt-2 mt-2">
              <div className="flex justify-between font-medium text-gray-900">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="pt-6">
        {error && (
          <div className="mb-4 rounded-md bg-red-50 p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg
                  className="h-5 w-5 text-red-400"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading || !selectedSlot}
          className={`w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 ${
            isLoading || !selectedSlot ? 'opacity-50 cursor-not-allowed' : ''
          }`}
        >
          {isLoading ? 'Processing...' : 'Complete Booking'}
        </button>

        <p className="mt-3 text-center text-sm text-gray-500">
          You wont be charged until the host accepts your booking request.
        </p>
      </div>
    </form>
  );
}

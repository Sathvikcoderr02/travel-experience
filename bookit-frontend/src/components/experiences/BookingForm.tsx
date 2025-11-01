'use client';

import { useState, useMemo, useEffect, useCallback } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { useAuth } from '@/contexts/AuthContext';

declare module 'next-auth' {
  interface Session {
    accessToken?: string;
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
    };
  }
}
import { format, addDays, isAfter, isBefore, isSameDay, parseISO } from 'date-fns';
import { apiClient } from '@/lib/api/client';
import { CalendarIcon, UserGroupIcon } from '@heroicons/react/24/outline';
import { PromoCodeInput } from '../checkout/PromoCodeInput';
import { DateRange } from 'react-date-range';
import 'react-date-range/dist/styles.css';
import 'react-date-range/dist/theme/default.css';
import type { SubmitHandler } from 'react-hook-form';
import type { Experience as APIExperience } from '@/lib/api/experiences';

// Define the slot type based on the actual data structure
interface ExperienceSlot {
  _id?: string;
  startTime: string;
  endTime: string;
  availableSeats: number;
  price: number;
  date: string | Date;
  slotId?: string;
  value?: string;
  label?: string;
}

// Extend the API Experience type with our local properties
interface Experience extends Omit<APIExperience, 'slots'> {
  slots: ExperienceSlot[];
}

type Attendee = {
  name: string;
  email: string;
  phone: string;
};

type BookingFormData = {
  date: string;
  time: string;
  guests: number;
  attendees: Attendee[];
  promoCode?: string;
  specialRequests?: string;
};

type BookingFormProps = {
  experience: Experience & {
    slots: ExperienceSlot[];
  };
  onClose: () => void;
};

export function BookingForm({ experience, onClose }: BookingFormProps) {
  // State management
  const [showDatePicker, setShowDatePicker] = useState<boolean>(false);
  const [selectedDate, setSelectedDate] = useState<Date>(addDays(new Date(), 1));
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [bookingSuccess, setBookingSuccess] = useState<boolean>(false);
  const [bookingRef, setBookingRef] = useState<string>('');
  const [bookingError, setBookingError] = useState<string>('');
  const [appliedPromoCode, setAppliedPromoCode] = useState<string | null>(null);
  const [promoDiscount, setPromoDiscount] = useState<number>(0);
  const [promoError, setPromoError] = useState<string>('');
  const { user, isAuthenticated, loading } = useAuth();
  
  // Form handling with react-hook-form
  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
    getValues,
    setError,
    clearErrors,
    control
  } = useForm<BookingFormData>({
    defaultValues: {
      date: format(selectedDate, 'yyyy-MM-dd'),
      time: '',
      guests: 1,
      attendees: [{
        name: '',
        email: '',
        phone: ''
      }],
      promoCode: '',
      specialRequests: ''
    }
  });

  const { fields, append, remove } = useFieldArray<BookingFormData>({
    control,
    name: 'attendees'
  });

  // Initialize attendees array based on guest count
  useEffect(() => {
    const currentGuests = watch('guests') || 1;
    const currentAttendees = watch('attendees') || [];
    
    if (currentAttendees.length < currentGuests) {
      const newAttendees = [...currentAttendees];
      while (newAttendees.length < currentGuests) {
        newAttendees.push({ name: '', email: '', phone: '' });
      }
      setValue('attendees', newAttendees);
    } else if (currentAttendees.length > currentGuests) {
      setValue('attendees', currentAttendees.slice(0, currentGuests));
    }
  }, [watch('guests'), watch('attendees'), setValue]);

  // Helper function to format dates for comparison
  const formatDateForComparison = (date: Date | string): string => {
    if (!date) return '';
    try {
      const d = new Date(date);
      // Check if the date is valid
      if (isNaN(d.getTime())) {
        return '';
      }
      return format(d, 'yyyy-MM-dd');
    } catch (error) {
      console.error('Error formatting date:', error);
      return '';
    }
  };

  // Watch form values with proper typing
  const formValues = watch();
  const currentGuests = watch('guests');
  
  // Get the selected slot based on form values
  const availableSlots = useMemo<ExperienceSlot[]>(() => {
    if (!selectedDate) return [];
    return experience.slots
      .filter(slot => {
        try {
          const slotDate = new Date(slot.date);
          return (
            !isNaN(slotDate.getTime()) &&
            formatDateForComparison(slotDate) === formatDateForComparison(selectedDate) &&
            slot.availableSeats >= currentGuests
          );
        } catch (error) {
          console.error('Error processing slot date:', error, slot);
          return false;
        }
      })
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  }, [experience.slots, selectedDate, currentGuests, formatDateForComparison]);

  const handleSlotClick = (date: string | Date, time: string) => {
    try {
      const slotDate = new Date(date);
      if (isNaN(slotDate.getTime())) {
        throw new Error('Invalid date');
      }
      setSelectedDate(slotDate);
      setSelectedTime(time);
      setValue('date', format(slotDate, 'yyyy-MM-dd'), { shouldValidate: true });
      setValue('time', time, { shouldValidate: true });
      setShowDatePicker(false);
      // Clear any previous time selection errors
      clearErrors('time');
    } catch (error) {
      console.error('Error handling slot click:', error);
      setBookingError('Failed to select time slot. Please try again.');
    }
  };


  // Group slots by date
  const slotsByDate = (experience.slots || []).reduce<Record<string, ExperienceSlot[]>>((acc, slot) => {
    try {
      const slotDate = slot.date ? format(new Date(slot.date), 'yyyy-MM-dd') : null;
      if (!slotDate) return acc;
      
      if (!acc[slotDate]) {
        acc[slotDate] = [];
      }
      acc[slotDate].push(slot);
      return acc;
    } catch (error) {
      console.error('Error processing slot date:', error, slot);
      return acc;
    }
  }, {});

  // Get available times for the selected date
  const availableTimes = (() => {
    const slotsForDate = Object.entries(slotsByDate).find(([date]) => 
      formatDateForComparison(date) === formatDateForComparison(selectedDate)
    )?.[1] || [];

    // Process each slot to create sub-slots based on available seats
    const processedSlots = slotsForDate.flatMap(slot => {
      const subSlots = [];
      const start = new Date(`2000-01-01T${slot.startTime}`);
      const end = new Date(`2000-01-01T${slot.endTime}`);
      const durationMs = end.getTime() - start.getTime();
      const seatsPerSubSlot = 1; // Each sub-slot represents 1 seat
      const totalSubSlots = slot.availableSeats;

      for (let i = 0; i < totalSubSlots; i++) {
        const subSlotStart = new Date(start.getTime() + (durationMs / totalSubSlots) * i);
        const subSlotEnd = new Date(start.getTime() + (durationMs / totalSubSlots) * (i + 1));
        
        subSlots.push({
          ...slot,
          startTime: subSlotStart.toTimeString().slice(0, 5),
          endTime: subSlotEnd.toTimeString().slice(0, 5),
          availableSeats: seatsPerSubSlot,
          originalSlotId: slot._id,
          isSubSlot: true
        });
      }

      return subSlots;
    });

    return processedSlots.map((slot, index) => ({
      ...slot,
      value: slot.startTime,
      label: `${slot.startTime} (1 spot left)`,
      slotId: slot._id || `subslot-${index}`,
      availableSeats: 1
    }));
  })();

  const onSubmit: SubmitHandler<BookingFormData> = async (data, event) => {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    
    if (isLoading) return;
    
    try {
      setIsLoading(true);
      setBookingError('');
      
      // Validate time slot is selected
      if (!data.time) {
        setError('time', {
          type: 'manual',
          message: 'Please select a time slot',
        });
        setIsLoading(false);
        return;
      }
      
      // Find the selected slot
      const selectedSlot = experience.slots.find(slot => 
        formatDateForComparison(slot.date) === formatDateForComparison(selectedDate) &&
        slot.startTime === data.time
      );

      if (!selectedSlot) {
        setError('time', {
          type: 'manual',
          message: 'Please select a valid time slot',
        });
        setIsLoading(false);
        return;
      }

      if (data.guests > (selectedSlot.availableSeats || 0)) {
        throw new Error(`Only ${selectedSlot.availableSeats} spots available for this time slot`);
      }

      // Calculate total amount
      const subtotal = selectedSlot.price * data.guests;
      const totalAmount = subtotal - promoDiscount;

          // Get user ID from session
      if (!isAuthenticated || !user?.id) {
        throw new Error('Please log in to book an experience');
      }

      // Prepare the booking data for the backend
      const bookingData = {
        userId: user.id,
        experienceId: experience._id,
        experienceTitle: experience.title,
        date: data.date,
        slot: {
          startTime: selectedSlot.startTime,
          endTime: selectedSlot.endTime,
          price: selectedSlot.price
        },
        attendees: data.attendees.slice(0, data.guests).map(attendee => ({
          name: attendee.name.trim(),
          email: attendee.email.trim().toLowerCase(),
          phone: attendee.phone.trim()
        })),
        payment: {
          amount: totalAmount,
          currency: 'USD',
          status: 'pending'
        },
        promoCode: appliedPromoCode || undefined,
        discountAmount: promoDiscount,
        status: 'confirmed',
        specialRequests: data.specialRequests?.trim() || ''
      };

      // Submit booking using the apiClient
      interface BookingResponse {
        referenceId: string;
        _id: string;
      }
      
      const result = await apiClient.post<BookingResponse>('/bookings', bookingData);
      setBookingRef(result.referenceId || result._id);
      setBookingSuccess(true);
      
    } catch (error: any) {
      console.error('Booking error:', error);
      
      // Handle 401 Unauthorized errors specifically
      if (error.response?.status === 401) {
        setBookingError('Your session has expired. Please refresh the page and log in again.');
      } else {
        // For other errors, show the error message from the server or a generic message
        const errorMessage = error.response?.data?.message || 
                           error.message || 
                           'Failed to submit booking. Please try again.';
        setBookingError(errorMessage);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const calculateTotal = (): number => {
    if (!selectedDate) return experience.price * (watch('guests') || 1);
    
    try {
      const formattedSelectedDate = formatDateForComparison(selectedDate);
      if (!formattedSelectedDate) return experience.price * (watch('guests') || 1);

      const selectedSlot = experience.slots?.find(slot => {
        const slotDate = formatDateForComparison(slot.date);
        return slotDate && formattedSelectedDate && slotDate === formattedSelectedDate && slot.startTime === watch('time');
      });
      
      const pricePerPerson = selectedSlot?.price || experience.price;
      const subtotal = pricePerPerson * (watch('guests') || 1);
      return Math.max(0, subtotal - promoDiscount);
    } catch (error) {
      console.error('Error calculating total:', error);
      return Math.max(0, (experience.price * (watch('guests') || 1)) - promoDiscount);
    }
  };

  if (bookingSuccess) {
    return (
      <div className="bg-white shadow rounded-lg p-6 mt-6">
        <div className="text-center">
          <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100">
            <svg className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h3 className="mt-3 text-lg font-medium text-gray-900">Booking Confirmed!</h3>
          <p className="mt-2 text-sm text-gray-500">
            Your booking reference is: <span className="font-mono font-bold">{bookingRef}</span>
          </p>
          <div className="mt-6">
            <button
              onClick={() => {
                const invoiceContent = `
                  ===== BOOKING CONFIRMATION =====
                  Reference: ${bookingRef}
                  Date: ${new Date().toLocaleDateString()}
                  
                  CUSTOMER DETAILS:
                  Name: ${watch('attendees.0.name')}
                  Email: ${watch('attendees.0.email')}
                  Phone: ${watch('attendees.0.phone')}
                  
                  BOOKING DETAILS:
                  Experience: ${experience.title}
                  Date: ${watch('date')}
                  Time: ${watch('time')}
                  Guests: ${watch('guests')}
                  
                  PRICE DETAILS:
                  Base Price: $${experience.price} x ${watch('guests')} guests
                  ${appliedPromoCode ? `Promo Code (${appliedPromoCode}): -$${promoDiscount.toFixed(2)}\n` : ''}
                  Total: $${(experience.price * watch('guests') - promoDiscount).toFixed(2)}
                  
                  Thank you for your booking!
                `;
                
                const blob = new Blob([invoiceContent], { type: 'text/plain' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `booking-${bookingRef}.txt`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
              }}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              Download Invoice
            </button>
            <button
              onClick={onClose}
              className="ml-3 inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              Close
            </button>
          </div>
          <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100">
            <svg
              className="h-6 w-6 text-green-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
          <h3 className="mt-3 text-lg font-medium text-green-800">Booking confirmed!</h3>
          <p className="mt-2 text-sm text-green-700">
            Your booking for {experience.title} on {format(selectedDate, 'MMMM d, yyyy')} has been confirmed.
          </p>
          <div className="mt-6">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (status === 'loading') {
    return (
      <div className="bg-white shadow rounded-lg p-6 mt-6">
        <div className="text-center py-4">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
          <p className="mt-2 text-gray-600">Checking authentication...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white shadow rounded-lg p-6 mt-6">
      <h3 className="text-lg font-medium text-gray-900 mb-4">Book your experience</h3>
      
      <form onSubmit={(e) => {
        e.preventDefault();
        handleSubmit(onSubmit)(e);
      }} className="space-y-4">
        {/* Available Slots Summary */}
        <div className="mb-6">
          <h4 className="text-sm font-medium text-gray-700 mb-2">Available Dates & Times</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 max-h-48 overflow-y-auto p-2 border rounded-md">
            {Object.entries(slotsByDate).map(([date, slots]) => (
              <div key={date} className="border rounded p-2 bg-white">
                <div className="font-medium text-sm text-black">
                  {format(new Date(date), 'EEE, MMM d')}
                </div>
                <div className="mt-1 space-y-1 text-black">
                  {slots.map((slot, idx) => {
                    const isSelected = 
                      format(new Date(slot.date), 'yyyy-MM-dd') === format(selectedDate, 'yyyy-MM-dd') && 
                      slot.startTime === selectedTime;
                    
                    return (
                      <div 
                        key={idx} 
                        className={`text-sm p-1 rounded cursor-pointer ${isSelected ? 'bg-blue-100' : 'hover:bg-gray-50'}`}
                        onClick={() => handleSlotClick(slot.date, slot.startTime)}
                      >
                        {slot.startTime} - {slot.endTime}: {slot.availableSeats} spot{slot.availableSeats !== 1 ? 's' : ''}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
            {Object.keys(slotsByDate).length === 0 && (
              <div className="text-sm text-black col-span-full text-center py-2">
                No available slots found
              </div>
            )}
          </div>
        </div>

        {/* Date Picker */}
        <div>
          <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-1">
            Date
          </label>
          <div className="relative">
            <div
              className="flex items-center justify-between w-full px-3 py-2 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm cursor-pointer"
              onClick={() => setShowDatePicker(!showDatePicker)}
            >
              <span className="text-gray-900">{format(selectedDate, 'EEEE, MMMM d, yyyy')}</span>
              <CalendarIcon className="h-5 w-5 text-gray-400" />
            </div>
            {showDatePicker && (
              <div className="absolute z-10 mt-1 bg-white border border-gray-300 rounded-md shadow-lg">
                <DateRange
                  editableDateInputs={true}
                  onChange={(ranges) => {
                    if (ranges.selection?.startDate) {
                      setSelectedDate(ranges.selection.startDate);
                      setShowDatePicker(false);
                    }
                  }}
                  moveRangeOnFirstSelection={false}
                  ranges={[
                    {
                      startDate: selectedDate,
                      endDate: selectedDate,
                      key: 'selection',
                    },
                  ]}
                  minDate={new Date()}
                  disabledDates={(experience.slots || [])
                    .filter(slot => slot.availableSeats === 0)
                    .map(slot => new Date(slot.date))}
                />
              </div>
            )}
          </div>
        </div>

        {/* Time Slot */}
        <div>
          <label htmlFor="time" className="block text-sm font-medium text-gray-700 mb-1">
            Time
          </label>
          <select
            id="time"
            className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md text-gray-900 bg-white"
            {...register('time', { required: 'Please select a time slot' })}
            value={selectedTime}
            onChange={(e) => {
              const selectedTime = e.target.value;
              setSelectedTime(selectedTime);
              // Update the form value
              setValue('time', selectedTime, { shouldValidate: true });
            }}
          >
            <option value="" className="text-gray-900">Select a time</option>
            {availableTimes.length > 0 ? (
              availableTimes.map((time) => (
                <option key={time.value} value={time.value} className="text-gray-900">
                  {time.label}
                </option>
              ))
            ) : (
              <option disabled className="text-gray-900">No available slots for this date</option>
            )}
          </select>
          {errors.time && (
            <p className="mt-1 text-sm text-red-600">{errors.time.message}</p>
          )}
        </div>

        {/* Guest Count */}
        <div>
          <label htmlFor="guests" className="block text-sm font-medium text-gray-700 mb-1">
            Guests
          </label>
          <div className="mt-1 relative rounded-md shadow-sm">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <UserGroupIcon className="h-5 w-5 text-gray-900" />
            </div>
            <select
              id="guests"
              className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full pl-10 pr-12 sm:text-sm border-gray-300 rounded-md text-gray-900"
              {...register('guests', { 
                required: 'Number of guests is required',
                valueAsNumber: true,
                min: { value: 1, message: 'At least 1 guest is required' },
                max: { 
                  value: experience.maxGroupSize, 
                  message: `Maximum ${experience.maxGroupSize} guests allowed` 
                }
              })}
              defaultValue={1}
            >
              {Array.from({ length: Math.min(experience.maxGroupSize || 10, 10) }, (_, i) => i + 1).map((num) => (
                <option key={num} value={num} className="text-gray-900">
                  {num} {num === 1 ? 'person' : 'people'}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Attendee Information */}
        <div className="space-y-4">
          <h4 className="text-sm font-medium text-gray-700">Attendee Information</h4>
          {fields.map((field, index) => (
            <div key={field.id} className="bg-gray-50 p-4 rounded-md">
              <h5 className="text-sm font-medium text-gray-700 mb-3">
                Attendee {index + 1}
                {index > 0 && (
                  <button
                    type="button"
                    onClick={() => remove(index)}
                    className="ml-2 text-xs text-red-600 hover:text-red-800"
                  >
                    Remove
                  </button>
                )}
              </h5>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    className="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm text-black"
                    {...register(`attendees.${index}.name`, { required: 'Name is required' })}
                    placeholder="John Doe"
                  />
                  {errors.attendees?.[index]?.name && (
                    <p className="mt-1 text-xs text-red-600">{errors.attendees[index]?.name?.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    className="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm text-black"
                    {...register(`attendees.${index}.email`, {
                      required: 'Email is required',
                      pattern: {
                        value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                        message: 'Invalid email address'
                      }
                    })}
                    placeholder="john@example.com"
                  />
                  {errors.attendees?.[index]?.email && (
                    <p className="mt-1 text-xs text-red-600">{errors.attendees[index]?.email?.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    className="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm text-black"
                    {...register(`attendees.${index}.phone`, {
                      required: 'Phone number is required',
                      pattern: {
                        value: /^[0-9\-\+\(\)\s]{10,}$/,
                        message: 'Please enter a valid phone number'
                      }
                    })}
                    placeholder="+1 (555) 123-4567"
                  />
                  {errors.attendees?.[index]?.phone && (
                    <p className="mt-1 text-xs text-red-600">{errors.attendees[index]?.phone?.message}</p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Promo Code */}
        <div className="mt-2">
          <div className="mt-4">
            <PromoCodeInput
              amount={calculateTotal()}
              onApply={(code, discount) => {
                setAppliedPromoCode(code);
                setPromoDiscount(discount);
                setPromoError('');
              }}
              onRemove={() => {
                setAppliedPromoCode(null);
                setPromoDiscount(0);
              }}
              appliedCode={appliedPromoCode || undefined}
              discountAmount={promoDiscount}
              experienceId={experience._id}
            />
          </div>
          {promoError && (
            <p className="mt-1 text-sm text-red-600">{promoError}</p>
          )}
        </div>

        {/* Special Requests */}
        <div>
          <label htmlFor="specialRequests" className="block text-sm font-medium text-gray-700 mb-1">
            Special Requests (Optional)
          </label>
          <textarea
            id="specialRequests"
            rows={3}
            className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 mt-1 block w-full sm:text-sm border border-gray-300 rounded-md text-gray-900"
            placeholder="Any special requirements or requests?"
            {...register('specialRequests')}
          />
        </div>

        {/* Price Summary */}
        <div className="border-t border-gray-200 pt-4">
          <div className="flex justify-between text-base font-medium text-gray-900">
            <p>Total</p>
            <p>${calculateTotal()}</p>
          </div>
          <p className="mt-0.5 text-sm text-gray-500">
            Includes all taxes and fees
          </p>
        </div>

        {/* Error Message */}
        {bookingError && (
          <div className="rounded-md bg-red-50 p-4">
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
                <p className="text-sm text-red-700">{bookingError}</p>
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex space-x-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isLoading || availableTimes.length === 0}
            className={`flex-1 flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 ${(isLoading || availableTimes.length === 0) ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {isLoading ? 'Processing...' : 'Book Now'}
          </button>
        </div>
      </form>
    </div>
  );
}

'use client';

import { useState } from 'react';
import { useForm, SubmitHandler } from 'react-hook-form';
import { format, addDays } from 'date-fns';
import { CalendarIcon, UserGroupIcon, TagIcon } from '@heroicons/react/24/outline';
import { DateRange } from 'react-date-range';
import 'react-date-range/dist/styles.css';
import 'react-date-range/dist/theme/default.css';
import { Experience as APIExperience } from '@/lib/api/experiences';

// Extend the API Experience type with our local properties
interface Experience extends Omit<APIExperience, 'slots'> {
  slots: Array<{
    _id?: string;
    startTime: string;
    endTime: string;
    availableSeats: number;
    price: number;
    date: string;
  }>;
}

interface TimeSlot {
  _id?: string;
  startTime: string;
  endTime: string;
  availableSeats: number;
  price: number;
  date: string;
}

type BookingFormData = {
  date: string;
  time: string;
  guests: number;
  promoCode?: string;
  specialRequests?: string;
};

type BookingFormProps = {
  experience: Experience;
  onClose: () => void;
};

export function BookingForm({ experience, onClose }: BookingFormProps) {
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showPromoField, setShowPromoField] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date>(addDays(new Date(), 1));
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [promoCode, setPromoCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [bookingError, setBookingError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue
  } = useForm<BookingFormData>({
    defaultValues: {
      date: format(selectedDate, 'yyyy-MM-dd'),
      time: '',
      guests: 1,
      promoCode: '',
      specialRequests: ''
    }
  });

  // Get current guests value from form
  const currentGuests = watch('guests');

  const handleSlotClick = (date: string, time: string) => {
    const slotDate = new Date(date);
    setSelectedDate(slotDate);
    setSelectedTime(time);
    setValue('date', format(slotDate, 'yyyy-MM-dd'));
    setValue('time', time);
    setShowDatePicker(false);
  };

  const formatDateForComparison = (date: Date | string) => {
    const d = new Date(date);
    return d.toISOString().split('T')[0];
  };

  // Group slots by date
  const slotsByDate = (experience.slots || []).reduce<Record<string, TimeSlot[]>>((acc, slot) => {
    try {
      const slotDate = slot.date ? new Date(slot.date).toISOString().split('T')[0] : null;
      if (!slotDate) return acc;
      
      if (!acc[slotDate]) {
        acc[slotDate] = [];
      }
      acc[slotDate].push(slot);
      return acc;
    } catch (error) {
      console.error('Error processing slot:', slot, error);
      return acc;
    }
  }, {});

  // Get available times for the selected date
  const availableTimes = (() => {
    const slotsForDate = Object.entries(slotsByDate).find(([date]) => 
      formatDateForComparison(date) === formatDateForComparison(selectedDate)
    )?.[1] || [];

    return slotsForDate.map(slot => ({
      value: slot.startTime,
      label: `${slot.startTime} - ${slot.endTime} (${slot.availableSeats} spot${slot.availableSeats !== 1 ? 's' : ''} left)`,
      availableSeats: slot.availableSeats,
      price: slot.price,
      slotId: slot._id || `slot-${Math.random().toString(36).substr(2, 9)}`
    }));
  })();

  const onSubmit: SubmitHandler<BookingFormData> = async (data) => {
    if (data.guests > experience.maxGroupSize) {
      setBookingError(`Maximum group size is ${experience.maxGroupSize}`);
      return;
    }

    const selectedSlot = experience.slots.find((slot) => {
        try {
          return (
            formatDateForComparison(new Date(slot.date)) === formatDateForComparison(selectedDate) &&
            slot.startTime === data.time
          );
        } catch (error) {
          console.error('Error finding selected slot:', error);
          return false;
        }
      }
    );

    if (!selectedSlot) {
      setBookingError('Please select a valid time slot');
      return;
    }

    if (data.guests > (selectedSlot?.availableSeats || 0)) {
      setBookingError(`Only ${selectedSlot?.availableSeats} spots available for this time slot`);
      return;
    }

    setIsLoading(true);
    setBookingError('');

    try {
      // In a real app, this would be an API call
      // const result = await bookExperience({
      //   experienceId: experience._id,
      //   slotId: selectedSlot._id,
      //   attendees: guests,
      //   specialRequests: data.specialRequests,
      //   promoCode: data.promoCode,
      // });
      
      // Mock success
      setTimeout(() => {
        setIsLoading(false);
        setBookingSuccess(true);
        // In a real app, you would redirect to a booking confirmation page
        // router.push(`/bookings/${result.bookingId}`);
      }, 1500);
    } catch (error) {
      console.error('Booking failed:', error);
      setBookingError('Failed to book. Please try again.');
      setIsLoading(false);
    }
  };

  const calculateTotal = () => {
    const selectedSlot = experience.slots.find(slot => 
      formatDateForComparison(new Date(slot.date)) === formatDateForComparison(selectedDate) &&
      slot.startTime === watch('time')
    );
    
    const pricePerPerson = selectedSlot?.price || experience.price;
    return (pricePerPerson * (watch('guests') || 1)).toFixed(2);
  };

  if (bookingSuccess) {
    return (
      <div className="bg-green-50 border border-green-200 rounded-lg p-6 mt-6">
        <div className="text-center">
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

  return (
    <div className="bg-white shadow rounded-lg p-6 mt-6">
      <h3 className="text-lg font-medium text-gray-900 mb-4">Book your experience</h3>
      
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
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
              const selectedTimeSlot = availableTimes.find(time => time.value === e.target.value);
              if (selectedTimeSlot) {
                setSelectedDate(new Date(selectedTimeSlot.date));
                setSelectedTime(selectedTimeSlot.value);
              }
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

        {/* Promo Code */}
        {showPromoField ? (
          <div>
            <label htmlFor="promoCode" className="block text-sm font-medium text-gray-700 mb-1">
              Promo Code
            </label>
            <div className="flex">
              <input
                type="text"
                id="promoCode"
                className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md text-gray-900"
                placeholder="Enter promo code"
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
              />
              <button
                type="button"
                className="ml-2 px-3 py-1.5 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                onClick={() => setShowPromoField(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setShowPromoField(true)}
            className="flex items-center text-sm text-indigo-600 hover:text-indigo-500"
          >
            <TagIcon className="h-4 w-4 mr-1" />
            Add promo code
          </button>
        )}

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

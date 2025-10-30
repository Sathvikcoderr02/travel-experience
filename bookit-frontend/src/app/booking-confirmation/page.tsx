import { CheckCircleIcon } from '@heroicons/react/24/outline';
import { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getExperienceById } from '@/lib/api/experiences';

type BookingConfirmationPageProps = {
  searchParams: {
    bookingId: string;
    experienceId: string;
  };
};

export const metadata: Metadata = {
  title: 'Booking Confirmation - BookIt',
  description: 'Your booking has been confirmed!',
};

export default async function BookingConfirmationPage({
  searchParams,
}: BookingConfirmationPageProps) {
  const { bookingId, experienceId } = searchParams;

  if (!bookingId || !experienceId) {
    return notFound();
  }

  // In a real app, we would fetch the booking details from the API
  // const booking = await getBookingById(bookingId);
  
  // Mock data for demonstration
  const experience = await getExperienceById(experienceId);
  
  if (!experience) {
    return notFound();
  }

  // Mock booking details
  const booking = {
    id: bookingId,
    date: '2025-11-15',
    time: '14:00',
    endTime: '16:00',
    guests: 2,
    total: 179.98,
    bookingDate: new Date().toISOString(),
    status: 'confirmed',
  };

  return (
    <div className="bg-white">
      <div className="max-w-7xl mx-auto px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <div className="text-center">
            <CheckCircleIcon 
              className="mx-auto h-16 w-16 text-green-500" 
              aria-hidden="true" 
            />
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
              Booking Confirmed!
            </h1>
            <p className="mt-4 text-lg text-gray-600">
              Thank you for booking with us. Your adventure is all set!
            </p>
          </div>

          <div className="mt-12 bg-gray-50 rounded-lg overflow-hidden shadow">
            <div className="px-6 py-5 border-b border-gray-200 sm:px-6">
              <h3 className="text-lg font-medium leading-6 text-gray-900">
                Booking Details
              </h3>
            </div>
            <div className="px-6 py-5">
              <div className="flex">
                <div className="flex-shrink-0">
                  <img
                    className="h-24 w-24 rounded-lg object-cover"
                    src={experience.images[0]}
                    alt={experience.title}
                  />
                </div>
                <div className="ml-6">
                  <h4 className="text-lg font-medium text-gray-900">
                    {experience.title}
                  </h4>
                  <p className="mt-1 text-sm text-gray-500">
                    {experience.location}
                  </p>
                  <div className="mt-2 flex items-center">
                    <div className="flex items-center">
                      <svg
                        className="h-5 w-5 text-yellow-400"
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                      >
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                      <span className="ml-1 text-sm text-gray-600">
                        {experience.rating.toFixed(1)} ({experience.reviewCount} reviews)
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-y-4 sm:grid-cols-2">
                <div>
                  <p className="text-sm font-medium text-gray-500">Booking Number</p>
                  <p className="mt-1 text-sm text-gray-900">{booking.id}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Date</p>
                  <p className="mt-1 text-sm text-gray-900">
                    {new Date(booking.date).toLocaleDateString('en-US', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Time</p>
                  <p className="mt-1 text-sm text-gray-900">
                    {booking.time} - {booking.endTime}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Guests</p>
                  <p className="mt-1 text-sm text-gray-900">
                    {booking.guests} {booking.guests === 1 ? 'person' : 'people'}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Total Amount</p>
                  <p className="mt-1 text-lg font-medium text-gray-900">
                    ${booking.total.toFixed(2)}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Status</p>
                  <span className="mt-1 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 bg-white border border-gray-200 rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              What's next?
            </h3>
            <ul className="space-y-4">
              <li className="flex items-start">
                <div className="flex-shrink-0">
                  <div className="flex items-center justify-center h-6 w-6 rounded-full bg-green-100">
                    <svg
                      className="h-4 w-4 text-green-600"
                      xmlns="http://www.w3.org/2000/svg"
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
                </div>
                <p className="ml-3 text-sm text-gray-700">
                  We've sent a confirmation email with all the details to your email address.
                </p>
              </li>
              <li className="flex items-start">
                <div className="flex-shrink-0">
                  <div className="flex items-center justify-center h-6 w-6 rounded-full bg-blue-100">
                    <svg
                      className="h-4 w-4 text-blue-600"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                  </div>
                </div>
                <p className="ml-3 text-sm text-gray-700">
                  Please arrive 15 minutes before the scheduled time.
                </p>
              </li>
              <li className="flex items-start">
                <div className="flex-shrink-0">
                  <div className="flex items-center justify-center h-6 w-6 rounded-full bg-purple-100">
                    <svg
                      className="h-4 w-4 text-purple-600"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                      />
                    </svg>
                  </div>
                </div>
                <p className="ml-3 text-sm text-gray-700">
                  Check your email for the meeting point and additional instructions from the host.
                </p>
              </li>
            </ul>
          </div>

          <div className="mt-8 flex flex-col sm:flex-row justify-center space-y-3 sm:space-y-0 sm:space-x-4">
            <Link
              href="/"
              className="inline-flex items-center justify-center px-6 py-3 border border-transparent rounded-md shadow-sm text-base font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              Back to Home
            </Link>
            <Link
              href="/my-bookings"
              className="inline-flex items-center justify-center px-6 py-3 border border-gray-300 rounded-md shadow-sm text-base font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              View My Bookings
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

import { notFound } from 'next/navigation';
import { CheckoutForm } from '@/components/checkout/CheckoutForm';
import { getExperienceById } from '@/lib/api/experiences';
import { Metadata } from 'next';

type CheckoutPageProps = {
  searchParams: {
    experienceId: string;
    date?: string;
    time?: string;
    guests?: string;
  };
};

export const metadata: Metadata = {
  title: 'Checkout - BookIt',
  description: 'Complete your booking',
};

export default async function CheckoutPage({ searchParams }: CheckoutPageProps) {
  const { experienceId, date, time, guests } = searchParams;
  
  if (!experienceId) {
    return notFound();
  }

  const experience = await getExperienceById(experienceId);

  if (!experience) {
    return notFound();
  }

  const selectedSlot = experience.availableSlots.find(
    (slot) =>
      slot.date === date &&
      slot.startTime === time
  );

  if (!selectedSlot) {
    return notFound();
  }

  const guestCount = guests ? parseInt(guests, 10) : 1;
  
  return (
    <div className="bg-gray-50 min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="lg:grid lg:grid-cols-3 lg:gap-8">
          <div className="lg:col-span-2
          ">
            <div className="bg-white shadow rounded-lg p-6 mb-8">
              <h1 className="text-2xl font-bold text-gray-900 mb-6">Complete your booking</h1>
              <CheckoutForm 
                experience={experience}
                initialValues={{
                  date: date || '',
                  time: time || '',
                  guests: guestCount,
                }}
              />
            </div>
          </div>
          
          <div className="lg:col-span-1">
            <div className="bg-white shadow rounded-lg p-6 sticky top-6">
              <h2 className="text-lg font-medium text-gray-900 mb-4">Your Experience</h2>
              <div className="flex">
                <div className="flex-shrink-0">
                  <img
                    className="w-20 h-20 rounded-lg object-cover"
                    src={experience.images[0]}
                    alt={experience.title}
                  />
                </div>
                <div className="ml-4">
                  <h3 className="text-sm font-medium text-gray-900">{experience.title}</h3>
                  <p className="text-sm text-gray-500">
                    {new Date(selectedSlot.date).toLocaleDateString('en-US', {
                      weekday: 'short',
                      month: 'short',
                      day: 'numeric',
                    })}
                    {' • '}
                    {selectedSlot.startTime} - {selectedSlot.endTime}
                  </p>
                  <p className="mt-1 text-sm text-gray-500">
                    {guestCount} {guestCount === 1 ? 'person' : 'people'}
                  </p>
                </div>
              </div>
              
              <div className="mt-6 pt-6 border-t border-gray-200">
                <div className="flex justify-between text-base font-medium text-gray-900">
                  <p>Total</p>
                  <p>${(experience.price * guestCount).toFixed(2)}</p>
                </div>
                <p className="mt-1 text-sm text-gray-500">
                  Includes all taxes and fees
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

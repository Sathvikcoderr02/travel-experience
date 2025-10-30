import { CheckCircleIcon } from '@heroicons/react/24/outline';
import { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Registration Successful - BookIt',
  description: 'Your account has been created successfully',
};

export default function RegistrationSuccessPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="text-center">
          <CheckCircleIcon 
            className="mx-auto h-16 w-16 text-green-500" 
            aria-hidden="true" 
          />
          <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
            Account created successfully!
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Thank you for registering with BookIt. Your account has been created successfully.
          </p>
        </div>

        <div className="mt-8 bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          <div className="space-y-6">
            <div className="text-center">
              <p className="text-sm text-gray-600">
                We've sent a verification email to your registered email address. 
                Please verify your email to complete your registration.
              </p>
            </div>

            <div className="mt-6">
              <Link
                href="/login"
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                Sign in to your account
              </Link>
            </div>

            <div className="text-center">
              <Link
                href="/"
                className="font-medium text-indigo-600 hover:text-indigo-500 text-sm"
              >
                Or go back to home
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-6 text-center text-sm text-gray-500">
          <p>
            Didn't receive the email?{' '}
            <button
              type="button"
              className="font-medium text-indigo-600 hover:text-indigo-500"
              onClick={() => {
                // In a real app, this would trigger a resend email API call
                alert('Resending verification email...');
              }}
            >
              Resend verification email
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

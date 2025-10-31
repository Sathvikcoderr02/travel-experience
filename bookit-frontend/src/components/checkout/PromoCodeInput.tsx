'use client';

import { useState } from 'react';
import { CheckCircleIcon, XCircleIcon } from '@heroicons/react/24/outline';

interface PromoCodeInputProps {
  amount: number;
  onApply: (code: string, discount: number) => void;
  onRemove: () => void;
  appliedCode?: string;
  discountAmount?: number;
  experienceId?: string;
}

export function PromoCodeInput({ 
  amount, 
  onApply, 
  onRemove, 
  appliedCode, 
  discountAmount = 0,
  experienceId 
}: PromoCodeInputProps) {
  const [code, setCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [validationMessage, setValidationMessage] = useState('');
  const [isValid, setIsValid] = useState<boolean | null>(null);

  const validatePromoCode = async () => {
    if (!code.trim()) {
      setError('Please enter a promo code');
      return;
    }

    setIsLoading(true);
    setError('');
    setValidationMessage('');
    setIsValid(null);

    try {
      const response = await fetch('/api/validate-promo', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          code: code.toUpperCase(),
          amount,
          experienceId,
        }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to validate promo code');
      }
      
      const result = await response.json();
      
      if (result.isValid && result.discountAmount !== undefined) {
        onApply(code, result.discountAmount);
        setValidationMessage('Promo code applied successfully!');
        setIsValid(true);
      } else {
        setError(result.message || 'Invalid promo code');
        setIsValid(false);
      }
    } catch (err) {
      console.error('Error validating promo code:', err);
      setError('Failed to validate promo code. Please try again.');
      setIsValid(false);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemove = () => {
    setCode('');
    setValidationMessage('');
    setError('');
    setIsValid(null);
    onRemove();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      validatePromoCode();
    }
  };

  if (appliedCode) {
    return (
      <div className="mt-4">
        <div className="flex items-center justify-between p-3 bg-green-50 rounded-md">
          <div className="flex items-center">
            <CheckCircleIcon className="w-5 h-5 mr-2 text-green-500" />
            <span className="text-sm font-medium text-green-800">
              Promo code {appliedCode} applied successfully!
            </span>
          </div>
          <button
            type="button"
            onClick={handleRemove}
            className="text-sm font-medium text-red-600 hover:text-red-800"
            disabled={isLoading}
          >
            Remove
          </button>
        </div>
        {discountAmount > 0 && (
          <p className="mt-1 text-sm text-green-600">
            -${discountAmount.toFixed(2)} discount applied
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="flex items-center gap-2 w-full">
        <input
          type="text"
          name="promo-code"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck="false"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          onKeyDown={handleKeyDown}
          className="flex-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm text-gray-900"
          placeholder="Enter promo code"
          disabled={isLoading}
        />
        <button
          type="button"
          onClick={validatePromoCode}
          disabled={isLoading || !code.trim()}
          className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 border border-transparent rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap flex-shrink-0"
        >
          {isLoading ? 'Validating...' : 'Validate'}
        </button>
      </div>
      
      {error && (
        <div className="flex items-center mt-1">
          <XCircleIcon className="w-5 h-5 mr-1 text-red-500" />
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}
      
      {validationMessage && (
        <div className="flex items-center mt-1">
          <CheckCircleIcon className="w-5 h-5 mr-1 text-green-500" />
          <p className="text-sm text-green-600">{validationMessage}</p>
        </div>
      )}
    </div>
  );
}

export default PromoCodeInput;

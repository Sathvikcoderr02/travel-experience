'use client';

import { useState } from 'react';
import { Listbox } from '@headlessui/react';
import { ChevronUpDownIcon, ArrowsUpDownIcon, ArrowUpIcon, ArrowDownIcon } from '@heroicons/react/20/solid';

interface Option {
  value: string;
  label: string;
  direction?: 'asc' | 'desc';
}

interface SortSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: Option[];
  className?: string;
  label?: string;
}

export function SortSelect({
  value,
  onChange,
  options,
  className = '',
  label = 'Sort by',
}: SortSelectProps) {
  const selectedOption = options.find((option) => option.value === value) || options[0];

  return (
    <div className={`w-full sm:w-48 ${className}`}>
      <Listbox value={value} onChange={onChange}>
        {({ open }) => (
          <>
            <Listbox.Label className="sr-only">{label}</Listbox.Label>
            <div className="relative">
              <Listbox.Button className="relative w-full cursor-default rounded-md bg-white py-3 pl-3 pr-10 text-left text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:ring-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 sm:text-sm sm:leading-6">
                <span className="flex items-center">
                  <ArrowsUpDownIcon className="h-5 w-5 text-gray-400 mr-2" aria-hidden="true" />
                  <span className="block truncate">
                    {selectedOption?.label || label}
                  </span>
                </span>
                <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2">
                  <ChevronUpDownIcon className="h-5 w-5 text-gray-400" aria-hidden="true" />
                </span>
              </Listbox.Button>

              <Listbox.Options className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">
                {options.map((option) => (
                  <Listbox.Option
                    key={option.value}
                    className={({ active }) =>
                      `relative cursor-default select-none py-2 pl-10 pr-4 ${
                        active ? 'bg-indigo-100 text-indigo-900' : 'text-gray-900'
                      }`
                    }
                    value={option.value}
                  >
                    {({ selected }) => (
                      <>
                        <span
                          className={`block truncate ${
                            selected ? 'font-medium' : 'font-normal'
                          }`}
                        >
                          {option.label}
                        </span>
                        {selected ? (
                          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-indigo-600">
                            {option.direction === 'asc' ? (
                              <ArrowUpIcon className="h-5 w-5" aria-hidden="true" />
                            ) : option.direction === 'desc' ? (
                              <ArrowDownIcon className="h-5 w-5" aria-hidden="true" />
                            ) : (
                              <ArrowsUpDownIcon className="h-5 w-5" aria-hidden="true" />
                            )}
                          </span>
                        ) : null}
                      </>
                    )}
                  </Listbox.Option>
                ))}
              </Listbox.Options>
            </div>
          </>
        )}
      </Listbox>
    </div>
  );
}

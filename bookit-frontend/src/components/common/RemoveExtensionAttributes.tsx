'use client';

import { useEffect } from 'react';

export default function RemoveExtensionAttributes() {
  useEffect(() => {
    // Function to remove known extension attributes
    const removeExtensionAttributes = () => {
      // List of known extension attributes to remove
      const attributesToRemove = [
        'bis_skin_checked',
        'bis_register',
        /^__processed_[a-f0-9-]+__$/, // Matches __processed_UUID__
        'data-v-', // Common Vue extension prefix
        'data-testid', // Common testing attribute
        'data-cy', // Cypress test attributes
      ];

      // Function to check if an attribute should be removed
      const shouldRemoveAttribute = (attrName: string) => {
        return attributesToRemove.some(attr => {
          if (typeof attr === 'string') {
            return attrName.startsWith(attr);
          }
          if (attr instanceof RegExp) {
            return attr.test(attrName);
          }
          return false;
        });
      };

      // Remove attributes from all elements
      const allElements = document.getElementsByTagName('*');
      for (let i = 0; i < allElements.length; i++) {
        const element = allElements[i];
        const attributes = Array.from(element.attributes);
        
        for (const attr of attributes) {
          if (shouldRemoveAttribute(attr.name)) {
            element.removeAttribute(attr.name);
          }
        }
      }
    };

    // Run immediately
    removeExtensionAttributes();

    // Set up a mutation observer to catch any dynamically added attributes
    const observer = new MutationObserver((mutations) => {
      let shouldProcess = false;
      
      // Check if any mutation is relevant
      for (const mutation of mutations) {
        if (mutation.type === 'attributes' || mutation.type === 'childList') {
          shouldProcess = true;
          break;
        }
      }
      
      if (shouldProcess) {
        removeExtensionAttributes();
      }
    });

    // Start observing the document with the configured parameters
    observer.observe(document.documentElement, {
      attributes: true,
      childList: true,
      subtree: true,
      attributeFilter: ['class', 'style'], // Only observe class and style changes
    });

    // Clean up the observer when the component unmounts
    return () => {
      observer.disconnect();
    };
  }, []);

  // This component doesn't render anything
  return null;
}

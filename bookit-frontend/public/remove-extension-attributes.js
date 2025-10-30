// Remove browser extension attributes that cause hydration mismatches
if (typeof window !== 'undefined') {
  const observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      if (mutation.type === 'attributes') {
        const target = mutation.target;
        // Remove attributes added by browser extensions
        if (target.hasAttribute('bis_skin_checked')) {
          target.removeAttribute('bis_skin_checked');
        }
        if (target.hasAttribute('__processed_')) {
          target.removeAttribute('__processed_');
        }
      }
    });
  });

  // Start observing the document with the configured parameters
  observer.observe(document.documentElement, {
    attributes: true, // Listen for attribute changes
    attributeFilter: ['bis_skin_checked', '__processed_'], // Only watch specific attributes
    childList: true, // Monitor direct children
    subtree: true, // Monitor all descendants
  });
}

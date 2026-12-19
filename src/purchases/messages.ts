export const purchaseMessages = {
  mockMonthly: 'Monthly spots were added on this phone. No payment was taken.',
  mockPack: 'Five spots were added on this phone. No payment was taken.',
  mockRestore: 'Purchases restored on this phone. No store was contacted.',
  storeMonthly: 'Monthly spots are on.',
  storePack: 'Five spots were added.',
  storeRestore: 'Purchases restored.',
  storeRestoreFree: 'No monthly plan was found to restore. Everyone already saved stays.',
  cancelled: 'Purchase cancelled. Nothing was charged.',
  missingProducts:
    'Spot options are not attached in the store yet. Nothing was charged. Talking to Ducky is still free.',
  unavailable: 'The store is not available on this build. Talking to Ducky is still free.',
  failed: 'The store could not finish that. Nothing was charged. Try again in a bit.',
} as const;

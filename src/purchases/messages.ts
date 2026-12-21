export const purchaseMessages = {
  mockMonthly: 'Monthly is on. 25 spots, then +5 each month. No payment was taken.',
  monthlyAlready: 'Monthly is already on. 25 spots stay in place. Use the one-time pack for more spots now.',
  mockPack: 'Five spots were added on this phone. No payment was taken.',
  mockRestore: 'No store was contacted. Plans on this phone stay.',
  storeMonthly: 'Monthly is on. 25 spots, then +5 each month.',
  storePack: 'Five spots were added.',
  storeRestore: 'Purchases restored.',
  storeRestoreFree: 'No monthly plan was found to restore. Everyone already saved stays.',
  cancelled: 'Purchase cancelled. Nothing was charged.',
  missingProducts:
    'Spot options are not attached in the store yet. Nothing was charged. Talking to Ducky is still free.',
  unavailable: 'The store is not available on this build. Talking to Ducky is still free.',
  storeKeyMissing:
    'The App Store key is not in this build yet. Spot options stay on this phone, and no payment is taken. Talking to Ducky is still free.',
  failed: 'The store could not finish that. Nothing was charged. Try again in a bit.',
} as const;

// Static Firebase imports to prevent chunk loading issues
// This file ensures Firebase modules are imported statically

import 'firebase/app';
import 'firebase/auth';
import 'firebase/firestore';

// Re-export for convenience
export { initializeApp, getApps, getApp } from 'firebase/app';
export { getAuth } from 'firebase/auth';
export { getFirestore } from 'firebase/firestore';
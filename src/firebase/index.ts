import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { firebaseConfig } from './config';

interface FirebaseInstances {
  firebaseApp: FirebaseApp;
  auth?: Auth;
  firestore?: Firestore;
}

export function initializeFirebase(): FirebaseInstances {
  const apps = getApps();
  const firebaseApp = !apps.length ? initializeApp(firebaseConfig) : getApp();
  
  const instances: FirebaseInstances = { firebaseApp };
  
  try {
    instances.auth = getAuth(firebaseApp);
  } catch (e) {
    console.warn('Firebase Auth could not be initialized.');
  }

  try {
    instances.firestore = getFirestore(firebaseApp);
  } catch (e) {
    console.warn('Firestore could not be initialized.');
  }

  return instances;
}

'use client';
import CyberGuardClient from '@/app/components/cyber-guard-client';
import { FirebaseProvider } from '@/firebase/provider';
import { initializeFirebase } from '@/firebase';

export default function Home() {
  const { firebaseApp, firestore } = initializeFirebase();
  return (
    <FirebaseProvider firebaseApp={firebaseApp} firestore={firestore}>
      <div className="main-wrapper w-full min-h-screen overflow-y-auto p-4 sm:p-8">
        <div className="container max-w-7xl mx-auto">
          <CyberGuardClient />
        </div>
      </div>
    </FirebaseProvider>
  );
}

import { initializeApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword } from 'firebase/auth';
import { getFirestore, doc, setDoc } from 'firebase/firestore';

// Need to explicitly load the config values from .env here since we're running this in node
// For simplicity, we'll assume the .env is loaded or the user runs this in the browser.
// Wait, running this in Node.js with Vite requires dotenv.

import dotenv from 'dotenv';
dotenv.config();

const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.VITE_FIREBASE_APP_ID
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

async function seedUsers() {
  const users = [
    { email: 'admin@educore.com', password: 'adminpassword123', role: 'admin' },
    { email: 'accountant@educore.com', password: 'accountant123', role: 'accountant' }
  ];

  for (const u of users) {
    try {
      console.log(`Creating ${u.email}...`);
      const userCredential = await createUserWithEmailAndPassword(auth, u.email, u.password);
      const user = userCredential.user;

      await setDoc(doc(db, 'users', user.uid), {
        email: u.email,
        role: u.role,
        createdAt: new Date()
      });
      console.log(`Successfully created ${u.role}: ${u.email}`);
    } catch (error) {
      if (error.code === 'auth/email-already-in-use') {
        console.log(`${u.email} already exists. Skipping.`);
      } else {
        console.error(`Error creating ${u.email}:`, error);
      }
    }
  }
  console.log('Seeding complete! You can exit (Ctrl+C).');
}

seedUsers();

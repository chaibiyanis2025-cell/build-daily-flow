import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyAhS_Xet3KDUTC5ilXXnR5mcMkoqSATZ-o",
  authDomain: "buildermind-1b1a2.firebaseapp.com",
  projectId: "buildermind-1b1a2",
  storageBucket: "buildermind-1b1a2.firebasestorage.app",
  messagingSenderId: "794706638693",
  appId: "1:794706638693:web:50d7248d7861f55ae8538c"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();

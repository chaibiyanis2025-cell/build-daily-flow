import { doc, getDoc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from './firebase';
import type { User } from 'firebase/auth';

export interface UserProfile {
  uid: string;
  email: string | null;
  createdAt: any;
  plan: 'free' | 'pro' | 'team';
  onboarded: boolean;
  settings: {
    timerFocusMin: number;
    timerBreakMin: number;
    goal90: string;
    dailyFocus: number;
    startTime: string | null;
    habits: string[];
    distractions: string;
  } | null;
}

export async function ensureUserProfile(user: User): Promise<UserProfile> {
  const userRef = doc(db, 'profiles', user.uid);
  const userSnap = await getDoc(userRef);

  if (userSnap.exists()) {
    return userSnap.data() as UserProfile;
  }

  const newProfile: UserProfile = {
    uid: user.uid,
    email: user.email,
    createdAt: serverTimestamp(),
    plan: 'free',
    onboarded: false,
    settings: null
  };

  await setDoc(userRef, newProfile);
  return newProfile;
}

export async function updateUserProfile(uid: string, data: Partial<UserProfile>) {
  const userRef = doc(db, 'profiles', uid);
  await updateDoc(userRef, data);
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const userRef = doc(db, 'profiles', uid);
  const userSnap = await getDoc(userRef);
  return userSnap.exists() ? (userSnap.data() as UserProfile) : null;
}

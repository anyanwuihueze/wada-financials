'use server';

import { auth, db } from '@/lib/firebase';
import {
  doc,
  setDoc,
  getDoc,
  updateDoc,
  arrayUnion,
  serverTimestamp as firestoreServerTimestamp,
  Timestamp,
} from 'firebase/firestore';
import type { FinancialProfile, UserProfile, UserState } from './types';
import { revalidatePath } from 'next/cache';
import { weeklyReflection } from '@/ai/flows/weekly-reflection';
import { headers } from 'next/headers';

async function getUid() {
  const headersList = headers();
  const user = headersList.get('X-User-ID');
  if (!user) {
    throw new Error('User not authenticated');
  }
  return user;
}

export async function createUserProfile(uid: string, email: string) {
  const userDocRef = doc(db, 'users', uid);
  const newUserProfile: UserProfile = {
    uid,
    email,
    state: 'NEW_USER',
    createdAt: new Date().toISOString(),
    reflections: [],
  };
  await setDoc(userDocRef, newUserProfile);
  return newUserProfile;
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const userDocRef = doc(db, 'users', uid);
  const docSnap = await getDoc(userDocRef);

  if (docSnap.exists()) {
    // Annoying timestamp conversion
    const data = docSnap.data();
    if (data.createdAt && data.createdAt instanceof Timestamp) {
      data.createdAt = data.createdAt.toDate().toISOString();
    }
    if (data.reflections) {
      data.reflections = data.reflections.map((r: any) => {
        if (r.date && r.date instanceof Timestamp) {
          return { ...r, date: r.date.toDate().toISOString() };
        }
        return r;
      });
    }
    return data as UserProfile;
  } else {
    return null;
  }
}

export async function updateUserState(newState: UserState) {
  const uid = await getUid();
  const userDocRef = doc(db, 'users', uid);
  await updateDoc(userDocRef, { state: newState });
  revalidatePath('/dashboard');
}

export async function saveFinancials(financials: FinancialProfile) {
  const uid = await getUid();
  const userDocRef = doc(db, 'users', uid);
  await updateDoc(userDocRef, {
    financials: financials,
    state: 'HOOK_COMPLETE',
  });
  revalidatePath('/dashboard');
}

export async function getAiReflection(decisions: string) {
  const uid = await getUid();

  try {
    const aiResult = await weeklyReflection({ decisions: [decisions] });

    if (!aiResult.reflection) {
      throw new Error('Failed to get reflection from AI.');
    }

    const newReflection = {
      date: new Date().toISOString(),
      decisions,
      reflection: aiResult.reflection,
    };

    const userDocRef = doc(db, 'users', uid);
    await updateDoc(userDocRef, {
      reflections: arrayUnion(newReflection),
    });

    revalidatePath('/dashboard');
    return { success: true, reflection: newReflection };
  } catch (error) {
    console.error('Error getting AI reflection:', error);
    return { success: false, error: 'Could not generate reflection.' };
  }
}

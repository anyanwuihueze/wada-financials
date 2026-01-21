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
import type { FinancialProfile, UserProfile, UserState, WeeklyReflection } from './types';
import { revalidatePath } from 'next/cache';
import { weeklyReflection } from '@/ai/flows/weekly-reflection';
import { headers } from 'next/headers';
import { getStructuralInsight } from '@/ai/flows/structural-insight';
import { askMentor } from '@/ai/flows/ask-mentor';

async function getUid() {
  const headersList = await headers();
  const user = headersList.get('X-User-ID');
  if (!user) {
    return null;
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
  if (!uid) return;
  const userDocRef = doc(db, 'users', uid);
  await updateDoc(userDocRef, { state: newState });
  revalidatePath('/dashboard');
}

export async function saveFinancials(financials: FinancialProfile) {
  const uid = await getUid();
  if (!uid) return;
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
    
    if (uid) {
      const userDocRef = doc(db, 'users', uid);
      await updateDoc(userDocRef, {
        reflections: arrayUnion(newReflection),
      });
      revalidatePath('/dashboard');
    }

    return { success: true, reflection: newReflection };
  } catch (error) {
    console.error('[AI Reflection Error]', error);
    return { success: false, error: 'Could not generate reflection. Please try again.' };
  }
}

export async function getAiStructuralInsight(financials: FinancialProfile) {
  try {
    const insight = await getStructuralInsight(financials);
    return { success: true, insight };
  } catch (error) {
    console.error('[AI Structural Insight Error]', {
      error,
      financials,
      timestamp: new Date().toISOString(),
    });
    return { 
      success: false, 
      error: 'Could not generate insight. Please try again.',
      canRetry: true,
    };
  }
}

export async function askAiMentor(
  question: string, 
  financials: FinancialProfile, 
  reflectionHistory: WeeklyReflection[],
  currentInsight?: { title: string; problem: string; lever: string } | null
) {
  try {
    const result = await askMentor({ 
      question, 
      financials, 
      reflectionHistory,
      currentInsight,
    });
    return { success: true, answer: result.answer };
  } catch (error) {
    console.error('[AI Mentor Error]', error);
    return { success: false, error: 'Could not get an answer. Please try again.' };
  }
}

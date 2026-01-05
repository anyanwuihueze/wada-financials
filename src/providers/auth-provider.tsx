'use client';

import React, { createContext, useState, useEffect, useContext } from 'react';
import { User, onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { getUserProfile, createUserProfile } from '@/lib/actions';
import type { UserProfile, AuthContextType } from '@/lib/types';
import { Loader } from '@/components/ui/loader';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setLoading(true);
      if (firebaseUser) {
        setUser(firebaseUser);
        
        firebaseUser.getIdToken().then(token => {
          document.cookie = `firebaseIdToken=${token}; path=/; max-age=${60 * 60 * 24}; samesite=lax`;
        });

        let profile = await getUserProfile(firebaseUser.uid);
        if (!profile) {
          profile = await createUserProfile(
            firebaseUser.uid,
            firebaseUser.email || 'No email'
          );
        }
        setUserProfile(profile);
      } else {
        document.cookie = 'firebaseIdToken=; path=/; max-age=0';
        setUser(null);
        setUserProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const logout = async () => {
    await signOut(auth);
    document.cookie = 'firebaseIdToken=; path=/; max-age=0';
  };
  
  const value = { user, userProfile, loading, logout };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

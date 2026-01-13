'use client';

import { useAuth } from '@/providers/auth-provider';
import { Loader } from '@/components/ui/loader';
import HookFlow from './components/HookFlow';
import AnchorReveal from './components/AnchorReveal';
import StructuralInsight from './components/StructuralInsight';
import RestraintGate from './components/RestraintGate';
import CalmDashboard from './components/CalmDashboard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useState } from 'react';
import type { UserProfile } from '@/lib/types';

// A mock user profile for the guest/demo experience
const guestUserProfile: UserProfile = {
  uid: 'guest',
  email: 'guest@example.com',
  state: 'NEW_USER',
  createdAt: new Date().toISOString(),
};

export default function DashboardPage() {
  const { userProfile, loading, user } = useAuth();
  const [guestProfile, setGuestProfile] = useState<UserProfile>(guestUserProfile);
  const [isGuest, setIsGuest] = useState(false);

  // If we are not loading and there's no real user, it's a guest.
  if (!loading && !user && !isGuest) {
    setIsGuest(true);
  }

  // If a real user signs in, switch from guest to real profile
  if (user && isGuest) {
    setIsGuest(false);
  }

  // The profile we are actually rendering
  const activeProfile = isGuest ? guestProfile : userProfile;
  
  // The state updater for the guest profile
  const updateGuestState = (newState: UserProfile['state']) => {
    setGuestProfile(prev => ({...prev, state: newState}));
  }

  // For the guest flow, we need to pass a mock financial object.
  const mockFinancials = {
    monthlyIncome: 5000,
    monthlyExpenses: 3500,
    totalSavings: 1000,
    totalDebt: 10000,
    debtInterestRate: 21.5,
  };

  const guestUserWithFinancials: UserProfile = {
      ...guestProfile,
      financials: mockFinancials
  }

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <Loader />
      </div>
    );
  }
  
  if (!activeProfile) {
    // This case should be rare, mostly seen during transitions.
    return (
      <div className="flex flex-1 items-center justify-center">
        <Loader />
      </div>
    );
  }

  const renderContent = () => {
    // If it's a guest, we need to pass down the state updater
    if (isGuest) {
      switch (guestProfile.state) {
        case 'NEW_USER':
          return <HookFlow isGuest={true} onGuestSubmit={(financials) => {
              setGuestProfile(prev => ({...prev, financials, state: 'HOOK_COMPLETE'}));
          }} />;
        case 'HOOK_COMPLETE':
          return <AnchorReveal userProfile={guestUserWithFinancials} isGuest onGuestProceed={() => updateGuestState('ANCHOR_REVEALED')} />;
        case 'ANCHOR_REVEALED':
          return <StructuralInsight userProfile={guestUserWithFinancials} isGuest onGuestProceed={() => updateGuestState('INSIGHT_ACKNOWLEDGED')} />;
        case 'INSIGHT_ACKNOWLEDGED':
          return <RestraintGate isGuest onGuestProceed={() => updateGuestState('GATE_PASSED')} />;
        case 'GATE_PASSED':
          return <CalmDashboard userProfile={guestUserWithFinancials} isGuest />;
        default:
         return <HookFlow isGuest={true} onGuestSubmit={(financials) => {
              setGuestProfile(prev => ({...prev, financials, state: 'HOOK_COMPLETE'}));
          }} />;
      }
    }
    
    // Original logic for logged-in users
    switch (userProfile?.state) {
      case 'NEW_USER':
        return <HookFlow />;
      case 'HOOK_COMPLETE':
        return <AnchorReveal userProfile={userProfile} />;
      case 'ANCHOR_REVEALED':
        return <StructuralInsight userProfile={userProfile} />;
      case 'INSIGHT_ACKNOWLEDGED':
        return <RestraintGate />;
      case 'GATE_PASSED':
        return <CalmDashboard userProfile={userProfile} />;
      default:
        return (
          <Card className="max-w-2xl mx-auto">
            <CardHeader>
              <CardTitle>An Error Occurred</CardTitle>
            </CardHeader>
            <CardContent>
              <p>Your account is in an unknown state. Please contact support.</p>
            </CardContent>
          </Card>
        )
    }
  };

  return (
    <div className="flex-1 w-full bg-background">
      <div className="container mx-auto px-4 py-8 sm:py-12">
        {renderContent()}
      </div>
    </div>
  );
}

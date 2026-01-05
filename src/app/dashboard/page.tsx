'use client';

import { useAuth } from '@/providers/auth-provider';
import { Loader } from '@/components/ui/loader';
import HookFlow from './components/HookFlow';
import AnchorReveal from './components/AnchorReveal';
import StructuralInsight from './components/StructuralInsight';
import RestraintGate from './components/RestraintGate';
import CalmDashboard from './components/CalmDashboard';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function DashboardPage() {
  const { userProfile, loading, user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [loading, user, router]);

  if (loading || !userProfile) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <Loader />
      </div>
    );
  }

  const renderContent = () => {
    switch (userProfile.state) {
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

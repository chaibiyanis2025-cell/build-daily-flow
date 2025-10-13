import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { getUserProfile } from '@/lib/firestore';
import type { User } from 'firebase/auth';

interface AuthGuardProps {
  children: React.ReactNode;
  requireAuth?: boolean;
  requireOnboarded?: boolean;
}

export default function AuthGuard({ children, requireAuth = true, requireOnboarded = false }: AuthGuardProps) {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);

      if (requireAuth && !currentUser) {
        navigate('/auth');
        return;
      }

      if (requireOnboarded && currentUser) {
        const profile = await getUserProfile(currentUser.uid);
        if (!profile?.onboarded) {
          navigate('/onboarding');
          return;
        }
      }

      setLoading(false);
    });

    return () => unsubscribe();
  }, [requireAuth, requireOnboarded, navigate]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return <>{children}</>;
}

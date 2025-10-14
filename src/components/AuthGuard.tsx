import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';

interface AuthGuardProps {
  children: React.ReactNode;
  requireAuth?: boolean;
  requireOnboarded?: boolean;
}

export default function AuthGuard({ children, requireAuth = true, requireOnboarded = false }: AuthGuardProps) {
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      checkAuthState(session);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      checkAuthState(session);
    });

    return () => subscription.unsubscribe();
  }, [requireAuth, requireOnboarded, navigate]);

  const checkAuthState = async (session: any) => {
    if (requireAuth && !session) {
      navigate('/auth');
      return;
    }

    if (requireOnboarded && session) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('onboarded')
        .eq('id', session.user.id)
        .single();

      if (!profile?.onboarded) {
        navigate('/onboarding');
        return;
      }
    }

    setLoading(false);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return <>{children}</>;
}

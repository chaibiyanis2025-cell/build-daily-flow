import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import Timer from '@/components/Timer';
import OneThing from '@/components/OneThing';
import Habits from '@/components/Habits';
import Stats from '@/components/Stats';
import { Zap, LogOut, CreditCard } from 'lucide-react';
import { toast } from 'sonner';

interface UserSettings {
  timer_focus_min: number;
  timer_break_min: number;
  goal_90: string | null;
  daily_focus: number;
  start_time: string | null;
  habits: string[];
  distractions: string | null;
}

interface UserProfile {
  id: string;
  settings: UserSettings | null;
}

export default function AppPage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        loadProfile(session.user.id);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        navigate('/auth');
      } else {
        loadProfile(session.user.id);
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const loadProfile = async (userId: string) => {
    const { data: profileData } = await supabase
      .from('profiles')
      .select('id, onboarded')
      .eq('id', userId)
      .single();

    if (!profileData?.onboarded) {
      navigate('/onboarding');
      return;
    }

    const { data: settings } = await supabase
      .from('user_settings')
      .select('*')
      .eq('user_id', userId)
      .single();

    setProfile({
      id: userId,
      settings: settings ? {
        timer_focus_min: settings.timer_focus_min,
        timer_break_min: settings.timer_break_min,
        goal_90: settings.goal_90,
        daily_focus: settings.daily_focus,
        start_time: settings.start_time,
        habits: settings.habits || [],
        distractions: settings.distractions
      } : null
    });
    setLoading(false);
  };

  const handleSignOut = async () => {
    try {
      await supabase.auth.signOut();
      toast.success('Déconnexion réussie');
      navigate('/');
    } catch (error) {
      toast.error('Erreur lors de la déconnexion');
    }
  };

  if (loading || !profile) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border sticky top-0 bg-background/80 backdrop-blur-sm z-50">
        <div className="container-app py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold">BuilderMind</span>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" onClick={() => navigate('/plans')}>
              <CreditCard className="h-4 w-4 mr-2" />
              Plan
            </Button>
            <Button variant="ghost" onClick={handleSignOut}>
              <LogOut className="h-4 w-4 mr-2" />
              Déconnexion
            </Button>
          </div>
        </div>
      </header>

      <main className="container-app py-12">
        <div className="max-w-6xl mx-auto space-y-8">
          {/* Goal Banner */}
          {profile.settings?.goal_90 && (
            <div className="card-elegant p-6 bg-gradient-to-r from-primary/10 to-primary/5 border-primary/20">
              <div className="flex items-start gap-3">
                <Zap className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                <div>
                  <h3 className="font-semibold mb-1">Objectif 90 jours</h3>
                  <p className="text-muted-foreground">{profile.settings.goal_90}</p>
                </div>
              </div>
            </div>
          )}

          <div className="grid lg:grid-cols-[1fr,400px] gap-8">
            {/* Main Content */}
            <div className="space-y-8">
              {/* Timer */}
              <div className="card-elegant p-8">
                <Timer
                  focusMin={profile.settings?.timer_focus_min || 25}
                  breakMin={profile.settings?.timer_break_min || 5}
                  userId={profile.id}
                />
              </div>

              {/* One Thing */}
              <OneThing userId={profile.id} />

              {/* Habits */}
              {profile.settings?.habits && profile.settings.habits.length > 0 && (
                <Habits
                  userId={profile.id}
                  habitNames={profile.settings.habits}
                />
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-6 lg:sticky lg:top-24 h-fit">
              <Stats userId={profile.id} />

              {profile.settings?.distractions && (
                <div className="card-elegant p-6 space-y-3">
                  <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                    Éviter aujourd'hui
                  </h3>
                  <p className="text-sm">{profile.settings.distractions}</p>
                </div>
              )}

              {profile.settings?.daily_focus && (
                <div className="card-elegant p-6 space-y-3">
                  <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                    Objectif quotidien
                  </h3>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-bold">{profile.settings.daily_focus}</span>
                    <span className="text-muted-foreground">minutes</span>
                  </div>
                  {profile.settings.start_time && (
                    <p className="text-sm text-muted-foreground">
                      Démarrage à {profile.settings.start_time}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

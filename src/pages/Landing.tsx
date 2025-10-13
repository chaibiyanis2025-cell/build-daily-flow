import { useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { Zap, Target, TrendingUp } from 'lucide-react';

export default function Landing() {
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        navigate('/app');
      }
    });
    return () => unsubscribe();
  }, [navigate]);

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="container-app py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold">BuilderMind</span>
          </div>
          <Button variant="ghost" onClick={() => navigate('/auth')}>
            Se connecter
          </Button>
        </div>
      </header>

      <main className="container-app py-20">
        <div className="max-w-3xl mx-auto text-center space-y-8">
          <div className="space-y-4 animate-fade-in">
            <h1 className="text-5xl sm:text-6xl font-bold tracking-tight">
              Stop watching.
              <br />
              <span className="bg-gradient-to-r from-primary to-orange-500 bg-clip-text text-transparent">
                Start building.
              </span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Transformez votre motivation en exécution quotidienne. Un système simple pour les entrepreneurs qui veulent avancer, pas procrastiner.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-in" style={{ animationDelay: '0.1s' }}>
            <Button 
              size="lg" 
              className="btn-hero text-lg h-14 px-8"
              onClick={() => navigate('/auth?mode=register')}
            >
              Commencer gratuitement
            </Button>
            <Button 
              size="lg" 
              variant="outline" 
              className="text-lg h-14 px-8"
              onClick={() => navigate('/auth?mode=login')}
            >
              J'ai déjà un compte
            </Button>
          </div>

          <div className="grid sm:grid-cols-3 gap-8 pt-16 animate-fade-in" style={{ animationDelay: '0.2s' }}>
            <div className="card-elegant p-6 space-y-3">
              <Target className="h-8 w-8 text-primary mx-auto" />
              <h3 className="text-lg font-semibold">Focus quotidien</h3>
              <p className="text-sm text-muted-foreground">
                Une seule chose importante par jour. Pas de surcharge, juste de l'exécution.
              </p>
            </div>
            <div className="card-elegant p-6 space-y-3">
              <Zap className="h-8 w-8 text-primary mx-auto" />
              <h3 className="text-lg font-semibold">Timer Pomodoro</h3>
              <p className="text-sm text-muted-foreground">
                Travail profond avec suivi automatique de vos minutes productives.
              </p>
            </div>
            <div className="card-elegant p-6 space-y-3">
              <TrendingUp className="h-8 w-8 text-primary mx-auto" />
              <h3 className="text-lg font-semibold">Streak & Habitudes</h3>
              <p className="text-sm text-muted-foreground">
                Construisez la constance avec 3 habitudes max et un système de streak.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

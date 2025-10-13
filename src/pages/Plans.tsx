import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { updateUserProfile } from '@/lib/firestore';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Check, Zap } from 'lucide-react';

export default function Plans() {
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (!user) {
        navigate('/auth?mode=login');
      } else {
        setUserId(user.uid);
      }
    });
    return () => unsubscribe();
  }, [navigate]);

  const handleChoosePlan = async () => {
    if (!userId) return;
    
    setLoading(true);
    try {
      await updateUserProfile(userId, { plan: 'free' });
      toast.success('Plan Free activé !');
      navigate('/onboarding');
    } catch (error) {
      toast.error('Erreur lors de la sélection du plan');
    } finally {
      setLoading(false);
    }
  };

  const plans = [
    {
      name: 'Free',
      price: '0€',
      description: 'Pour commencer votre parcours',
      features: [
        'Timer Pomodoro illimité',
        'One Thing quotidien',
        '3 habitudes max',
        'Suivi du streak',
        'Deep work tracking'
      ],
      available: true
    },
    {
      name: 'Pro',
      price: '9€/mois',
      description: 'Pour les builders sérieux',
      features: [
        'Tout du plan Free',
        'Habitudes illimitées',
        'Statistiques avancées',
        'Export des données',
        'Support prioritaire'
      ],
      available: false
    },
    {
      name: 'Team',
      price: '29€/mois',
      description: 'Pour les équipes',
      features: [
        'Tout du plan Pro',
        'Jusqu\'à 10 membres',
        'Dashboard équipe',
        'Objectifs partagés',
        'API access'
      ],
      available: false
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="container-app py-4 flex items-center gap-2">
          <Zap className="h-6 w-6 text-primary" />
          <span className="text-xl font-bold">BuilderMind</span>
        </div>
      </header>

      <main className="container-app py-16">
        <div className="max-w-5xl mx-auto space-y-12">
          <div className="text-center space-y-4">
            <h1 className="text-4xl font-bold">Choisissez votre plan</h1>
            <p className="text-xl text-muted-foreground">
              Commencez gratuitement, upgradez quand vous en avez besoin
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {plans.map((plan, index) => (
              <div
                key={plan.name}
                className={`card-elegant p-8 space-y-6 relative ${
                  plan.available ? 'border-primary' : 'opacity-60'
                }`}
              >
                {plan.available && (
                  <div className="absolute top-0 right-8 -translate-y-1/2">
                    <span className="bg-primary text-primary-foreground px-3 py-1 rounded-full text-sm font-medium">
                      Recommandé
                    </span>
                  </div>
                )}
                <div className="space-y-2">
                  <h3 className="text-2xl font-bold">{plan.name}</h3>
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-bold">{plan.price}</span>
                  </div>
                  <p className="text-muted-foreground">{plan.description}</p>
                </div>

                <ul className="space-y-3">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2">
                      <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                      <span className="text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>

                <Button
                  className={plan.available ? 'w-full btn-hero' : 'w-full'}
                  disabled={!plan.available || loading}
                  onClick={handleChoosePlan}
                >
                  {plan.available ? 'Commencer' : 'Bientôt disponible'}
                </Button>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

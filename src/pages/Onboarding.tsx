import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { toast } from 'sonner';
import { Zap, Clock, Target, Calendar, List, AlertCircle } from 'lucide-react';

export default function Onboarding() {
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const [pomodoroPreset, setPomodoroPreset] = useState<'25-5' | '50-10' | 'custom'>('25-5');
  const [focusMin, setFocusMin] = useState(25);
  const [breakMin, setBreakMin] = useState(5);
  const [goal90, setGoal90] = useState('');
  const [dailyFocus, setDailyFocus] = useState(60);
  const [startTime, setStartTime] = useState('');
  const [habit1, setHabit1] = useState('');
  const [habit2, setHabit2] = useState('');
  const [habit3, setHabit3] = useState('');
  const [distractions, setDistractions] = useState('');

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        navigate('/auth?mode=login');
      } else {
        setUserId(session.user.id);
      }
    });
  }, [navigate]);

  useEffect(() => {
    if (pomodoroPreset === '25-5') {
      setFocusMin(25);
      setBreakMin(5);
    } else if (pomodoroPreset === '50-10') {
      setFocusMin(50);
      setBreakMin(10);
    }
  }, [pomodoroPreset]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;

    if (!goal90.trim()) {
      toast.error('L\'objectif 90 jours est requis');
      return;
    }

    setLoading(true);
    try {
      const habits = [habit1, habit2, habit3].filter(h => h.trim());
      
      const { error: settingsError } = await supabase
        .from('user_settings')
        .insert({
          user_id: userId,
          timer_focus_min: focusMin,
          timer_break_min: breakMin,
          goal_90: goal90.trim(),
          daily_focus: dailyFocus,
          start_time: startTime || null,
          habits,
          distractions: distractions.trim()
        });

      if (settingsError) throw settingsError;

      const { error: profileError } = await supabase
        .from('profiles')
        .update({ onboarded: true })
        .eq('id', userId);

      if (profileError) throw profileError;

      toast.success('Profil configuré ! Bienvenue dans BuilderMind 🚀');
      navigate('/app');
    } catch (error) {
      toast.error('Erreur lors de la configuration');
    } finally {
      setLoading(false);
    }
  };

  const habits = [habit1, habit2, habit3].filter(h => h.trim());

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="container-app py-4 flex items-center gap-2">
          <Zap className="h-6 w-6 text-primary" />
          <span className="text-xl font-bold">BuilderMind</span>
        </div>
      </header>

      <main className="container-app py-12">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12 space-y-2">
            <h1 className="text-4xl font-bold">Configurez votre système</h1>
            <p className="text-xl text-muted-foreground">
              5 minutes pour transformer votre motivation en exécution
            </p>
          </div>

          <div className="grid lg:grid-cols-[1fr,400px] gap-8">
            <form onSubmit={handleSubmit} className="space-y-8">
              <div className="card-elegant p-8 space-y-6">
                <div className="flex items-center gap-3">
                  <Clock className="h-6 w-6 text-primary" />
                  <h2 className="text-2xl font-semibold">Timer Pomodoro</h2>
                </div>
                
                <RadioGroup value={pomodoroPreset} onValueChange={(v: any) => setPomodoroPreset(v)}>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="25-5" id="25-5" />
                    <Label htmlFor="25-5">25 min focus / 5 min pause (classique)</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="50-10" id="50-10" />
                    <Label htmlFor="50-10">50 min focus / 10 min pause (intense)</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="custom" id="custom" />
                    <Label htmlFor="custom">Personnalisé</Label>
                  </div>
                </RadioGroup>

                {pomodoroPreset === 'custom' && (
                  <div className="grid grid-cols-2 gap-4 pl-6">
                    <div className="space-y-2">
                      <Label htmlFor="focus">Minutes de focus</Label>
                      <Input
                        id="focus"
                        type="number"
                        min="1"
                        max="120"
                        value={focusMin}
                        onChange={(e) => setFocusMin(parseInt(e.target.value) || 25)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="break">Minutes de pause</Label>
                      <Input
                        id="break"
                        type="number"
                        min="1"
                        max="60"
                        value={breakMin}
                        onChange={(e) => setBreakMin(parseInt(e.target.value) || 5)}
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="card-elegant p-8 space-y-6">
                <div className="flex items-center gap-3">
                  <Target className="h-6 w-6 text-primary" />
                  <h2 className="text-2xl font-semibold">Objectif 90 jours</h2>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="goal90">
                    Quel est votre objectif principal pour les 90 prochains jours ? *
                  </Label>
                  <Textarea
                    id="goal90"
                    placeholder="Ex: Lancer mon SaaS et atteindre 100 utilisateurs"
                    value={goal90}
                    onChange={(e) => setGoal90(e.target.value)}
                    rows={3}
                    required
                  />
                </div>
              </div>

              <div className="card-elegant p-8 space-y-6">
                <div className="flex items-center gap-3">
                  <Calendar className="h-6 w-6 text-primary" />
                  <h2 className="text-2xl font-semibold">Créneau quotidien</h2>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="dailyFocus">Minutes de deep work par jour</Label>
                    <Input
                      id="dailyFocus"
                      type="number"
                      min="15"
                      max="240"
                      value={dailyFocus}
                      onChange={(e) => setDailyFocus(parseInt(e.target.value) || 60)}
                    />
                    <p className="text-xs text-muted-foreground">Entre 15 et 240 minutes</p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="startTime">Heure de départ (optionnel)</Label>
                    <Input
                      id="startTime"
                      type="time"
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="card-elegant p-8 space-y-6">
                <div className="flex items-center gap-3">
                  <List className="h-6 w-6 text-primary" />
                  <h2 className="text-2xl font-semibold">Habitudes (max 3)</h2>
                </div>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="habit1">Habitude 1</Label>
                    <Input
                      id="habit1"
                      placeholder="Ex: 30 min d'exercice"
                      value={habit1}
                      onChange={(e) => setHabit1(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="habit2">Habitude 2</Label>
                    <Input
                      id="habit2"
                      placeholder="Ex: Lire 20 pages"
                      value={habit2}
                      onChange={(e) => setHabit2(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="habit3">Habitude 3</Label>
                    <Input
                      id="habit3"
                      placeholder="Ex: 10 min de méditation"
                      value={habit3}
                      onChange={(e) => setHabit3(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="card-elegant p-8 space-y-6">
                <div className="flex items-center gap-3">
                  <AlertCircle className="h-6 w-6 text-primary" />
                  <h2 className="text-2xl font-semibold">Distractions</h2>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="distractions">
                    Quelles sont vos principales distractions ?
                  </Label>
                  <Textarea
                    id="distractions"
                    placeholder="Ex: Réseaux sociaux, notifications, email..."
                    value={distractions}
                    onChange={(e) => setDistractions(e.target.value)}
                    rows={3}
                  />
                </div>
              </div>

              <Button type="submit" className="w-full btn-hero h-14 text-lg" disabled={loading}>
                {loading ? 'Configuration...' : 'Commencer mon parcours →'}
              </Button>
            </form>

            <div className="lg:sticky lg:top-8 h-fit">
              <div className="card-elegant p-6 space-y-4">
                <h3 className="text-lg font-semibold">Aperçu de votre système</h3>
                <div className="space-y-3 text-sm">
                  <div className="flex items-start gap-2">
                    <Clock className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                    <div>
                      <p className="font-medium">Timer</p>
                      <p className="text-muted-foreground">{focusMin} min focus / {breakMin} min pause</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <Target className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                    <div>
                      <p className="font-medium">Objectif 90j</p>
                      <p className="text-muted-foreground">{goal90 || 'À définir'}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <Calendar className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                    <div>
                      <p className="font-medium">Deep work quotidien</p>
                      <p className="text-muted-foreground">{dailyFocus} minutes{startTime && ` à partir de ${startTime}`}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <List className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                    <div>
                      <p className="font-medium">Habitudes ({habits.length}/3)</p>
                      {habits.length > 0 ? (
                        <ul className="text-muted-foreground space-y-1 mt-1">
                          {habits.map((h, i) => (
                            <li key={i}>• {h}</li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-muted-foreground">Aucune habitude définie</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

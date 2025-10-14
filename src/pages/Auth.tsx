import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  onAuthStateChanged
} from 'firebase/auth';
import { auth, googleProvider } from '@/lib/firebase';
import { ensureUserProfile, getUserProfile } from '@/lib/firestore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { Zap } from 'lucide-react';

export default function Auth() {
  const [searchParams] = useSearchParams();
  const [mode, setMode] = useState<'login' | 'register'>(
    (searchParams.get('mode') as 'login' | 'register') || 'login'
  );
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Check for redirect result on mount
    getRedirectResult(auth)
      .then(async (result) => {
        if (result?.user) {
          const profile = await ensureUserProfile(result.user);
          toast.success('Connexion réussie !');
          navigate(profile.onboarded ? '/app' : '/plans');
        }
      })
      .catch((error) => {
        handleAuthError(error);
      });

    // Check if already logged in
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const profile = await getUserProfile(user.uid);
        navigate(profile?.onboarded ? '/app' : '/plans');
      }
    });

    return () => unsubscribe();
  }, [navigate]);

  const handleAuthError = (error: any) => {
    console.error('Firebase Auth Error:', error.code, error.message);
    
    const errorMessages: Record<string, string> = {
      'auth/invalid-email': 'Adresse email invalide',
      'auth/user-disabled': 'Ce compte a été désactivé',
      'auth/user-not-found': 'Aucun compte trouvé avec cet email',
      'auth/wrong-password': 'Mot de passe incorrect',
      'auth/email-already-in-use': 'Un compte existe déjà avec cet email',
      'auth/weak-password': 'Le mot de passe doit contenir au moins 6 caractères',
      'auth/popup-closed-by-user': 'Connexion annulée',
      'auth/unauthorized-domain': 'Domaine non autorisé. Ajoutez ce domaine dans Firebase Console > Authentication > Settings > Authorized domains',
      'auth/cancelled-popup-request': 'Connexion annulée'
    };

    toast.error(errorMessages[error.code] || `Erreur: ${error.code || 'Une erreur est survenue'}`);
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const authMethod = mode === 'login' 
        ? signInWithEmailAndPassword 
        : createUserWithEmailAndPassword;

      const { user } = await authMethod(auth, email, password);
      const profile = await ensureUserProfile(user);
      
      toast.success(mode === 'login' ? 'Connexion réussie !' : 'Compte créé avec succès !');
      navigate(profile.onboarded ? '/app' : '/plans');
    } catch (error: any) {
      handleAuthError(error);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    setLoading(true);
    try {
      try {
        const { user } = await signInWithPopup(auth, googleProvider);
        const profile = await ensureUserProfile(user);
        toast.success('Connexion réussie !');
        navigate(profile.onboarded ? '/app' : '/plans');
      } catch (popupError: any) {
        if (popupError.code === 'auth/popup-blocked' || popupError.code === 'auth/cancelled-popup-request') {
          await signInWithRedirect(auth, googleProvider);
        } else {
          throw popupError;
        }
      }
    } catch (error: any) {
      handleAuthError(error);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Zap className="h-8 w-8 text-primary" />
            <span className="text-2xl font-bold">BuilderMind</span>
          </div>
          <h1 className="text-3xl font-bold">
            {mode === 'login' ? 'Bon retour !' : 'Créer votre compte'}
          </h1>
          <p className="text-muted-foreground">
            {mode === 'login' ? 'Connectez-vous pour continuer' : 'Commencez votre parcours d\'exécution'}
          </p>
        </div>

        <div className="card-elegant p-8 space-y-6">
          <div className="flex gap-2 p-1 bg-secondary rounded-lg">
            <button
              className={`flex-1 py-2 px-4 rounded-md transition-colors ${
                mode === 'login' ? 'bg-card shadow-sm' : 'hover:bg-card/50'
              }`}
              onClick={() => setMode('login')}
            >
              Se connecter
            </button>
            <button
              className={`flex-1 py-2 px-4 rounded-md transition-colors ${
                mode === 'register' ? 'bg-card shadow-sm' : 'hover:bg-card/50'
              }`}
              onClick={() => setMode('register')}
            >
              Créer un compte
            </button>
          </div>

          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={handleGoogleAuth}
            disabled={loading}
          >
            <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
              <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Continuer avec Google
          </Button>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="bg-card px-2 text-muted-foreground">ou</span>
            </div>
          </div>

          <form onSubmit={handleEmailAuth} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="vous@exemple.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Mot de passe</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <Button type="submit" className="w-full btn-hero" disabled={loading}>
              {loading ? 'Chargement...' : mode === 'login' ? 'Se connecter' : 'Créer mon compte'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}

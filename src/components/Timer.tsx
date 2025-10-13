import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Play, Pause, RotateCcw } from 'lucide-react';
import { storage, storageKeys, today } from '@/lib/storage';

interface TimerProps {
  focusMin: number;
  breakMin: number;
  userId: string;
}

export default function Timer({ focusMin, breakMin, userId }: TimerProps) {
  const [mode, setMode] = useState<'focus' | 'break'>('focus');
  const [timeLeft, setTimeLeft] = useState(focusMin * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [session, setSession] = useState(1);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const totalTime = mode === 'focus' ? focusMin * 60 : breakMin * 60;
  const progress = ((totalTime - timeLeft) / totalTime) * 100;

  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          const newTime = prev - 1;
          
          // Track deep work (only during focus mode)
          if (mode === 'focus' && newTime % 60 === 0) {
            const key = storageKeys.deepWork(userId, today());
            const current = storage.get<number>(key) || 0;
            storage.set(key, current + 1);
            
            // Update streak
            updateStreak();
          }
          
          return newTime;
        });
      }, 1000);
    } else if (timeLeft === 0) {
      handleTimerComplete();
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, timeLeft, mode, userId]);

  const updateStreak = () => {
    const streakKey = storageKeys.streak(userId);
    const lastActiveKey = storageKeys.lastActive(userId);
    const todayDate = today();
    
    const lastActive = storage.get<string>(lastActiveKey);
    const currentStreak = storage.get<number>(streakKey) || 0;
    
    if (!lastActive) {
      storage.set(streakKey, 1);
      storage.set(lastActiveKey, todayDate);
    } else if (lastActive !== todayDate) {
      const lastDate = new Date(lastActive);
      const currentDate = new Date(todayDate);
      const diffDays = Math.floor((currentDate.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));
      
      if (diffDays === 1) {
        storage.set(streakKey, currentStreak + 1);
      } else if (diffDays > 1) {
        storage.set(streakKey, 1);
      }
      storage.set(lastActiveKey, todayDate);
    }
  };

  const handleTimerComplete = () => {
    setIsRunning(false);
    if (mode === 'focus') {
      setMode('break');
      setTimeLeft(breakMin * 60);
    } else {
      setMode('focus');
      setTimeLeft(focusMin * 60);
      setSession((prev) => prev + 1);
    }
  };

  const toggleTimer = () => {
    setIsRunning(!isRunning);
  };

  const resetTimer = () => {
    setIsRunning(false);
    setMode('focus');
    setTimeLeft(focusMin * 60);
    setSession(1);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-center gap-6">
        <div 
          className="progress-ring"
          style={{ '--progress': progress } as any}
        >
          <div className="absolute inset-0 flex items-center justify-center z-10">
            <div className="text-center">
              <div className="text-5xl font-bold tabular-nums">{formatTime(timeLeft)}</div>
              <div className="text-sm text-muted-foreground mt-2 uppercase tracking-wider">
                {mode === 'focus' ? 'Focus' : 'Pause'}
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button
            size="lg"
            onClick={toggleTimer}
            className="btn-hero w-32"
          >
            {isRunning ? (
              <>
                <Pause className="h-5 w-5 mr-2" />
                Pause
              </>
            ) : (
              <>
                <Play className="h-5 w-5 mr-2" />
                Start
              </>
            )}
          </Button>
          <Button
            size="lg"
            variant="outline"
            onClick={resetTimer}
          >
            <RotateCcw className="h-5 w-5" />
          </Button>
        </div>

        <div className="text-center text-sm text-muted-foreground">
          Session #{session} • {focusMin}–{breakMin}
        </div>
      </div>
    </div>
  );
}

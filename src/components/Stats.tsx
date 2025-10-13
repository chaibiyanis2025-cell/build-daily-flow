import { useEffect, useState } from 'react';
import { storage, storageKeys, today } from '@/lib/storage';
import { Flame, Clock } from 'lucide-react';

interface StatsProps {
  userId: string;
}

export default function Stats({ userId }: StatsProps) {
  const [streak, setStreak] = useState(0);
  const [deepWorkMinutes, setDeepWorkMinutes] = useState(0);

  useEffect(() => {
    const loadStats = () => {
      const streakKey = storageKeys.streak(userId);
      const deepWorkKey = storageKeys.deepWork(userId, today());
      
      setStreak(storage.get<number>(streakKey) || 0);
      setDeepWorkMinutes(storage.get<number>(deepWorkKey) || 0);
    };

    loadStats();
    const interval = setInterval(loadStats, 5000);
    return () => clearInterval(interval);
  }, [userId]);

  return (
    <div className="grid grid-cols-2 gap-4">
      <div className="card-elegant p-6 space-y-2">
        <div className="flex items-center gap-2 text-warning">
          <Flame className="h-5 w-5" />
          <span className="text-sm font-medium">Streak</span>
        </div>
        <div className="text-3xl font-bold">{streak}</div>
        <div className="text-xs text-muted-foreground">jours consécutifs</div>
      </div>
      <div className="card-elegant p-6 space-y-2">
        <div className="flex items-center gap-2 text-primary">
          <Clock className="h-5 w-5" />
          <span className="text-sm font-medium">Deep Work</span>
        </div>
        <div className="text-3xl font-bold">{deepWorkMinutes}</div>
        <div className="text-xs text-muted-foreground">minutes aujourd'hui</div>
      </div>
    </div>
  );
}

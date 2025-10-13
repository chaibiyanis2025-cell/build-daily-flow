import { useState, useEffect } from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { storage, storageKeys, today } from '@/lib/storage';
import { List } from 'lucide-react';

interface HabitsProps {
  userId: string;
  habitNames: string[];
}

export default function Habits({ userId, habitNames }: HabitsProps) {
  const [checked, setChecked] = useState<Record<number, boolean>>({});

  useEffect(() => {
    const key = storageKeys.habits(userId, today());
    const savedState = storage.get<Record<number, boolean>>(key);
    if (savedState) {
      setChecked(savedState);
    }
  }, [userId]);

  const handleToggle = (index: number, value: boolean) => {
    const newState = { ...checked, [index]: value };
    setChecked(newState);
    const key = storageKeys.habits(userId, today());
    storage.set(key, newState);
  };

  if (habitNames.length === 0) {
    return null;
  }

  return (
    <div className="card-elegant p-6 space-y-4">
      <div className="flex items-center gap-2">
        <List className="h-5 w-5 text-primary" />
        <h3 className="text-lg font-semibold">Habitudes du jour</h3>
      </div>
      <div className="space-y-3">
        {habitNames.map((habit, index) => (
          <div key={index} className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors">
            <Checkbox
              id={`habit-${index}`}
              checked={checked[index] || false}
              onCheckedChange={(value) => handleToggle(index, value as boolean)}
            />
            <label
              htmlFor={`habit-${index}`}
              className={`flex-1 cursor-pointer ${
                checked[index] ? 'line-through text-muted-foreground' : ''
              }`}
            >
              {habit}
            </label>
          </div>
        ))}
      </div>
    </div>
  );
}

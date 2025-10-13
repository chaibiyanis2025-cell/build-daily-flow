import { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { storage, storageKeys, today } from '@/lib/storage';
import { Target } from 'lucide-react';

interface OneThingProps {
  userId: string;
}

export default function OneThing({ userId }: OneThingProps) {
  const [value, setValue] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const key = storageKeys.oneThing(userId, today());
    const savedValue = storage.get<string>(key);
    if (savedValue) {
      setValue(savedValue);
      setSaved(true);
    }
  }, [userId]);

  const handleSave = () => {
    const key = storageKeys.oneThing(userId, today());
    storage.set(key, value);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="card-elegant p-6 space-y-4">
      <div className="flex items-center gap-2">
        <Target className="h-5 w-5 text-primary" />
        <h3 className="text-lg font-semibold">One Thing du jour</h3>
      </div>
      <div className="flex gap-2">
        <Input
          placeholder="Quelle est LA chose que vous devez accomplir aujourd'hui ?"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="flex-1"
        />
        <Button onClick={handleSave} className="btn-hero">
          {saved ? '✓' : 'Save'}
        </Button>
      </div>
    </div>
  );
}

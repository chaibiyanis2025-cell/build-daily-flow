export const storage = {
  get: <T>(key: string): T | null => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : null;
    } catch {
      return null;
    }
  },

  set: (key: string, value: any): void => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error('Storage error:', error);
    }
  },

  remove: (key: string): void => {
    localStorage.removeItem(key);
  }
};

export const today = (): string => {
  const now = new Date();
  return now.toISOString().split('T')[0];
};

export const storageKeys = {
  oneThing: (uid: string, date: string) => `bm_${uid}_oneThing_${date}`,
  habits: (uid: string, date: string) => `bm_${uid}_habits_${date}`,
  habitNames: (uid: string) => `bm_${uid}_habitNames`,
  deepWork: (uid: string, date: string) => `bm_${uid}_deep_${date}`,
  streak: (uid: string) => `bm_${uid}_streak`,
  lastActive: (uid: string) => `bm_${uid}_lastActive`
};

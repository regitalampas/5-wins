export type WinId = 'physical' | 'mental' | 'spiritual' | 'financial' | 'heart';
export const WINS: WinId[] = ['physical', 'mental', 'spiritual', 'financial', 'heart'];

export interface Entry {
  win: WinId;
  deed: string;
  /** ISO local time */
  at: string;
  edited?: true;
}

/** 'YYYY-MM-DD' */
export type DayKey = string;
export type Log = Record<DayKey, Entry[]>;

export interface Settings {
  deeds: Record<WinId, string[]>;
  dayStartHour: number;
}

export const DEFAULT_SETTINGS: Settings = {
  deeds: {
    physical: ['Lift', 'Run', 'Boxing', '10k steps'],
    mental: ['Read', 'Language lesson', 'Take a class'],
    spiritual: ['Pray', 'Journal'],
    financial: ['Build a skill', 'Work on the business', 'Side hustle'],
    heart: ['Call grandma', 'Time with my girlfriend', 'Talk to a stranger', 'Give a compliment'],
  },
  dayStartHour: 3,
};

// Pure: turns the Settings draft (with its blank fields) into settings that are safe to save.
import { WINS, type Settings, type WinId } from '../domain/types';

export const MAX_DEEDS = 5;

/** Trims, drops blanks, de-duplicates and caps each win at five deeds.
 *  A win whose fields are all blank keeps its previous deeds, so a win always has one. */
export function cleanSettings(draft: Settings, previous: Settings): Settings {
  const deeds = {} as Record<WinId, string[]>;
  for (const win of WINS) {
    const list = [...new Set(draft.deeds[win].map((d) => d.trim()).filter(Boolean))].slice(0, MAX_DEEDS);
    deeds[win] = list.length > 0 ? list : [...previous.deeds[win]];
  }
  return { deeds, dayStartHour: draft.dayStartHour };
}

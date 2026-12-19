import { expect, test } from 'vitest';
import { cleanSettings } from '../src/ui/settingsDraft';
import { DEFAULT_SETTINGS, type Settings } from '../src/domain/types';

const previous: Settings = {
  deeds: {
    physical: ['Lift'], mental: ['Read'], spiritual: ['Pray'], financial: ['Save'], heart: ['Call'],
  },
  dayStartHour: 3,
};
const draft = (over: Partial<Settings['deeds']>, dayStartHour = 3): Settings => ({
  deeds: { ...previous.deeds, ...over }, dayStartHour,
});

test('cleanSettings: trims and drops blanks', () => {
  const out = cleanSettings(draft({ physical: ['  Run ', '', '   ', 'Lift'] }), previous);
  expect(out.deeds.physical).toEqual(['Run', 'Lift']);
});

test('cleanSettings: a win whose fields are all blank keeps its previous deeds', () => {
  const out = cleanSettings(draft({ heart: ['', ' ', '', '', ''] }), previous);
  expect(out.deeds.heart).toEqual(['Call']);
  expect(out.deeds.physical).toEqual(['Lift']);
});

test('cleanSettings: duplicates collapse', () => {
  const out = cleanSettings(draft({ mental: ['Read', ' Read', 'Write', 'Read '] }), previous);
  expect(out.deeds.mental).toEqual(['Read', 'Write']);
});

test('cleanSettings: more than five are capped at five', () => {
  const out = cleanSettings(draft({ spiritual: ['a', 'b', 'c', 'd', 'e', 'f', 'g'] }), previous);
  expect(out.deeds.spiritual).toEqual(['a', 'b', 'c', 'd', 'e']);
});

test('cleanSettings: dayStartHour passes through', () => {
  expect(cleanSettings(draft({}, 5), previous).dayStartHour).toBe(5);
  expect(cleanSettings(DEFAULT_SETTINGS, previous).dayStartHour).toBe(DEFAULT_SETTINGS.dayStartHour);
});

test('cleanSettings: does not change its inputs', () => {
  const d = draft({ physical: [' Run ', ''] });
  const copy = JSON.parse(JSON.stringify(d));
  cleanSettings(d, previous);
  expect(d).toEqual(copy);
});

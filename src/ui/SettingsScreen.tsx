import React, { useRef, useState } from 'react';
import { FW } from '../fivewins';
import { DEFAULT_SETTINGS, WINS, type DayKey, type Log, type Settings, type WinId } from '../domain/types';
import { exportJson, importJson, loadState, saveSettings } from '../storage/db';

export interface SettingsScreenProps {
  settings: Settings;
  today: DayKey;
  onSaved(s: Settings): void;
  onImported(state: { log: Log; settings: Settings }): void;
  onBack(): void;
}

const WIN_NAMES: Record<WinId, string> = {
  physical: 'Physical', mental: 'Mental', spiritual: 'Spiritual', financial: 'Financial', heart: 'Heart',
};
const MAX_DEEDS = 5;
const HOURS = [0, 1, 2, 3, 4, 5, 6];

const slots = (list: string[]) => Array.from({ length: MAX_DEEDS }, (_, i) => list[i] ?? '');

/** Turn the draft into settings that are always usable: no blank deeds, no blank ranks. */
function clean(draft: Settings, previous: Settings): Settings {
  const deeds = {} as Record<WinId, string[]>;
  for (const win of WINS) {
    const list = [...new Set(draft.deeds[win].map((d) => d.trim()).filter(Boolean))];
    // A win keeps at least one deed.
    deeds[win] = list.length > 0 ? list : previous.deeds[win];
  }
  const rankNames = DEFAULT_SETTINGS.rankNames.map((def, i) => draft.rankNames[i]?.trim() || def);
  return { deeds, dayStartHour: draft.dayStartHour, rankNames };
}

function Editor(props: { settings: Settings; onSaved(s: Settings): void }) {
  const { settings } = props;
  const [draft, setDraft] = useState<Settings>(() => ({
    deeds: Object.fromEntries(WINS.map((w) => [w, slots(settings.deeds[w])])) as Record<WinId, string[]>,
    dayStartHour: settings.dayStartHour,
    rankNames: [...settings.rankNames],
  }));
  const [note, setNote] = useState('');

  const edited = () => { if (note) setNote(''); };
  const setDeed = (win: WinId, i: number, text: string) => {
    edited();
    setDraft((d) => ({ ...d, deeds: { ...d.deeds, [win]: d.deeds[win].map((x, j) => (j === i ? text : x)) } }));
  };
  const setRank = (i: number, text: string) => {
    edited();
    setDraft((d) => ({ ...d, rankNames: d.rankNames.map((x, j) => (j === i ? text : x)) }));
  };

  async function save() {
    const next = clean(draft, settings);
    try {
      await saveSettings(next);
    } catch (err) {
      console.error('Could not save settings', err);
      setNote('Could not save your settings.');
      return;
    }
    props.onSaved(next);
    setDraft({ ...next, deeds: Object.fromEntries(WINS.map((w) => [w, slots(next.deeds[w])])) as Record<WinId, string[]> });
    setNote('Settings saved.');
  }

  return (
    <>
      <section className="settings-section">
        <h2 className="heading">Deeds</h2>
        {WINS.map((win) => (
          <div key={win} className="settings-win">
            <h3 className="label settings-win-name">
              <FW.Sigil win={win} size={24} />
              {WIN_NAMES[win]}
            </h3>
            {draft.deeds[win].map((text, i) => (
              <FW.Field
                key={i}
                label={`${WIN_NAMES[win]} deed ${i + 1}`}
                value={text}
                onChange={(t) => setDeed(win, i, t)}
              />
            ))}
          </div>
        ))}
      </section>

      <section className="settings-section">
        <h2 className="heading" id="day-start">Day starts at</h2>
        <div className="hours" role="radiogroup" aria-labelledby="day-start">
          {HOURS.map((h) => (
            <button
              key={h}
              type="button"
              role="radio"
              className="hour label"
              aria-checked={draft.dayStartHour === h}
              onClick={() => { edited(); setDraft((d) => ({ ...d, dayStartHour: h })); }}
            >
              {h}:00
            </button>
          ))}
        </div>
        <p className="small note">Wins logged before this hour count toward the day before.</p>
      </section>

      <section className="settings-section">
        <h2 className="heading">Rank names</h2>
        {draft.rankNames.map((name, i) => (
          <FW.Field key={i} label={`Rank ${i + 1}`} value={name} onChange={(t) => setRank(i, t)} />
        ))}
      </section>

      <div className="settings-save">
        <FW.Button onClick={save}>Save settings</FW.Button>
        <p className="body" role="status">{note}</p>
      </div>
    </>
  );
}

function Backup(props: { today: DayKey; onImported(state: { log: Log; settings: Settings }): void }) {
  const file = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<string | null>(null);
  const [note, setNote] = useState('');

  async function exportBackup() {
    setNote('');
    try {
      const json = await exportJson();
      const name = `5-wins-${props.today}.json`;
      const files = [new File([json], name, { type: 'application/json' })];
      if (navigator.canShare?.({ files })) {
        try {
          await navigator.share({ files });
          return;
        } catch (err) {
          // Closing the share sheet is a choice, not a failure.
          if (err instanceof DOMException && err.name === 'AbortError') return;
        }
      }
      const url = URL.createObjectURL(files[0]);
      const a = document.createElement('a');
      a.href = url;
      a.download = name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
    } catch (err) {
      console.error('Could not export', err);
      setNote('Could not export your backup.');
    }
  }

  async function chosen(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    setNote('');
    try {
      setPending(await f.text());
    } catch {
      setNote('Could not read that file.');
    }
  }

  async function replace() {
    const text = pending;
    setPending(null);
    if (text === null) return;
    try {
      const result = await importJson(text);
      if (!result.ok) {
        setNote(result.reason);
        return;
      }
      props.onImported(await loadState());
      setNote('Backup imported.');
    } catch (err) {
      console.error('Could not import', err);
      setNote('Could not write the backup to this device. Your log is unchanged.');
    }
  }

  return (
    <section className="settings-section">
      <h2 className="heading">Backup</h2>
      <p className="body note">Your log lives only on this phone. Export a copy now and then.</p>
      {pending === null ? (
        <>
          <FW.Button quiet onClick={exportBackup}>Export backup</FW.Button>
          <FW.Button quiet onClick={() => file.current?.click()}>Import backup</FW.Button>
        </>
      ) : (
        <div className="settings-confirm" role="group" aria-label="Import backup">
          <p className="body">Replace your log with this backup?</p>
          <FW.Button onClick={replace}>Replace log</FW.Button>
          <FW.Button quiet onClick={() => setPending(null)}>Cancel</FW.Button>
        </div>
      )}
      <input ref={file} type="file" accept="application/json,.json" hidden onChange={chosen} />
      <p className="body" role="status">{note}</p>
    </section>
  );
}

export function SettingsScreen(props: SettingsScreenProps) {
  // A fresh editor after an import, so the fields show the imported settings.
  const [version, setVersion] = useState(0);
  return (
    <div className="settings" data-theme="climb">
      <header className="history-top">
        <button type="button" className="back label" onClick={props.onBack}>Back</button>
      </header>
      <div className="settings-body">
        <h1 className="title">Settings</h1>
        <Editor key={version} settings={props.settings} onSaved={props.onSaved} />
        <Backup
          today={props.today}
          onImported={(state) => { props.onImported(state); setVersion((v) => v + 1); }}
        />
      </div>
    </div>
  );
}

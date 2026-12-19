import React, { useEffect, useRef, useState } from 'react';
import { BackArrow, IconButton } from './icons';
import { FW } from '../fivewins';
import { WINS, type DayKey, type Log, type Settings, type WinId } from '../domain/types';
import { exportJson, importJson, loadState, saveSettings } from '../storage/db';
import { MAX_DEEDS, cleanSettings } from './settingsDraft';
import { WIN_NAMES, winFill } from './WinDock';

export interface SettingsScreenProps {
  settings: Settings;
  today: DayKey;
  onSaved(s: Settings): void;
  onImported(state: { log: Log; settings: Settings }): void;
  onBack(): void;
}

const HOURS = [0, 1, 2, 3, 4, 5, 6];
/** Deeds save this long after the last keystroke. */
const SAVE_DELAY = 400;

const slots = (list: string[]) => Array.from({ length: MAX_DEEDS }, (_, i) => list[i] ?? '');
const toDraft = (s: Settings): Settings => ({
  deeds: Object.fromEntries(WINS.map((w) => [w, slots(s.deeds[w])])) as Record<WinId, string[]>,
  dayStartHour: s.dayStartHour,
});

/** Lets the screen save a pending edit before it leaves or imports. */
type Flush = () => Promise<void>;

function Editor(props: { settings: Settings; onSaved(s: Settings): void; flushRef: React.MutableRefObject<Flush | null> }) {
  const [draft, setDraft] = useState<Settings>(() => toDraft(props.settings));
  const [open, setOpen] = useState<WinId>('physical');
  const [failed, setFailed] = useState(false);
  const draftRef = useRef(draft);
  const saved = useRef(props.settings);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onSaved = useRef(props.onSaved);
  onSaved.current = props.onSaved;
  const tabs = useRef<HTMLDivElement>(null);
  const live = useRef(true);

  // The draft keeps its blank fields on screen; only the cleaned copy is saved.
  async function save(d: Settings) {
    if (timer.current) { clearTimeout(timer.current); timer.current = null; }
    const next = cleanSettings(d, saved.current);
    try {
      await saveSettings(next);
    } catch (err) {
      console.error('Could not save settings', err);
      if (live.current) setFailed(true);
      return;
    }
    saved.current = next;
    if (live.current) setFailed(false);
    onSaved.current(next);
  }

  const flush: Flush = async () => {
    if (timer.current) await save(draftRef.current);
  };
  props.flushRef.current = flush;

  useEffect(() => {
    live.current = true;
    return () => {
      live.current = false;
      if (timer.current) void save(draftRef.current);
    };
  }, []);

  function change(next: Settings, now: boolean) {
    draftRef.current = next;
    setDraft(next);
    if (now) { void save(next); return; }
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => { timer.current = null; void save(draftRef.current); }, SAVE_DELAY);
  }

  const setDeed = (i: number, text: string) => {
    const d = draftRef.current;
    change({ ...d, deeds: { ...d.deeds, [open]: d.deeds[open].map((x, j) => (j === i ? text : x)) } }, false);
  };

  function onTabKey(e: React.KeyboardEvent) {
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const i = (WINS.indexOf(open) + step + WINS.length) % WINS.length;
    setOpen(WINS[i]);
    tabs.current?.querySelectorAll<HTMLElement>('[role="tab"]')[i]?.focus();
  }

  return (
    <>
      <section className="settings-section">
        <h2 className="heading">Deeds</h2>
        <div>
          <div ref={tabs} className="deed-tabs" role="tablist" aria-label="Wins" onKeyDown={onTabKey}>
            {WINS.map((w) => (
              <button
                key={w}
                type="button"
                role="tab"
                id={`deed-tab-${w}`}
                className="deed-tab"
                style={winFill(w)}
                aria-label={WIN_NAMES[w]}
                aria-selected={w === open}
                aria-controls="deed-panel"
                tabIndex={w === open ? 0 : -1}
                onClick={() => setOpen(w)}
              >
                <FW.Sigil win={w} size={32} />
              </button>
            ))}
          </div>
          <div id="deed-panel" className="deed-panel" role="tabpanel" aria-labelledby={`deed-tab-${open}`} style={winFill(open)}>
            <h3 className="heading">{WIN_NAMES[open]}</h3>
            {draft.deeds[open].map((text, i) => (
              <FW.Field
                key={`${open}-${i}`}
                label={`${WIN_NAMES[open]} deed ${i + 1}`}
                value={text}
                placeholder="Add a deed"
                onChange={(t) => setDeed(i, t)}
              />
            ))}
          </div>
          <p className="body settings-status" role="status">{failed ? 'Could not save your settings.' : ''}</p>
        </div>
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
              onClick={() => change({ ...draftRef.current, dayStartHour: h }, true)}
            >
              {h}:00
            </button>
          ))}
        </div>
        <p className="small note">Wins logged before this hour count toward the day before.</p>
      </section>
    </>
  );
}

function Backup(props: {
  today: DayKey;
  beforeImport(): Promise<void>;
  onImported(state: { log: Log; settings: Settings }): void;
}) {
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
      // A deed edit still waiting to save must land before the backup replaces it.
      await props.beforeImport();
      const result = await importJson(text);
      if (!result.ok) {
        setNote(result.reason);
        return;
      }
      props.onImported(await loadState());
      setNote('Backup imported.');
    } catch (err) {
      console.error('Could not import', err);
      setNote('Could not import this backup.');
    }
  }

  return (
    <section className="settings-section">
      <h2 className="heading">Backup</h2>
      <p className="body note">Your log lives only on this phone. Export a copy now and then.</p>
      {pending === null ? (
        <div className="settings-buttons">
          <FW.Button onClick={exportBackup}>Export backup</FW.Button>
          <FW.Button onClick={() => file.current?.click()}>Import backup</FW.Button>
        </div>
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
  const flushRef = useRef<Flush | null>(null);
  const flush = () => flushRef.current?.() ?? Promise.resolve();
  const back = () => { void flush(); props.onBack(); };
  return (
    <div className="settings" data-theme="climb">
      <header className="history-top">
        <IconButton label="Back" onClick={back}><BackArrow /></IconButton>
      </header>
      <div className="settings-body">
        <h1 className="title">Settings</h1>
        <Editor key={version} settings={props.settings} onSaved={props.onSaved} flushRef={flushRef} />
        <Backup
          today={props.today}
          beforeImport={flush}
          onImported={(state) => { props.onImported(state); setVersion((v) => v + 1); }}
        />
      </div>
    </div>
  );
}

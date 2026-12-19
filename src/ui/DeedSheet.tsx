// Typed port of DeedSheet from design-system/components/bundle.js.
import React, { useState } from 'react';
import type { WinId } from '../domain/types';
import { FW } from '../fivewins';
import { WIN_NAMES, winFill } from './WinDock';

export interface DeedSheetProps {
  win: WinId;
  deeds: string[];
  logged: string | null;
  onLog(w: WinId, deed: string): void;
  onUndo(w: WinId): void;
}

export function DeedSheet({ win, deeds, logged, onLog, onUndo }: DeedSheetProps) {
  const [own, setOwn] = useState('');
  const name = WIN_NAMES[win];
  const list = logged && !deeds.includes(logged) ? deeds.concat(logged) : deeds;
  return (
    <section className="fw-sheet" tabIndex={-1} style={winFill(win)} role="dialog" aria-modal="true" aria-label={`${name} win`}>
      <header>
        <FW.Sigil win={win} size={88} />
        <h2 className="title">{name}</h2>
      </header>
      <ul>
        {list.map((d) => {
          const on = logged === d;
          return (
            <li key={d}>
              <button
                type="button"
                className={on ? 'fw-deed heading is-done' : 'fw-deed heading'}
                aria-pressed={on}
                onClick={() => onLog(win, d)}
              >
                {d}
              </button>
            </li>
          );
        })}
      </ul>
      <form onSubmit={(e) => { e.preventDefault(); if (own.trim()) onLog(win, own.trim()); }}>
        <FW.Field label="Something else" value={own} onChange={setOwn} />
        {own.trim() ? <FW.Button type="submit">Log win</FW.Button> : null}
      </form>
      {logged ? <FW.Button quiet onClick={() => onUndo(win)}>Undo win</FW.Button> : null}
    </section>
  );
}

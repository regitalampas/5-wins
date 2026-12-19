// Typed port of WinDock from design-system/components/bundle.js.
import React from 'react';
import { WINS, type WinId } from '../domain/types';
import { FW } from '../fivewins';

export const WIN_NAMES: Record<WinId, string> = {
  physical: 'Physical', mental: 'Mental', spiritual: 'Spiritual', financial: 'Financial', heart: 'Heart',
};

export const winFill = (w: WinId) => ({ '--w': `var(--win-${w})` }) as React.CSSProperties;

export interface WinDockProps {
  done: WinId[];
  onPress(w: WinId): void;
}

export function WinDock({ done, onPress }: WinDockProps) {
  return (
    <div className="fw-dock" role="group" aria-label="Today’s wins">
      {WINS.map((w) => {
        const on = done.includes(w);
        return (
          <button
            key={w}
            type="button"
            className={on ? 'fw-slabbtn is-done' : 'fw-slabbtn'}
            style={winFill(w)}
            aria-pressed={on}
            aria-label={WIN_NAMES[w]}
            onClick={() => onPress(w)}
          >
            <FW.Sigil win={w} />
          </button>
        );
      })}
    </div>
  );
}

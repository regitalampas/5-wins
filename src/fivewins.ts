import type {
  SigilProps, DayMarkProps, PillarsProps, ButtonProps, FieldProps,
} from '../design-system/components/index';
import type { ComponentType } from 'react';

export type { WinId, Day } from '../design-system/components/index';

export interface FiveWinsLib {
  Sigil: ComponentType<SigilProps>;
  DayMark: ComponentType<DayMarkProps>;
  Pillars: ComponentType<PillarsProps>;
  Button: ComponentType<ButtonProps>;
  Field: ComponentType<FieldProps>;
}

declare global {
  interface Window {
    FiveWins: FiveWinsLib;
  }
}

export const FW: FiveWinsLib = window.FiveWins;

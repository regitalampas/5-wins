import type {
  TodayProps, AscentProps, WinDockProps, DeedSheetProps, SigilProps,
  DayMarkProps, MonthProps, PillarsProps, ButtonProps, FieldProps,
} from '../design-system/components/index';
import type { ComponentType } from 'react';

export type { WinId, Day } from '../design-system/components/index';

export interface FiveWinsLib {
  Today: ComponentType<TodayProps>;
  Ascent: ComponentType<AscentProps>;
  WinDock: ComponentType<WinDockProps>;
  DeedSheet: ComponentType<DeedSheetProps>;
  Sigil: ComponentType<SigilProps>;
  DayMark: ComponentType<DayMarkProps>;
  Month: ComponentType<MonthProps>;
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

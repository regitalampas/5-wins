export type WinId = "physical" | "mental" | "spiritual" | "financial" | "heart";
/** Wins done in a day, in the order they were done. Five means gold. */
export type Day = WinId[];

export interface TodayProps { initial?: Day; date?: string; yesterday?: Day; onChange?: (order: Day) => void; onHistory?: () => void }
export interface AscentProps { order: Day; /** Set false to hide the figure. */ figure?: boolean; fit?: string; className?: string }
export interface WinDockProps { done: WinId[]; onPress: (id: WinId) => void; /** Show the win names under the symbols. */ names?: boolean; label?: string }
export interface DeedSheetProps { win: WinId; deeds?: string[]; logged?: string | true | null; onLog?: (id: WinId, deed: string) => void; onUndo?: (id: WinId) => void }
export interface SigilProps { win: WinId; size?: number; color?: string; title?: string }
export interface DayMarkProps { order?: Day; size?: number; future?: boolean; title?: string }
export interface MonthProps { name: string; length: number; /** Blank cells before the 1st, week starting Sunday. */ offset: number; today?: number; days: Day[]; onDay?: (day: number) => void }
export interface PillarsProps { counts: Partial<Record<WinId, number>>; days?: number; height?: number; label?: string }
export interface ButtonProps { children: string; quiet?: boolean; disabled?: boolean; type?: "button" | "submit"; onClick?: () => void }
export interface FieldProps { label: string; value?: string; defaultValue?: string; placeholder?: string; onChange?: (text: string) => void }

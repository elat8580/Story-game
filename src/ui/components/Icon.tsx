/** Small original line icons (no icon font, no emoji). */
const PATHS: Record<string, string> = {
  back: 'M15 5 L8 12 L15 19',
  undo: 'M9 7 L4 12 L9 17 M4 12 H14 Q20 12 20 18',
  redo: 'M15 7 L20 12 L15 17 M20 12 H10 Q4 12 4 18',
  reset: 'M4 12 A8 8 0 1 0 7 6 M4 4 V9 H9',
  hint: 'M9 18 H15 M10 21 H14 M12 3 A6 6 0 0 0 8 13.5 V16 H16 V13.5 A6 6 0 0 0 12 3',
  eye: 'M2 12 Q12 3 22 12 Q12 21 2 12 Z M12 9 A3 3 0 1 0 12.01 9',
  grip: 'M9 6 h.01 M15 6 h.01 M9 12 h.01 M15 12 h.01 M9 18 h.01 M15 18 h.01',
  close: 'M6 6 L18 18 M18 6 L6 18',
  lock: 'M7 11 V8 A5 5 0 0 1 17 8 V11 M5 11 H19 V21 H5 Z',
  book: 'M4 5 Q8 3 12 5 Q16 3 20 5 V19 Q16 17 12 19 Q8 17 4 19 Z M12 5 V19',
  gear: 'M12 8 A4 4 0 1 0 12.01 8 M12 2 V5 M12 19 V22 M2 12 H5 M19 12 H22 M5 5 L7 7 M17 17 L19 19 M5 19 L7 17 M17 7 L19 5',
  people: 'M8 11 A3 3 0 1 0 8.01 11 M16 11 A3 3 0 1 0 16.01 11 M3 20 Q8 13 13 20 M11 20 Q16 13 21 20',
  map: 'M3 6 L9 4 L15 6 L21 4 V18 L15 20 L9 18 L3 20 Z M9 4 V18 M15 6 V20',
  play: 'M8 5 L19 12 L8 19 Z',
  star: 'M12 3 L14.6 9 L21 9.5 L16 13.6 L17.6 20 L12 16.6 L6.4 20 L8 13.6 L3 9.5 L9.4 9 Z',
};

export function Icon({ name, size = 22 }: { name: string; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden className="icon">
      <path d={PATHS[name] ?? ''} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

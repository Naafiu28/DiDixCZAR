const icon = (path: string) => function Icon({ className = "size-6" }: { className?: string }) {
  return <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={path} /></svg>;
};

export const BagIcon = icon("M5 8h14l1 13H4L5 8Zm4 3V6a3 3 0 0 1 6 0v5");
export const CloseIcon = icon("M5 5l14 14M19 5 5 19");
export const MenuIcon = icon("M3 6h18M3 12h18M3 18h18");
export const SearchIcon = icon("M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13Zm4.7-1.8L21 21");
export const TurnIcon = icon("M21 12c0 2.8-4 5-9 5s-9-2.2-9-5 4-5 9-5c2.6 0 5 .6 6.600 1.600M19 4v5h-5");

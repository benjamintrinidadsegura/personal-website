export function PremiumGlyph({kind="layers"}:{kind?:"search"|"folder"|"layers"|"people"|"writing"|"arrow"}) {
 const paths={search:<><circle cx="10" cy="10" r="6.5"/><path d="m15 15 5 5"/></>,folder:<path d="M3 6h7l2 2h9l-2 12H2L3 6Zm0 0V3h7l2 3"/>,layers:<path d="m12 3 10 5-10 5L2 8l10-5Zm-9 9 9 5 9-5M3 17l9 5 9-5"/>,people:<><circle cx="9" cy="7" r="4"/><path d="M2 21v-3a7 7 0 0 1 14 0v3M16 3a4 4 0 0 1 0 8m2 3a6 6 0 0 1 4 6"/></>,writing:<path d="m4 17-1 5 5-1L22 7l-4-4L4 17Zm11-11 4 4"/>,arrow:<path d="M3 12h17m-6-6 6 6-6 6"/>};
 return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[kind]}</svg>;
}

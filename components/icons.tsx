export const Arrow = ({ className = "arr" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <path d="M3 10h13M11 4.5 16.5 10 11 15.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
export const Chevron = () => (
  <svg viewBox="0 0 10 6" fill="none" aria-hidden="true">
    <path d="M1 1l4 4 4-4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
export const Plus = () => (
  <svg viewBox="0 0 18 18" fill="none" aria-hidden="true">
    <path d="M9 2v14M2 9h14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);
export const Play = () => (
  <svg viewBox="0 0 20 22" fill="currentColor" aria-hidden="true">
    <path d="M19 9.27a2 2 0 0 1 0 3.46L3 21.96A2 2 0 0 1 0 20.23V1.77A2 2 0 0 1 3 .04z" />
  </svg>
);
export const Close = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d="M2 2l12 12M14 2 2 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);
export const Check = () => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M5 12.5l4.5 4.5L19 7.5" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
export const Stars = ({ n = 5 }: { n?: number }) => (
  <span className="stars" role="img" aria-label={`${n}/5`}>
    {Array.from({ length: n }).map((_, i) => (
      <svg key={i} viewBox="0 0 20 20" width="15" height="15" fill="currentColor" aria-hidden="true">
        <path d="M10 1.5l2.6 5.6 6.1.7-4.5 4.2 1.2 6L10 15l-5.4 3 1.2-6L1.3 7.8l6.1-.7z" />
      </svg>
    ))}
  </span>
);

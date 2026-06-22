export function CourtArt({ accent = "#18509a" }: { accent?: string }) {
  return (
    <svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
      <rect width="400" height="300" fill="#0a1f3c" />
      <rect x="40" y="50" width="320" height="200" rx="6" fill={accent} />
      <rect x="40" y="50" width="320" height="200" rx="6" fill="none" stroke="#fff" strokeWidth="3" />
      <line x1="200" y1="50" x2="200" y2="250" stroke="#fff" strokeWidth="3" />
      <line x1="40" y1="150" x2="360" y2="150" stroke="#fff" strokeWidth="2" opacity=".6" />
      <line x1="120" y1="50" x2="120" y2="250" stroke="#fff" strokeWidth="2" opacity=".5" />
      <line x1="280" y1="50" x2="280" y2="250" stroke="#fff" strokeWidth="2" opacity=".5" />
    </svg>
  );
}

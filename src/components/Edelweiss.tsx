/** Original vector edelweiss: two rings of woolly bracts around a cluster of flower heads. */
const PETAL = 'M0 0 C 7 -12, 11 -30, 0 -48 C -11 -30, -7 -12, 0 0 Z';
const HEADS: [number, number][] = [
  [0, 0],
  [8, -4],
  [-8, -3],
  [3, 8],
  [-6, 7],
];

export default function Edelweiss({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="-52 -52 104 104" className={className} aria-hidden="true">
      {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
        <path key={angle} d={PETAL} transform={`rotate(${angle})`} fill="#f4f7fa" stroke="#9db4c9" strokeWidth="0.8" />
      ))}
      {[22, 82, 142, 202, 262, 322].map((angle) => (
        <path key={angle} d={PETAL} transform={`rotate(${angle}) scale(0.66)`} fill="#ffffff" stroke="#b7c9d9" strokeWidth="1" />
      ))}
      {HEADS.map(([x, y]) => (
        <circle key={`${x},${y}`} cx={x} cy={y} r="5" fill="#d9b84a" stroke="#f6edc4" strokeWidth="1.5" />
      ))}
    </svg>
  );
}

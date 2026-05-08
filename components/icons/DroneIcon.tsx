interface Props {
  size?: number;
  className?: string;
}

export default function DroneIcon({ size = 24, className = '' }: Props) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {/* Central body */}
      <rect x="9.5" y="9.5" width="5" height="5" rx="1.2" />
      {/* Diagonal arms */}
      <line x1="9.5" y1="9.5" x2="6"  y2="6"  />
      <line x1="14.5" y1="9.5" x2="18" y2="6"  />
      <line x1="9.5" y1="14.5" x2="6"  y2="18" />
      <line x1="14.5" y1="14.5" x2="18" y2="18" />
      {/* Rotors (ellipses for perspective) */}
      <ellipse cx="5"  cy="5"  rx="2.5" ry="1.2" />
      <ellipse cx="19" cy="5"  rx="2.5" ry="1.2" />
      <ellipse cx="5"  cy="19" rx="2.5" ry="1.2" />
      <ellipse cx="19" cy="19" rx="2.5" ry="1.2" />
      {/* Package below body */}
      <rect x="10.5" y="15" width="3" height="2.5" rx="0.5" />
      <line x1="12" y1="14.5" x2="12" y2="15" />
    </svg>
  );
}

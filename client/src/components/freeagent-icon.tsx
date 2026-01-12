interface FreeAgentIconProps {
  className?: string;
}

export function FreeAgentIcon({ className = "" }: FreeAgentIconProps) {
  return (
    <svg 
      viewBox="0 0 48 48" 
      className={className}
      fill="currentColor"
    >
      <path d="M24 4C12.954 4 4 12.954 4 24s8.954 20 20 20 20-8.954 20-20S35.046 4 24 4zm-6 28V16h12v4H22v4h6v4h-6v4h-4z" />
    </svg>
  );
}

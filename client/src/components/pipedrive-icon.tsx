interface PipedriveIconProps {
  className?: string;
}

export function PipedriveIcon({ className = "" }: PipedriveIconProps) {
  return (
    <svg 
      viewBox="0 0 48 48" 
      className={className}
      fill="currentColor"
    >
      <path d="M24 4C12.954 4 4 12.954 4 24s8.954 20 20 20 20-8.954 20-20S35.046 4 24 4zm-4 28V16h8c4.418 0 8 3.582 8 8s-3.582 8-8 8h-4v4h-4zm4-8h4c2.209 0 4-1.791 4-4s-1.791-4-4-4h-4v8z" />
    </svg>
  );
}

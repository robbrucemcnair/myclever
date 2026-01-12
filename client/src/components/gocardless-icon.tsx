interface GoCardlessIconProps {
  className?: string;
}

export function GoCardlessIcon({ className = "" }: GoCardlessIconProps) {
  return (
    <svg 
      viewBox="0 0 48 48" 
      className={className}
      fill="currentColor"
    >
      <path d="M24 4C12.954 4 4 12.954 4 24s8.954 20 20 20 20-8.954 20-20S35.046 4 24 4zm-2 30c-5.523 0-10-4.477-10-10s4.477-10 10-10c3.67 0 6.862 1.98 8.59 4.93l-3.44 1.98C25.97 18.76 24.09 18 22 18c-3.314 0-6 2.686-6 6s2.686 6 6 6c2.09 0 3.97-.76 5.15-2.91l3.44 1.98C28.862 32.02 25.67 34 22 34zm10.5-4h-3v-3h-3v-6h3v-3h3v3h3v6h-3v3z" />
    </svg>
  );
}

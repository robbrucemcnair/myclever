interface IntegrationPlaceholderProps {
  name: string;
  className?: string;
}

export function IntegrationPlaceholder({ name, className = "" }: IntegrationPlaceholderProps) {
  const initials = name.split(' ').map(word => word[0]).join('').slice(0, 2).toUpperCase();
  return (
    <div className={`flex items-center justify-center rounded-lg bg-muted border border-border ${className}`}>
      <span className="text-xl font-bold text-muted-foreground">{initials}</span>
    </div>
  );
}

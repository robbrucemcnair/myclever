import { Plug2 } from "lucide-react";

interface IntegrationPlaceholderProps {
  name: string;
  className?: string;
}

export function IntegrationPlaceholder({ name, className = "" }: IntegrationPlaceholderProps) {
  const initials = name.split(' ').map(word => word[0]).join('').slice(0, 2).toUpperCase();
  return (
    <div className={`flex items-center justify-center rounded-lg bg-muted border border-border ${className}`}>
      <div className="flex flex-col items-center justify-center">
        <Plug2 className="h-3 w-3 text-muted-foreground mb-0.5" />
        <span className="text-[10px] font-semibold text-muted-foreground">{initials}</span>
      </div>
    </div>
  );
}

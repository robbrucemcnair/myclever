import logoSquare from "@assets/myclever.ai_Logo_Square_1766081193653.png";
import logoWide from "@assets/myclever.ai_Logo_Width_1766081286543.png";

interface LogoProps {
  size?: "sm" | "md" | "lg" | "xl";
  variant?: "square" | "wide";
  className?: string;
}

const sizeClasses = {
  sm: { square: "h-8", wide: "h-6" },
  md: { square: "h-10", wide: "h-8" },
  lg: { square: "h-16", wide: "h-12" },
  xl: { square: "h-24", wide: "h-16" },
};

export function Logo({ size = "md", variant = "square", className = "" }: LogoProps) {
  const sizes = sizeClasses[size];
  const logoSrc = variant === "wide" ? logoWide : logoSquare;
  const sizeClass = variant === "wide" ? sizes.wide : sizes.square;
  
  return (
    <img 
      src={logoSrc} 
      alt="myclever.ai" 
      className={`${sizeClass} object-contain ${className}`} 
    />
  );
}

export function LogoHero({ className = "" }: { className?: string }) {
  return (
    <div className={`flex flex-col items-center gap-3 ${className}`}>
      <img 
        src={logoSquare} 
        alt="myclever.ai" 
        className="h-40 md:h-56 object-contain" 
      />
    </div>
  );
}

export { logoSquare, logoWide };

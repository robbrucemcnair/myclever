import logoSquare from "@assets/myclever.ai_Logo_Square_1766081193653.png";
import logoWide from "@assets/myclever.ai_Logo_Width_1766081286543.png";
import logoBrain from "@assets/myclever.ai_Brain_1766082160351.png";

interface LogoProps {
  size?: "sm" | "md" | "lg" | "xl";
  variant?: "square" | "wide" | "brain";
  className?: string;
}

const sizeClasses = {
  sm: { square: "h-8", wide: "h-6", brain: "h-8" },
  md: { square: "h-10", wide: "h-8", brain: "h-10" },
  lg: { square: "h-16", wide: "h-12", brain: "h-10" },
  xl: { square: "h-24", wide: "h-16", brain: "h-16" },
};

export function Logo({ size = "md", variant = "square", className = "" }: LogoProps) {
  const sizes = sizeClasses[size];
  const logoSrc = variant === "wide" ? logoWide : variant === "brain" ? logoBrain : logoSquare;
  const sizeClass = sizes[variant];
  
  return (
    <img 
      src={logoSrc} 
      alt="myclever.ai" 
      className={`${sizeClass} object-contain ${className}`} 
    />
  );
}

export function ResponsiveLogo({ size = "lg", className = "" }: { size?: "sm" | "md" | "lg" | "xl"; className?: string }) {
  return (
    <>
      <Logo variant="brain" size={size} className={`md:hidden ${className}`} />
      <Logo variant="wide" size={size} className={`hidden md:block ${className}`} />
    </>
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

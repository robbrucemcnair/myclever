import logoImage from "@assets/myclever_home_logo 2_1763724784318.png";

interface LogoProps {
  size?: "sm" | "md" | "lg" | "xl";
  showText?: boolean;
  className?: string;
}

const sizeClasses = {
  sm: { logo: "h-10" },
  md: { logo: "h-12" },
  lg: { logo: "h-20" },
  xl: { logo: "h-28" },
};

export function Logo({ size = "md", showText = true, className = "" }: LogoProps) {
  const sizes = sizeClasses[size];
  
  return (
    <div className={`flex items-center ${className}`}>
      <img 
        src={logoImage} 
        alt="myclever AI" 
        className={`${sizes.logo} object-contain`} 
      />
    </div>
  );
}

export function LogoHero({ className = "" }: { className?: string }) {
  return (
    <div className={`flex flex-col items-center gap-3 ${className}`}>
      <img 
        src={logoImage} 
        alt="myclever AI" 
        className="h-40 md:h-56 object-contain" 
      />
    </div>
  );
}

import logoImage from "@assets/generated_images/myclever_logo_light_pink_filled_brain.png";

interface LogoProps {
  size?: "sm" | "md" | "lg" | "xl";
  showText?: boolean;
  className?: string;
}

const sizeClasses = {
  sm: { icon: "h-8 w-8", text: "text-lg" },
  md: { icon: "h-10 w-10", text: "text-xl" },
  lg: { icon: "h-16 w-16", text: "text-2xl" },
  xl: { icon: "h-24 w-24", text: "text-3xl" },
};

export function Logo({ size = "md", showText = true, className = "" }: LogoProps) {
  const sizes = sizeClasses[size];
  
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <img 
        src={logoImage} 
        alt="myclever AI" 
        className={`${sizes.icon} object-contain`} 
      />
      {showText && (
        <span className={`font-bold ${sizes.text} leading-none`}>
          myclever AI
        </span>
      )}
    </div>
  );
}

export function LogoHero({ className = "" }: { className?: string }) {
  return (
    <div className={`flex flex-col items-center gap-3 ${className}`}>
      <img 
        src={logoImage} 
        alt="myclever AI" 
        className="h-32 md:h-48 object-contain" 
      />
    </div>
  );
}

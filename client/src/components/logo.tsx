import logoImage from "@assets/IMG_9259_1764415839427.jpeg";

interface LogoProps {
  size?: "sm" | "md" | "lg" | "xl";
  showText?: boolean;
  className?: string;
}

const sizeClasses = {
  sm: { logo: "h-8", text: "text-base" },
  md: { logo: "h-10", text: "text-lg" },
  lg: { logo: "h-16", text: "text-2xl" },
  xl: { logo: "h-24", text: "text-3xl" },
};

export function Logo({ size = "md", showText = true, className = "" }: LogoProps) {
  const sizes = sizeClasses[size];
  
  return (
    <div className={`flex items-center gap-1 ${className}`}>
      <img 
        src={logoImage} 
        alt="myclever AI" 
        className={`${sizes.logo} object-contain`} 
      />
      {showText && (
        <span className={`font-semibold ${sizes.text} text-primary leading-none`}>
          AI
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
        className="h-40 md:h-56 object-contain" 
      />
    </div>
  );
}

interface SuperLogoMarkProps {
  size?: number;
  variant?: "dark" | "light" | "blue";
}

export function SuperLogoMark({ size = 32, variant = "dark" }: SuperLogoMarkProps) {
  const fillColor = variant === "blue" ? "#3b82f6" : variant === "dark" ? "#0f172a" : "#ffffff";
  const textColor = variant === "dark" ? "white" : variant === "blue" ? "white" : "#0f172a";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Inverted rounded triangle - yield sign style */}
      <path
        d="M7 4 
           H25 
           Q29 4 29 8 
           Q29 9 28.5 10 
           L18 27 
           Q16 31 14 27 
           L3.5 10 
           Q3 9 3 8 
           Q3 4 7 4 
           Z"
        fill={fillColor}
      />
      {/* S letter */}
      <text
        x="16"
        y="14"
        textAnchor="middle"
        dominantBaseline="middle"
        fill={textColor}
        fontSize="13"
        fontWeight="700"
        fontFamily="system-ui, -apple-system, sans-serif"
      >
        S
      </text>
    </svg>
  );
}

interface SuperLogoProps {
  size?: "sm" | "md" | "lg";
  variant?: "dark" | "light" | "blue";
}

export function SuperLogo({ size = "md", variant = "light" }: SuperLogoProps) {
  const logoSizes = {
    sm: 24,
    md: 32,
    lg: 48,
  };
  
  const textSizes = {
    sm: "text-lg",
    md: "text-xl",
    lg: "text-3xl",
  };

  const textColor = variant === "dark" ? "text-slate-900" : "text-white";
  
  // Determine logo mark variant
  const logoMarkVariant = variant === "blue" ? "blue" : variant === "dark" ? "light" : "dark";

  return (
    <div className="flex items-center gap-2">
      <SuperLogoMark size={logoSizes[size]} variant={logoMarkVariant} />
      <span className={`font-bold ${textSizes[size]} ${textColor}`}>
        Super
      </span>
    </div>
  );
}

import { forwardRef } from "react";
import { Loader2 } from "lucide-react";

export const Button = forwardRef(function Button({ 
  children, variant = "primary", size = "md", loading = false, disabled = false, 
  className = "", type = "button", onClick, ...props 
}, ref) {
  const base = "inline-flex items-center justify-center gap-2 font-medium rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-background disabled:opacity-50 disabled:cursor-not-allowed";
  const variants = {
    primary: "bg-accentSlate text-white hover:bg-accentSlate/90 focus:ring-accentSlate",
    bronze: "bg-accentBronze text-white hover:bg-accentBronzeHover focus:ring-accentBronze",
    outline: "border border-border text-textPrimary hover:bg-surface focus:ring-accentBronze",
    ghost: "text-textSecondary hover:bg-surface hover:text-textPrimary focus:ring-accentBronze"
  };
  const sizes = {
    sm: "px-3 py-1.5 text-sm",
    md: "px-6 py-3 text-base",
    lg: "px-8 py-4 text-lg"
  };
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin" />}
      {children}
    </button>
  );
});

export const IconButton = forwardRef(function IconButton({ 
  children, variant = "ghost", size = "md", className = "", ...props 
}, ref) {
  const base = "inline-flex items-center justify-center rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-background";
  const variants = {
    ghost: "text-textSecondary hover:bg-surface hover:text-textPrimary focus:ring-accentBronze",
    outline: "border border-border text-textPrimary hover:bg-surface focus:ring-accentBronze",
    primary: "bg-accentSlate text-white hover:bg-accentSlate/90 focus:ring-accentSlate"
  };
  const sizes = { sm: "p-2", md: "p-3", lg: "p-4" };
  return (
    <button ref={ref} className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...props}>
      {children}
    </button>
  );
});

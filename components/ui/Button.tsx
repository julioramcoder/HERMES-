import { ButtonHTMLAttributes } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  loading?: boolean;
};

export function Button({
  children,
  loading = false,
  disabled,
  className = "",
  ...props
}: ButtonProps) {
  return (
    <button
      disabled={disabled || loading}
      className={`
        rounded-lg 
        bg-amber-400 
        px-4 
        py-2 
        font-semibold 
        text-slate-950 
        transition 
        hover:bg-amber-300 
        disabled:cursor-not-allowed 
        disabled:opacity-60
        ${className}
      `}
      {...props}
    >
      {loading ? "Cargando..." : children}
    </button>
  );
}
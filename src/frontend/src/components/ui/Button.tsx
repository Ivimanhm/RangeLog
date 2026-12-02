import type { JSX } from "preact";
export function Button({
  children,
  variant = "secondary",
  ...props
}: JSX.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "danger" | "ghost";
}) {
  return (
    <button {...props} class={`button ${variant} ${props.class ?? ""}`}>
      {children}
    </button>
  );
}

import type { ComponentChildren } from "preact";
export function SectionTitle({
  children,
  meta,
  action,
}: {
  children: ComponentChildren;
  meta?: string;
  action?: ComponentChildren;
}) {
  return (
    <div class="section-title">
      <h2>{children}</h2>
      {meta && <span>{meta}</span>}
      {action}
    </div>
  );
}

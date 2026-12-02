import type { ComponentChildren } from "preact";
import { useId, useState } from "preact/hooks";
export function Field({
  label,
  children,
}: {
  label: string;
  children: ComponentChildren;
}) {
  const [error, setError] = useState("");
  const errorId = useId();
  function validate(element: EventTarget | null) {
    if (!(
      element instanceof HTMLInputElement ||
      element instanceof HTMLTextAreaElement
    ))
      return;
    const message = element.validationMessage;
    setError(message);
    element.setAttribute("aria-invalid", String(!!message));
    if (message) element.setAttribute("aria-describedby", errorId);
    else element.removeAttribute("aria-describedby");
  }
  return (
    <label
      class="field"
      onInvalidCapture={(event) => validate(event.target)}
      onBlurCapture={(event) => validate(event.target)}
      onInputCapture={(event) => {
        if (error) validate(event.target);
      }}
    >
      <span>{label}</span>
      {children}
      {error && (
        <small id={errorId} class="field-error" role="alert">
          {error}
        </small>
      )}
    </label>
  );
}

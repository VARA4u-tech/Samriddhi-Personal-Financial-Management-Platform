import { cloneElement, isValidElement, useId, type ReactNode, type ReactElement } from "react";

export function FormField({
  label,
  error,
  children,
}: {
  label: string;
  error?: string | undefined;
  children: ReactNode;
}) {
  const id = useId();
  const native = isValidElement(children) && typeof children.type === "string";
  const control = native
    ? cloneElement(children as ReactElement<Record<string, unknown>>, {
        id,
        "aria-invalid": !!error,
        "aria-describedby": error ? `${id}-error` : undefined,
      })
    : children;
  return (
    <div>
      {native ? (
        <label htmlFor={id} className="block text-xs text-white/70 mb-1.5">
          {label}
        </label>
      ) : (
        <span className="block text-xs text-white/70 mb-1.5">{label}</span>
      )}
      {control}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-xs text-flux-pink mt-1">
          {error}
        </p>
      )}
    </div>
  );
}

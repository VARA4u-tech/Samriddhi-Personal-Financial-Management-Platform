import { useState, type ComponentPropsWithoutRef } from "react";

type AuthInputProps = ComponentPropsWithoutRef<"input"> & {
  id: string;
  value: string;
  error: string;
};

export function AuthInput({ id, value, error, onChange, children, ...props }: AuthInputProps) {
  const [touched, setTouched] = useState(false);
  const message = touched || value ? error : "";

  return (
    <>
      <div className="relative mt-2">
        <input
          {...props}
          id={id}
          value={value}
          required
          onBlur={() => setTouched(true)}
          onChange={(event) => {
            setTouched(true);
            onChange?.(event);
          }}
          aria-invalid={!!message}
          aria-describedby={message ? id + "-error" : undefined}
          className={`block h-12 w-full rounded-xl border border-white/15 bg-white/5 pl-4 text-base focus:border-flux-orange focus:outline-none aria-invalid:border-red-300 aria-invalid:focus:ring-2 aria-invalid:focus:ring-red-300/30 ${children ? "pr-12" : "pr-4"}`}
        />
        {children}
      </div>
      <p
        id={id + "-error"}
        aria-live="polite"
        className="mt-1.5 text-sm leading-5 text-red-300 empty:hidden"
      >
        {message}
      </p>
    </>
  );
}

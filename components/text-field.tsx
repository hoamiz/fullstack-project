"use client";

export function TextField({
  id,
  label,
  placeholder = "",
  type = "text",
  value,
  onChange,
  className,
  name,
  hasError,
}: {
  id?: string;
  label?: string;
  placeholder?: string;
  type?: string;
  value?: string | number;
  onChange?: React.ChangeEventHandler<HTMLInputElement>;
  className?: string;
  name?: string;
  hasError?: string;
}) {
  return (
    <div className="flex flex-col gap-2 w-full max-w-full">
      {label && <label htmlFor={id ?? name}>{label}</label>}
      <input
        id={id ?? name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={className}
        aria-describedby={hasError ? hasError : undefined}
      />
    </div>
  );
}

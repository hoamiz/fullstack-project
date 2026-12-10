"use client";

export function FormError({
  message,
  id,
}: {
  message: string;
  id?: string;
}) {
  return (
    <div
      className="text-red-500 text-md"
      role="status"
      aria-live="polite"
      id={id}
    >
      {message}
    </div>
  );
}

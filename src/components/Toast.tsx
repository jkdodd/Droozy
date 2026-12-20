interface ToastProps {
  message: string | null;
}

export function Toast({ message }: ToastProps) {
  if (!message) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed bottom-6 right-6 z-[60] rounded-lg bg-neutral-950 px-3.5 py-2 text-xs font-medium text-white shadow-lg dark:bg-neutral-100 dark:text-neutral-950"
    >
      {message}
    </div>
  );
}

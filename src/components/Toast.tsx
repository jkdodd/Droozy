interface ToastProps {
  message: string | null;
}

export function Toast({ message }: ToastProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className={`pointer-events-none fixed bottom-14 right-6 z-[60] rounded-lg bg-neutral-950 px-3.5 py-2 text-xs font-medium text-white shadow-lg transition-opacity duration-150 dark:bg-neutral-100 dark:text-neutral-950 lg:bottom-16 lg:right-10 ${
        message ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {message ?? ''}
    </div>
  );
}

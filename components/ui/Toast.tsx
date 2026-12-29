export function Toast({ message }: { message: string }) {
  return (
    <div
      role="status"
      aria-atomic
      className="pointer-events-none fixed inset-x-0 bottom-12 z-50 mx-auto w-fit max-w-full rounded-full bg-ink px-5 py-3 text-surface shadow-soft empty:hidden"
    >
      {message}
    </div>
  );
}

export function EmptyState({
  title,
  children,
}: {
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="space-y-4 px-4 py-8 text-center">
      <h2>{title}</h2>
      {children}
    </section>
  );
}

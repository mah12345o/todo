/** A box with a slim title strip, used all over the app. */
export function Panel({
  title,
  aside,
  className = "",
  children,
  ...rest
}: {
  title: string;
  aside?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
} & Omit<React.ComponentProps<"section">, "title">) {
  return (
    <section aria-label={title} className={`border border-line bg-panel ${className}`} {...rest}>
      <div className="flex h-11 items-center justify-between gap-3 border-b border-line bg-strip pl-5">
        <h2 className="text-[15px] font-medium">{title}</h2>
        <div className="flex items-center self-stretch pr-5 text-[15px] whitespace-nowrap text-soft">{aside}</div>
      </div>
      {children}
    </section>
  );
}

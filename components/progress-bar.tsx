export function ProgressBar({ value, color, className = "h-2" }: { value: number; color: string; className?: string }) {
  return (
    <span className={`block w-full overflow-hidden bg-line ${className}`}>
      <span
        className="block h-full transition-[width] duration-300 ease-out"
        style={{ width: `${value}%`, backgroundColor: color }}
      />
    </span>
  );
}

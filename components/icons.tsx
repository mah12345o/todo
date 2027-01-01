type IconProps = { className?: string };

function Icon({ className = "size-[18px]", children }: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`shrink-0 ${className}`}
    >
      {children}
    </svg>
  );
}

export const NotebookIcon = (p: IconProps) => (
  <Icon {...p}><path d="M5 3h14v18H5zM9 3v18M12.5 8H16M12.5 12H16" /></Icon>
);
export const EditIcon = (p: IconProps) => <Icon {...p}><path d="M4 20l1-5L16 4l4 4L9 19l-5 1zM14 6l4 4" /></Icon>;
export const TrashIcon = (p: IconProps) => (
  <Icon {...p}><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5" /></Icon>
);
export const ArrowIcon = (p: IconProps) => <Icon {...p}><path d="M5 12h14M13 6l6 6-6 6" /></Icon>;
export const CloseIcon = (p: IconProps) => <Icon {...p}><path d="M5 5l14 14M19 5L5 19" /></Icon>;
export const MinusIcon = (p: IconProps) => <Icon {...p}><path d="M5 12h14" /></Icon>;
export const DownIcon = (p: IconProps) => <Icon {...p}><path d="M6 9l6 6 6-6" /></Icon>;
export const CalendarIcon = (p: IconProps) => <Icon {...p}><path d="M4 5h16v15H4zM4 10h16M8 3v4M16 3v4" /></Icon>;
export const DoneIcon = (p: IconProps) => (
  <Icon {...p}><circle cx="12" cy="12" r="9" /><path d="M8 12.5l3 3 5-6" /></Icon>
);
export const UndoIcon = (p: IconProps) => <Icon {...p}><path d="M8 5L4 9l4 4M4 9h10a5.5 5.5 0 010 11H9" /></Icon>;
export const RedoIcon = (p: IconProps) => <Icon {...p}><path d="M16 5l4 4-4 4M20 9H10a5.5 5.5 0 000 11h5" /></Icon>;
export const DownloadIcon = (p: IconProps) => <Icon {...p}><path d="M12 4v11M7 11l5 5 5-5M4 20h16" /></Icon>;
export const MoveIcon = (p: IconProps) => (
  <Icon {...p}><path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3" /></Icon>
);
export const SelectIcon = (p: IconProps) => <Icon {...p}><path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M11 4h2M11 20h2M4 11v2M20 11v2" /></Icon>;

/** The icons a step of a flow can have, by the name that is saved */
export const STEP_ICONS: Record<string, string> = {
  filter: "M4 5h16l-6 7.5V19l-4-2v-4.5z",
  branch: "M7 8v8M7 4a2 2 0 100 4 2 2 0 000-4M7 16a2 2 0 100 4 2 2 0 000-4M17 6a2 2 0 100 4 2 2 0 000-4M17 10c0 4-10 2-10 6",
  check: "M5 13l4.5 4.5L19 7",
  database: "M5 6c0-4 14-4 14 0v12c0 4-14 4-14 0zM5 6c0 4 14 4 14 0M5 12c0 4 14 4 14 0",
  lock: "M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 017 0v3",
  user: "M12 4a4 4 0 100 8 4 4 0 000-8M4.5 20.5c0-8 15-8 15 0",
  globe: "M12 3a9 9 0 100 18 9 9 0 000-18M3 12h18M12 3c-5 5-5 13 0 18M12 3c5 5 5 13 0 18",
  server: "M4 4h16v7H4zM4 13h16v7H4zM7.5 7.5h.01M7.5 16.5h.01",
  mail: "M3 6h18v12H3zM3 7l9 7 9-7",
  code: "M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14",
  clock: "M12 3a9 9 0 100 18 9 9 0 000-18M12 7v5l3.5 2",
  warning: "M12 4L2.5 20h19zM12 10v4.5M12 17.5h.01",
};
export const StepIcon = ({ name, ...p }: IconProps & { name: string }) => <Icon {...p}><path d={STEP_ICONS[name]} /></Icon>;

export const ResizeIcon = (p: IconProps) => <Icon {...p}><path d="M21 5L5 21M21 14l-7 7" /></Icon>;
export const TickIcon = ({ className }: IconProps) => (
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M4 13l5 5L20 6" />
  </svg>
);

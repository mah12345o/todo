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
export const DoneIcon = (p: IconProps) => (
  <Icon {...p}><circle cx="12" cy="12" r="9" /><path d="M8 12.5l3 3 5-6" /></Icon>
);
export const ResizeIcon = (p: IconProps) => <Icon {...p}><path d="M21 5L5 21M21 14l-7 7" /></Icon>;
export const TickIcon = ({ className }: IconProps) => (
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M4 13l5 5L20 6" />
  </svg>
);

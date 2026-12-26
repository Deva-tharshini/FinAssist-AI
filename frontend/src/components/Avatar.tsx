interface AvatarProps {
  initials: string;
  size?: 'sm' | 'md' | 'lg';
  label?: string;
}

export function Avatar({ initials, size = 'md', label }: AvatarProps) {
  return (
    <span
      className={`avatar avatar--${size}`}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {initials}
    </span>
  );
}

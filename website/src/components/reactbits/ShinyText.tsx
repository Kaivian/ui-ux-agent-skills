interface ShinyTextProps {
  text: string;
  disabled?: boolean;
  className?: string;
}

export function ShinyText({ text, disabled = false, className = '' }: ShinyTextProps) {
  return (
    <span className={`shiny-text${disabled ? ' shiny-text--static' : ''} ${className}`.trim()}>
      {text}
    </span>
  );
}

interface LogoLoopProps {
  items: string[];
  ariaLabel: string;
  reducedMotion: boolean;
}

export function LogoLoop({ items, ariaLabel, reducedMotion }: LogoLoopProps) {
  if (reducedMotion) {
    return (
      <ul className="logo-loop-static" aria-label={ariaLabel}>
        {items.map((label) => (
          <li key={label}>{label}</li>
        ))}
      </ul>
    );
  }

  return (
    <div className="logo-loop">
      <div className="logo-loop__track">
        <ul className="logo-loop__list" aria-label={ariaLabel}>
          {items.map((label) => (
            <li key={label}>{label}</li>
          ))}
        </ul>
        <ul className="logo-loop__list logo-loop__dup" aria-hidden="true">
          {items.map((label) => (
            <li key={`dup-${label}`}>{label}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

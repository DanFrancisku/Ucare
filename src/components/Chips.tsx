/** Pick-one buttons, e.g. note type, mood, incident level. */
export function Chips<T extends string>({ options, value, onChange, className = '' }: {
  options: readonly T[];
  value: T;
  onChange(v: T): void;
  className?: string;
}) {
  return (
    <div className={`chips ${className}`}>
      {options.map((v) => (
        <button key={v} type="button" className={value === v ? 'on' : ''} onClick={() => onChange(v)}>
          {v}
        </button>
      ))}
    </div>
  );
}

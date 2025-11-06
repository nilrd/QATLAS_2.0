import { useEffect, useRef } from 'react';

interface Props extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'onChange' | 'value'> {
  value: string;
  onChange: (value: string) => void;
  minRows?: number;
  maxHeight?: number;
}

export default function AutoResizeTextarea({ value, onChange, minRows = 1, maxHeight, className = '', ...rest }: Props) {
  const ref = useRef<HTMLTextAreaElement | null>(null);

  const resize = () => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
    if (maxHeight && el.scrollHeight > maxHeight) {
      el.style.height = `${maxHeight}px`;
      el.style.overflowY = 'auto';
    } else {
      el.style.overflowY = 'hidden';
    }
  };

  useEffect(() => {
    resize();
  }, [value]);

  return (
    <textarea
      ref={ref}
      rows={minRows}
      className={`w-full bg-transparent border-0 focus:outline-none focus:ring-1 focus:ring-primary rounded px-1 py-0.5 text-sm leading-5 whitespace-pre-wrap resize-none ${className}`}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onInput={resize}
      {...rest}
    />
  );
}

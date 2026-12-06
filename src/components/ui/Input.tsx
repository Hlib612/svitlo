import type { InputHTMLAttributes } from 'react';
import './Input.css';

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  error?: string;
  hint?: string;
};

export function Input({ label, error, hint, id, className = '', ...rest }: InputProps) {
  const fieldClass = error ? `sp-input sp-input--error ${className}` : `sp-input ${className}`;

  return (
    <div className="sp-field">
      {label && (
        <label htmlFor={id} className="sp-field__label">
          {label}
        </label>
      )}
      <input id={id} className={fieldClass.trim()} {...rest} />
      {error && <span className="sp-field__error">{error}</span>}
      {!error && hint && <span className="sp-field__hint">{hint}</span>}
    </div>
  );
}

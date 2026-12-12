import type { SelectHTMLAttributes } from 'react';
import './Select.css';

export type SelectOption = {
  value: string;
  label: string;
};

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label?: string;
  options: SelectOption[];
  error?: string;
};

export function Select({ label, options, error, id, className = '', ...rest }: SelectProps) {
  const selectClass = error ? `sp-select sp-select--error ${className}` : `sp-select ${className}`;

  return (
    <div className="sp-select-field">
      {label && (
        <label htmlFor={id} className="sp-select-field__label">
          {label}
        </label>
      )}
      <select id={id} className={selectClass.trim()} {...rest}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && <span className="sp-select-field__error">{error}</span>}
    </div>
  );
}

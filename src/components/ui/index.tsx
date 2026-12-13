import type { ButtonHTMLAttributes, CSSProperties, ReactNode } from 'react';
import { Icon, type IconName } from './Icon';
import type { TaskTag } from '@/types/task';
import './ui.css';

export { Icon, type IconName };

const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ');

/* ---------- Button (Figma: Button / Primary) ---------- */
type ButtonVariant = 'primary' | 'ghost' | 'dark';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  block?: boolean;
  icon?: IconName;
  iconRight?: IconName;
}

export function Button({
  variant = 'primary',
  block,
  icon,
  iconRight,
  className,
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cx('btn', `btn--${variant}`, block && 'btn--block', className)}
      {...rest}
    >
      {icon && <Icon name={icon} size={20} />}
      {children}
      {iconRight && <Icon name={iconRight} size={20} />}
    </button>
  );
}

/* ---------- IconButton (Figma: icon btn 52×52) ---------- */
interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: IconName;
  label: string;
  badge?: boolean;
}

export function IconButton({ icon, label, badge, className, type = 'button', ...rest }: IconButtonProps) {
  return (
    <button type={type} className={cx('icon-btn', className)} aria-label={label} title={label} {...rest}>
      <Icon name={icon} size={20} />
      {badge && <span className="icon-btn__badge" />}
    </button>
  );
}

/* ---------- StatusChip ---------- */
export function StatusChip({ on, className }: { on: boolean; className?: string }) {
  return (
    <span className={cx('status-chip', on ? 'is-on' : 'is-off', className)}>
      <i />
      {on ? 'Світло є' : 'Світла немає'}
    </span>
  );
}

/* ---------- NeedsBadge ---------- */
const NEEDS: Record<TaskTag, { icon: IconName; label: string }> = {
  light: { icon: 'zap', label: 'Світло' },
  internet: { icon: 'wifi', label: 'Інтернет' },
  none: { icon: 'moon', label: 'Будь-коли' },
};

export function NeedsBadge({ tag }: { tag: TaskTag }) {
  const meta = NEEDS[tag];
  return (
    <span className={cx('needs-badge', `needs-badge--${tag}`)}>
      <Icon name={meta.icon} size={14} />
      {meta.label}
    </span>
  );
}

/* ---------- TaskCard ---------- */
interface TaskCardProps {
  title: string;
  meta: string;
  tag: TaskTag;
  done: boolean;
  onToggle?: () => void;
  onDelete?: () => void;
  warning?: string;
}

export function TaskCard({ title, meta, tag, done, onToggle, onDelete, warning }: TaskCardProps) {
  return (
    <div className={cx('task-card', done && 'is-done')}>
      <button
        type="button"
        className="task-card__check"
        onClick={onToggle}
        aria-pressed={done}
        aria-label={done ? `Позначити «${title}» невиконаною` : `Позначити «${title}» виконаною`}
      >
        {done && <Icon name="check" size={16} strokeWidth={2.5} />}
      </button>
      <div className="task-card__content">
        <p className="task-card__title">{title}</p>
        <p className="task-card__meta">
          <Icon name="clock" size={14} />
          <span>{meta}</span>
          {warning && <span className="task-card__warn">· {warning}</span>}
        </p>
      </div>
      <NeedsBadge tag={tag} />
      {onDelete && (
        <button type="button" className="task-card__delete" onClick={onDelete} aria-label={`Видалити «${title}»`}>
          <Icon name="trash" size={16} />
        </button>
      )}
    </div>
  );
}

/* ---------- ChecklistItem ---------- */
interface ChecklistItemProps {
  label: string;
  done: boolean;
  onToggle: () => void;
  onDelete?: () => void;
}

export function ChecklistItem({ label, done, onToggle, onDelete }: ChecklistItemProps) {
  return (
    <div className={cx('check-item', done && 'is-done')}>
      <button type="button" className="check-item__main" onClick={onToggle} aria-pressed={done}>
        <span className="check-item__box">{done && <Icon name="check" size={14} strokeWidth={2.5} />}</span>
        <span className="check-item__label">{label}</span>
      </button>
      {onDelete && (
        <button type="button" className="check-item__delete" onClick={onDelete} aria-label={`Видалити «${label}»`}>
          <Icon name="x" size={16} />
        </button>
      )}
    </div>
  );
}

/* ---------- ListRow (налаштування) ---------- */
interface ListRowProps {
  icon: IconName;
  title: string;
  subtitle?: string;
  value?: ReactNode;
  onClick?: () => void;
  danger?: boolean;
}

export function ListRow({ icon, title, subtitle, value, onClick, danger }: ListRowProps) {
  return (
    <button type="button" className={cx('list-row', danger && 'is-danger')} onClick={onClick}>
      <span className="list-row__icon">
        <Icon name={icon} size={20} />
      </span>
      <span className="list-row__text">
        <span className="t-body">{title}</span>
        {subtitle && <span className="t-caption c-secondary">{subtitle}</span>}
      </span>
      {value !== undefined && <span className="list-row__value t-caption">{value}</span>}
      <Icon name="chevron-right" size={18} className="list-row__chevron" />
    </button>
  );
}

/* ---------- Card ---------- */
interface CardProps {
  children: ReactNode;
  className?: string;
  strong?: boolean;
  style?: CSSProperties;
  as?: 'div' | 'section' | 'article' | 'form';
}

export function Card({ children, className, strong, style, as: Tag = 'div' }: CardProps) {
  return (
    <Tag className={cx('card', strong && 'card--strong', className)} style={style}>
      {children}
    </Tag>
  );
}

/* ---------- Glow (Figma: ellipse «glow», amber, blur) ---------- */
export function Glow({ size, top, left, right }: { size: number; top: number; left?: number; right?: number }) {
  return <span className="glow" aria-hidden="true" style={{ width: size, height: size, top, left, right }} />;
}

/* ---------- ProgressBar ---------- */
export function ProgressBar({ value, height = 8, label }: { value: number; height?: number; label?: string }) {
  const pct = Math.max(0, Math.min(1, value)) * 100;
  return (
    <div
      className="progress"
      style={{ height }}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(pct)}
      aria-label={label}
    >
      <div className="progress__fill" style={{ width: `${pct}%` }} />
    </div>
  );
}

/* ---------- Segmented (День / Тиждень) ---------- */
interface SegmentedProps<T extends string> {
  options: Array<{ value: T; label: string }>;
  value: T;
  onChange: (value: T) => void;
  label: string;
}

export function Segmented<T extends string>({ options, value, onChange, label }: SegmentedProps<T>) {
  return (
    <div className="segmented" role="tablist" aria-label={label}>
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          role="tab"
          aria-selected={opt.value === value}
          className={cx('segmented__item', opt.value === value && 'is-active')}
          onClick={() => onChange(opt.value)}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

/* ---------- FilterChip ---------- */
export function FilterChip({
  active,
  children,
  onClick,
}: {
  active: boolean;
  children: ReactNode;
  onClick: () => void;
}) {
  return (
    <button type="button" className={cx('filter-chip', active && 'is-active')} aria-pressed={active} onClick={onClick}>
      {children}
    </button>
  );
}

/* ---------- Choice tile (Що потрібно / Вигляд) ---------- */
export function ChoiceTile({
  active,
  children,
  onClick,
}: {
  active: boolean;
  children: ReactNode;
  onClick: () => void;
}) {
  return (
    <button type="button" className={cx('choice-tile', active && 'is-active')} aria-pressed={active} onClick={onClick}>
      {children}
    </button>
  );
}

/* ---------- TextField (Figma: Input) ---------- */
interface TextFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  id: string;
  autoFocus?: boolean;
  inputRef?: React.Ref<HTMLInputElement>;
  type?: string;
  maxLength?: number;
}

export function TextField({ label, value, onChange, placeholder, id, autoFocus, inputRef, type = 'text', maxLength }: TextFieldProps) {
  return (
    <div className="field">
      <label htmlFor={id} className="t-caps c-muted">
        {label}
      </label>
      <input
        id={id}
        ref={inputRef}
        className="field__input"
        type={type}
        value={value}
        placeholder={placeholder}
        autoFocus={autoFocus}
        maxLength={maxLength}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

/* ---------- Modal ---------- */
export function Modal({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  if (!open) return null;
  return (
    <div className="modal" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        className="modal__dialog"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onKeyDown={(e) => e.key === 'Escape' && onClose()}
      >
        <div className="modal__head">
          <h2 className="t-h2">{title}</h2>
          <IconButton icon="x" label="Закрити" onClick={onClose} className="icon-btn--sm" />
        </div>
        {children}
      </div>
    </div>
  );
}

/* ---------- Toast ---------- */
export function Toast({ message, action }: { message: string; action?: { label: string; onClick: () => void } }) {
  return (
    <div className="toast" role="status" aria-live="polite">
      <span>{message}</span>
      {action && (
        <button type="button" className="toast__action" onClick={action.onClick}>
          {action.label}
        </button>
      )}
    </div>
  );
}

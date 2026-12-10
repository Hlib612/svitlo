interface Props {
  title: string;
  hint: string;
}

/** Заглушка для порожнього графіка або відсутності справ */
export default function EmptyState({ title, hint }: Props) {
  return (
    <div className="tl-empty" role="status">
      <p className="tl-empty__title">{title}</p>
      <p className="tl-empty__hint">{hint}</p>
    </div>
  );
}

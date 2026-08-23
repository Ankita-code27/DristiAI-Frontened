export default function Card({ children, className = '', as: Tag = 'div', ...props }) {
  return (
    <Tag
      className={`bg-paper-card rounded-2xl border border-ink-900/[0.06] shadow-[0_1px_2px_rgba(15,27,46,0.04)] ${className}`}
      {...props}
    >
      {children}
    </Tag>
  );
}

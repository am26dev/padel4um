import { Icon } from "@/lib/icons";

export function Checks({ items, style }: { items: React.ReactNode[]; style?: React.CSSProperties }) {
  return (
    <ul className="checks" style={style}>
      {items.map((item, i) => (
        <li key={i}>
          <Icon name="check" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

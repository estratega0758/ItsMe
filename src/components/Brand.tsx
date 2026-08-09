interface BrandProps {
  compact?: boolean;
}

export function Brand({ compact = false }: BrandProps) {
  return (
    <div className={`brand ${compact ? "brand--compact" : ""}`}>
      <span className="brand-mark" aria-hidden="true">
        ✳
      </span>
      <span className="brand-name">It'sMe</span>
      {!compact && <span className="brand-caption">PERSONAL USER MANUAL</span>}
    </div>
  );
}

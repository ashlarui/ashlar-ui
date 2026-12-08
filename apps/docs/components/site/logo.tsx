/** The solid-ashlar mark: four dressed stones laid in courses. */
export function AshlarMark(props: { size?: number; class?: string }) {
  const s = () => props.size ?? 20;
  return (
    <svg width={s()} height={s()} viewBox="0 0 32 32" aria-hidden="true" class={props.class}>
      <rect width="32" height="32" rx="8" fill="currentColor" />
      <g class="fill-background">
        <rect x="7" y="8" width="18" height="4" rx="1" />
        <rect x="7" y="14" width="8" height="4" rx="1" />
        <rect x="17" y="14" width="8" height="4" rx="1" />
        <rect x="7" y="20" width="18" height="4" rx="1" />
      </g>
    </svg>
  );
}

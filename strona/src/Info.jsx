import { Text, Tooltip, UnstyledButton } from "@mantine/core";

export function Info({ nazwa, children }) {
  return (
    <Tooltip label={children} withArrow fz={14} px={12} py={6} events={{ hover: true, focus: true, touch: true }}>
      <UnstyledButton aria-label={`${nazwa} - pokaż oznaczenie`}
                      style={{ display: "inline-flex", verticalAlign: "middle", padding: 4, margin: "-4px -4px -4px 2px",
                               borderRadius: 12, color: "var(--mantine-color-gray-5)" }}>
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.3"
             strokeLinecap="round" aria-hidden="true">
          <circle cx="7" cy="7" r="6" />
          <path d="M7 6.4v3.4" />
          <circle cx="7" cy="4.2" r="0.8" fill="currentColor" stroke="none" />
        </svg>
      </UnstyledButton>
    </Tooltip>
  );
}

export function NazwaInfo({ nazwa, symbol, ...tekst }) {
  const i = nazwa.lastIndexOf(" ") + 1;
  return (
    <Text size="sm" {...tekst}>
      {nazwa.slice(0, i)}
      <span style={{ whiteSpace: "nowrap" }}>{nazwa.slice(i)}<Info nazwa={nazwa}>{symbol}</Info></span>
    </Text>
  );
}

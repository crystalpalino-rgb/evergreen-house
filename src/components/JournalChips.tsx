/**
 * A chip row on a Journal post: the same chip the room pages open on (Shop
 * All) followed by one chip per card section, each a jump to that section's
 * heading. Counts are the number of cards under the chip, read off the cards
 * the post renders, never typed.
 */
export type JournalChip = {
  label: string;
  /** In-page anchor, e.g. "#the-finds". */
  href: string;
  count: number;
  /** The chip for the view the page is already showing (Shop All). */
  current?: boolean;
};

export function JournalChips({
  ariaLabel,
  chips,
}: {
  ariaLabel: string;
  chips: JournalChip[];
}) {
  /* Chip size and padding are the room pages' own (owner, 2026-12-25). */
  const chipClass =
    "rounded-full border border-beige/50 bg-white px-3 py-1 text-xs font-medium text-warm-gray transition-colors hover:border-terracotta hover:text-terracotta sm:px-4 sm:py-1.5 sm:text-sm";
  const currentChipClass =
    "rounded-full border border-terracotta bg-white px-3 py-1 text-xs font-medium text-terracotta sm:px-4 sm:py-1.5 sm:text-sm";
  return (
    <nav
      aria-label={ariaLabel}
      className="mb-6 flex flex-wrap gap-2 border-b border-beige/20 pb-6"
    >
      {chips.map((chip) => (
        <a
          key={chip.href}
          href={chip.href}
          className={chip.current ? currentChipClass : chipClass}
        >
          {chip.label} ({chip.count})
        </a>
      ))}
    </nav>
  );
}

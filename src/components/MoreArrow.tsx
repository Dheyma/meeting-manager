/** The small grey triangle of FABS (Receivables & payables), before the name of everything that shows more details when
 *  clicked: ▸, and ▾ while its details are open. Drawn by the stylesheet, so sorting and copying a list leave it out.
 *  Twice the letter size, without making its line taller. */
export default function MoreArrow({ open = false }: { open?: boolean }) {
  return <span aria-hidden className={`mr-1.5 inline-block w-[1em] shrink-0 origin-left -translate-y-px text-left scale-200 font-normal text-gray-500 ${open ? "before:content-['▾']" : "before:content-['▸']"}`} />;
}

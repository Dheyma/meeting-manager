import { ChevronDown, ChevronRight } from "lucide-react";

/** The small grey arrow, as in FABS and EXPERTS, on everything that shows more details when clicked: to the right, and down
 *  while its details are open. Before the name when they open under it, after the name when it leads to them. */
export default function MoreArrow({ open = false }: { open?: boolean }) {
  const Icon = open ? ChevronDown : ChevronRight;
  return <Icon size={14} aria-hidden className="inline-block shrink-0 align-[-2px] text-gray-400" />;
}

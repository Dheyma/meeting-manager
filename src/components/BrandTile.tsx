import Image from "next/image";
import Link from "next/link";
import logo from "../../public/dheyma-logo.png";

/** The Dheyma logo and company name at the left end of the top bar, on every page. White behind it, as the
 *  gold fades on the colour of the bar. In a narrow window only the logo shows, to leave room for the tabs. */
export default function BrandTile() {
  return (
    <Link href="/home" title="Home menu" className="flex shrink-0 items-center gap-2 bg-white px-2.5 text-gray-800">
      <Image src={logo} alt="Dheyma Global Ventures Pvt. Ltd." className="h-[38px] w-auto max-w-none" sizes="120px" loading="eager" />
      <span aria-hidden className="hidden whitespace-nowrap text-xs font-semibold leading-[14px] xl:block">
        Dheyma Global Ventures
        <br />
        Pvt. Ltd.
      </span>
    </Link>
  );
}

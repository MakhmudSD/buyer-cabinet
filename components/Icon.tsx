import type { SVGProps } from "react";
import type { ProcessingStatus } from "../lib/statuses";

export type IconName =
  | "box"
  | "check"
  | "download"
  | "clock"
  | "arrow"
  | "document"
  | "building"
  | "grid"
  | "chevron"
  | "info"
  | "truck"
  | "card"
  | "clipboard"
  | "search"
  | "fileCheck"
  | "wallet"
  | "layers"
  | "settings"
  | "refresh"
  | "close";
const paths: Record<IconName, React.ReactNode> = {
  clipboard: (
    <>
      <rect x="5" y="5" width="14" height="16" rx="2" />
      <path d="M9 5V3h6v2M9 10h6m-6 4h6m-6 4h4" />
    </>
  ),
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m16 16 5 5" />
    </>
  ),
  fileCheck: (
    <>
      <path d="M6 3h8l4 4v14H6zM14 3v5h4m-9 6 2 2 4-4" />
    </>
  ),
  wallet: (
    <>
      <path d="M4 6h15v5M4 6l12-3 3 3M4 6v14h16V11h-6v5h6M16 13.5h.01" />
    </>
  ),
  layers: (
    <>
      <path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5" />
    </>
  ),
  settings: (
    <>
      <path d="M4 6h5m4 0h7M4 12h12m4 0h0M4 18h3m4 0h9" />
      <circle cx="11" cy="6" r="2" />
      <circle cx="18" cy="12" r="2" />
      <circle cx="9" cy="18" r="2" />
    </>
  ),
  refresh: (
    <>
      <path d="M20 11a8 8 0 1 0-2 6M20 4v7h-7" />
    </>
  ),
  close: <path d="m6 6 12 12M18 6 6 18" />,
  box: (
    <>
      <path d="m3 7 9-4 9 4v10l-9 4-9-4V7Z" />
      <path d="m3 7 9 4 9-4M12 11v10M7.5 5l9 4" />
    </>
  ),
  check: <path d="m5 12 4 4L19 6" />,
  download: (
    <>
      <path d="M12 3v12m-5-5 5 5 5-5M5 16v4h14v-4" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  arrow: <path d="M4 12h15m-6-6 6 6-6 6" />,
  document: (
    <>
      <path d="M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h6" />
    </>
  ),
  building: (
    <>
      <path d="M4 21V8h7v13M11 21V3h9v18M2 21h20M7 11v2m0 3v2m7-11h3m-3 4h3m-3 4h3" />
    </>
  ),
  grid: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </>
  ),
  chevron: <path d="m9 6 6 6-6 6" />,
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5m0-8h.01" />
    </>
  ),
  truck: (
    <>
      <path d="M3 5h12v12H3zM15 9h4l3 4v4h-7" />
      <circle cx="7" cy="18" r="2" fill="none" />
      <circle cx="18" cy="18" r="2" fill="none" />
    </>
  ),
  card: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3 10h18m-14 5h4" />
    </>
  ),
};
export function Icon({
  name,
  ...props
}: SVGProps<SVGSVGElement> & { name: IconName }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {paths[name]}
    </svg>
  );
}

export const processingIcons: Record<ProcessingStatus, IconName> = {
  received: "clipboard",
  matching: "search",
  offer_ready: "document",
  confirmed: "fileCheck",
  assembling: "box",
  shipped: "truck",
  cancelled: "close",
};

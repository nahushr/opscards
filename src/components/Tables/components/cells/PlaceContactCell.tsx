import React from "react";
import AlternateEmailIcon from "@mui/icons-material/AlternateEmail";
import LanguageIcon from "@mui/icons-material/Language";
import MapOutlinedIcon from "@mui/icons-material/MapOutlined";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";

export type PlaceContactLinkKind = "phone" | "email" | "website" | "map";

export interface PlaceContactLink {
  kind: PlaceContactLinkKind;
  label: string;
  href: string;
  title?: string;
}

export interface PlaceContactIdentifier {
  label: string;
  value: string;
}

export interface PlaceContactCellValue {
  address?: string | null;
  cityLine?: string | null;
  links?: readonly PlaceContactLink[];
  identifiers?: readonly PlaceContactIdentifier[];
}

export interface PlaceContactCellProps {
  value?: PlaceContactCellValue | null;
  emptyText: string;
  testId?: string;
  /** Keep provider IDs on one compact line and expose their full values on hover. */
  compactIdentifiers?: boolean;
}

const linkPresentation: Record<PlaceContactLinkKind, {
  icon: React.ReactNode;
  className: string;
  external: boolean;
}> = {
  phone: {
    icon: <PhoneOutlinedIcon fontSize="inherit" />,
    className: "tw:text-teal-700 tw:hover:bg-teal-50",
    external: false,
  },
  email: {
    icon: <AlternateEmailIcon fontSize="inherit" />,
    className: "tw:text-cyan-700 tw:hover:bg-cyan-50",
    external: false,
  },
  website: {
    icon: <LanguageIcon fontSize="inherit" />,
    className: "tw:text-blue-700 tw:hover:bg-blue-50",
    external: true,
  },
  map: {
    icon: <MapOutlinedIcon fontSize="inherit" />,
    className: "tw:text-indigo-700 tw:hover:bg-indigo-50",
    external: true,
  },
};

/** A compact address, contact, and directory-identifier layout for grid cells. */
export default function PlaceContactCell({
  value,
  emptyText,
  testId = "place-contact-cell",
  compactIdentifiers = false,
}: Readonly<PlaceContactCellProps>) {
  const record = value ?? {};
  const address = record.address?.trim() ?? "";
  const cityLine = record.cityLine?.trim() ?? "";
  const links = record.links ?? [];
  const identifiers = record.identifiers ?? [];
  const hasContent = Boolean(address || cityLine || links.length || identifiers.length);

  if (!hasContent) {
    return <span className="tw:text-sm tw:text-slate-400" data-test-id={testId}>{emptyText}</span>;
  }

  return (
    <div
      className="tw:flex tw:h-full tw:w-full tw:min-w-0 tw:flex-col tw:justify-center tw:gap-1.5 tw:py-1.5"
      data-test-id={testId}
    >
      {(address || cityLine) && (
        <div className="tw:flex tw:min-w-0 tw:items-start tw:gap-1.5">
          <PlaceOutlinedIcon className="tw:mt-0.5 tw:h-4 tw:w-4 tw:shrink-0 tw:text-cyan-700" fontSize="small" aria-hidden="true" />
          <div className="tw:min-w-0 tw:flex-1">
            {address && <div className="tw:break-words tw:text-sm tw:font-medium tw:leading-5 tw:text-slate-800">{address}</div>}
            {cityLine && <div className="tw:break-words tw:text-xs tw:leading-4 tw:text-slate-500">{cityLine}</div>}
          </div>
        </div>
      )}

      {links.length > 0 && (
        <div className="tw:flex tw:min-w-0 tw:flex-wrap tw:items-center tw:gap-1">
          {links.map((link, index) => {
            const presentation = linkPresentation[link.kind];
            return (
              <a
                key={`${link.kind}-${link.href}-${index}`}
                href={link.href}
                title={link.title ?? link.label}
                target={presentation.external ? "_blank" : undefined}
                rel={presentation.external ? "noreferrer" : undefined}
                className={`tw:inline-flex tw:min-w-0 tw:max-w-full tw:items-center tw:gap-1 tw:rounded-md tw:px-1.5 tw:py-0.5 tw:text-xs tw:font-medium tw:transition-colors tw:focus-visible:outline-2 tw:focus-visible:outline-offset-1 tw:focus-visible:outline-cyan-700 ${presentation.className}`}
                onClick={(event) => event.stopPropagation()}
              >
                <span className="tw:flex tw:shrink-0 tw:items-center tw:text-sm" aria-hidden="true">{presentation.icon}</span>
                <span className="tw:truncate">{link.label}</span>
                {presentation.external && <OpenInNewIcon fontSize="inherit" className="tw:shrink-0" aria-hidden="true" />}
              </a>
            );
          })}
        </div>
      )}

      {identifiers.length > 0 && (
        <div className={`tw:flex tw:min-w-0 ${compactIdentifiers ? "tw:flex-nowrap tw:gap-x-2" : "tw:flex-wrap tw:gap-x-3 tw:gap-y-0.5"} tw:text-[11px] tw:leading-4 tw:text-slate-500`}>
          {identifiers.map((identifier) => (
            <span key={`${identifier.label}-${identifier.value}`} className={`tw:min-w-0 tw:max-w-full tw:truncate ${compactIdentifiers ? "tw:flex-1" : ""}`} title={`${identifier.label}: ${identifier.value}`}>
              <span className="tw:font-semibold tw:text-slate-600">{identifier.label}</span>{" "}
              <span className="tw:font-mono">{identifier.value}</span>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

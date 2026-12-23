import { useMemo, useState } from "react";
import Avatar from "@mui/material/Avatar";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import LinkedInIcon from "@mui/icons-material/LinkedIn";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import { GridChip } from "../Grid/GridChip";
import { SearchInput } from "../Primitives/inputs";
import { formatOpsPhoneDisplay } from "../../utils/formatters";
import miscStyles from "../../styles/miscellaneous.module.scss";
import viewStyles from "../../styles/viewProductDetails.module.scss";
import {
  DEFAULT_STOREFRONT_ADDRESS_BOOK_LABELS,
  StorefrontAddressBookCard,
  type StorefrontAddressBookCardData,
  type StorefrontAddressBookCardLabels,
} from "./StorefrontAddressBookCard";
import type { ViewLeadContact } from "./ViewLeadDetails";

export interface CompanyLeadsCardProps {
  /** List of company lead contacts to display (index 0 is optionally badged as Primary). */
  leads: readonly ViewLeadContact[];
  /** Whether to show the "Primary" chip on the first lead in the list. */
  markFirstAsPrimary?: boolean;
  /** Number of leads rendered initially and added per "Show more" click. */
  pageSize?: number;
  /** Search input placeholder text. */
  searchPlaceholder?: string;
  /** Accessible label for the search input. */
  searchAriaLabel?: string;
  /** Empty state message when no leads are supplied. */
  emptyMessage?: string;
  /** Empty state message when no leads match the search query. */
  noMatchesMessage?: string;
  /** Optional custom labels for nested StorefrontAddressBookCard instances. */
  addressBookLabels?: StorefrontAddressBookCardLabels;
  /** Optional test ID prefix. */
  testId?: string;
  /** Optional wrapper class name. */
  className?: string;
}

const DEFAULT_LABEL_PALETTE = ["#087d70", "#2563eb", "#7c3aed", "#d97706", "#0f766e"];

const getLeadName = (person: ViewLeadContact, index: number): string =>
  person.fullName ??
  person.name ??
  ([person.firstName, person.lastName].filter(Boolean).join(" ") || `Lead ${index + 1}`);

const getLeadAddresses = (person: ViewLeadContact, name: string): StorefrontAddressBookCardData[] =>
  Array.isArray(person.addresses)
    ? person.addresses.map((addr, aIdx) => ({
        addressId: typeof addr.addressId === "number" ? addr.addressId : aIdx + 1,
        addressType: addr.addressType ?? addr.nickname ?? `Address ${aIdx + 1}`,
        nameOnAddress: addr.nameOnAddress ?? name,
        emailOnAddress: addr.emailOnAddress ?? person.email,
        phoneOnAddress: addr.phoneOnAddress ?? person.phone,
        streetAddress: addr.streetAddress,
        streetAddress2: addr.streetAddress2,
        city: addr.city,
        state: addr.state,
        postalCode: addr.postalCode,
        country: addr.country ?? "United States",
        countryCode: addr.countryCode ?? (addr.country?.length === 2 ? addr.country : "US"),
        isPrimary: addr.isPrimary ?? aIdx === 0,
      }))
    : [];

const getLabelText = (item: string | { label: string; color?: string }): string =>
  typeof item === "string" ? item : item.label;

const buildLeadSearchText = (
  person: ViewLeadContact,
  index: number,
  name: string,
  formattedPhoneDisplay: string | undefined,
  markFirstAsPrimary: boolean,
): { text: string; digits: string } => {
  const assigned = person.assignedTo && typeof person.assignedTo === "object" ? person.assignedTo : undefined;
  const labelTexts = Array.isArray(person.labels) ? person.labels.map(getLabelText) : [];
  const addressTexts = Array.isArray(person.addresses)
    ? person.addresses.flatMap((addr) => [
        addr.addressType,
        addr.nickname,
        addr.nameOnAddress,
        addr.emailOnAddress,
        addr.phoneOnAddress,
        addr.streetAddress,
        addr.streetAddress2,
        addr.city,
        addr.state,
        addr.postalCode,
        addr.country,
        addr.countryCode,
        addr.isPrimary ? "primary default" : "",
      ])
    : [];

  const parts = [
    person.leadId,
    person.firstName,
    person.lastName,
    person.fullName,
    person.name,
    name,
    markFirstAsPrimary && index === 0 ? "primary" : "",
    person.email,
    person.phone,
    formattedPhoneDisplay,
    person.countryCode,
    person.phoneCountryCode,
    person.title,
    person.stage,
    person.source,
    person.seniority,
    person.department,
    person.linkedin,
    assigned?.name,
    assigned?.firstName,
    assigned?.lastName,
    assigned?.email,
    ...labelTexts,
    ...addressTexts,
  ]
    .filter((value) => value != null && String(value).trim() !== "")
    .map(String);

  const text = parts.join(" ").toLocaleLowerCase();
  const phoneDigitsParts = [
    person.phone,
    formattedPhoneDisplay,
    ...(Array.isArray(person.addresses) ? person.addresses.map((addr) => addr.phoneOnAddress) : []),
  ]
    .filter(Boolean)
    .map((value) => String(value).replace(/\D+/g, ""));

  return { text, digits: phoneDigitsParts.join(" ") };
};

export function CompanyLeadsCard({
  leads,
  markFirstAsPrimary = true,
  pageSize = 24,
  searchPlaceholder = "Search leads by name, email, phone, tags, role, assigned, or address",
  searchAriaLabel = "Search company leads",
  emptyMessage = "No leads found for this company.",
  noMatchesMessage = "No leads match your search.",
  addressBookLabels,
  testId = "company-leads-card",
  className,
}: CompanyLeadsCardProps): JSX.Element {
  const [searchTerm, setSearchTerm] = useState("");
  const [visibleCount, setVisibleCount] = useState(pageSize);
  const [expandedKeys, setExpandedKeys] = useState<Set<string>>(() => new Set());

  const resolvedAddressLabels: StorefrontAddressBookCardLabels = useMemo(
    () => ({
      ...DEFAULT_STOREFRONT_ADDRESS_BOOK_LABELS,
      ...addressBookLabels,
    }),
    [addressBookLabels],
  );

  const indexedLeads = useMemo(
    () =>
      leads.map((person, index) => {
        const name = getLeadName(person, index);
        const formattedPhone = person.phone
          ? formatOpsPhoneDisplay(person.phone, person.countryCode ?? person.phoneCountryCode ?? "US")
          : undefined;
        const searchIndex = buildLeadSearchText(person, index, name, formattedPhone?.display, markFirstAsPrimary);
        return {
          person,
          originalIndex: index,
          name,
          leadKey: String(person.leadId ?? person.email ?? `${name}-${index}`),
          formattedPhone,
          addresses: getLeadAddresses(person, name),
          searchIndex,
        };
      }),
    [leads, markFirstAsPrimary],
  );

  const filtered = useMemo(() => {
    const trimmed = searchTerm.trim().toLocaleLowerCase();
    if (!trimmed) return indexedLeads;
    const tokens = trimmed.split(/\s+/).filter(Boolean);
    return indexedLeads.filter(({ searchIndex }) =>
      tokens.every((token) => {
        if (searchIndex.text.includes(token)) return true;
        const digitsOnly = token.replace(/\D+/g, "");
        return digitsOnly.length >= 3 && /^[+\d().\-\s]+$/.test(token) && searchIndex.digits.includes(digitsOnly);
      }),
    );
  }, [indexedLeads, searchTerm]);

  const visible = filtered.slice(0, visibleCount);

  return (
    <section
      className={[miscStyles.resourceList, className].filter(Boolean).join(" ")}
      data-testid={testId}
    >
      <div className={miscStyles.resourceListToolbar} role="search">
        <SearchInput
          value={searchTerm}
          onChange={(value) => {
            setSearchTerm(value);
            setVisibleCount(pageSize);
          }}
          onClear={() => {
            setSearchTerm("");
            setVisibleCount(pageSize);
          }}
          placeholder={searchPlaceholder}
          inputAriaLabel={searchAriaLabel}
          minCharacters={0}
          testId={`${testId}-search`}
          className={miscStyles.resourceListSearch}
        />
        <span className={miscStyles.resourceListCount} aria-live="polite">
          {visible.length.toLocaleString()} of {filtered.length.toLocaleString()}
        </span>
      </div>

      {leads.length === 0 ? (
        <p className={miscStyles.resourceListEmpty}>{emptyMessage}</p>
      ) : filtered.length === 0 ? (
        <p className={miscStyles.resourceListEmpty} role="status">{noMatchesMessage}</p>
      ) : (
        <div
          className={miscStyles.resourceListItems}
          style={{ gridTemplateColumns: "1fr", gap: 10 }}
          role="list"
          aria-label="Company leads"
        >
          {visible.map(({ person, originalIndex, name, leadKey, formattedPhone, addresses }) => {
            const isExpanded = expandedKeys.has(leadKey);
            const initials = `${person.firstName?.[0] ?? name[0] ?? "L"}${person.lastName?.[0] ?? ""}`.toUpperCase();
            const assigned = person.assignedTo && typeof person.assignedTo === "object"
              ? person.assignedTo
              : undefined;
            const assignedName =
              assigned?.name ||
              [assigned?.firstName, assigned?.lastName].filter(Boolean).join(" ") ||
              assigned?.email;
            const hasExtraDetails = Boolean(
              person.source || person.seniority || person.department || person.linkedin || addresses.length > 0,
            );

            const toggleExpanded = () =>
              setExpandedKeys((prev) => {
                const next = new Set(prev);
                if (next.has(leadKey)) next.delete(leadKey);
                else next.add(leadKey);
                return next;
              });

            return (
              <article
                key={leadKey}
                role="listitem"
                data-testid={`${testId}-item-${originalIndex + 1}`}
                style={{
                  border: "1px solid #dce9df",
                  borderRadius: 12,
                  padding: "12px 16px",
                  background: isExpanded ? "#fbfdfb" : "#fff",
                  display: "flex",
                  flexDirection: "column",
                  gap: 10,
                  minWidth: 0,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0, flex: "1 1 260px" }}>
                    <Avatar
                      src={person.avatarUrl || undefined}
                      alt={name}
                      sx={{ width: 40, height: 40, bgcolor: "#e7f5ef", color: "#087d70", fontWeight: 700, fontSize: 14, flexShrink: 0 }}
                    >
                      {initials}
                    </Avatar>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                        <strong style={{ fontSize: 14.5, fontWeight: 700, color: "#173e2c" }}>{name}</strong>
                        {markFirstAsPrimary && originalIndex === 0 && (
                          <GridChip label="Primary" color="#0f766e" variant="soft" size="small" />
                        )}
                        {person.stage && <GridChip label={person.stage} tone="teal" variant="soft" size="small" />}
                        {person.title && (
                          <span style={{ fontSize: 12.5, color: "#5f746b" }}>· {person.title}</span>
                        )}
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", marginTop: 3, fontSize: 12.5 }}>
                        {person.email && (
                          <a
                            href={`mailto:${person.email}`}
                            style={{ display: "inline-flex", alignItems: "center", gap: 4, fontWeight: 600, color: "#087d70", textDecoration: "none" }}
                          >
                            <EmailOutlinedIcon sx={{ fontSize: 14 }} />
                            {person.email}
                          </a>
                        )}
                        {person.phone && (
                          <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontWeight: 600, color: "#334155" }}>
                            <PhoneOutlinedIcon sx={{ fontSize: 14, color: "#087d70" }} />
                            {formattedPhone?.flag ? <span>{formattedPhone.flag}</span> : null}
                            <span>{formattedPhone?.display ?? person.phone}</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
                    {assignedName && (
                      <div
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 6,
                          padding: "3px 10px 3px 4px",
                          borderRadius: 999,
                          border: "1px solid #dce9df",
                          background: "#f7fbf8",
                        }}
                      >
                        <Avatar src={assigned?.avatarUrl || undefined} sx={{ width: 22, height: 22, fontSize: 10, bgcolor: "#e7f5ef", color: "#087d70" }}>
                          {assignedName[0] ?? "A"}
                        </Avatar>
                        <span style={{ fontSize: 12, fontWeight: 650, color: "#173e2c" }}>{assignedName}</span>
                      </div>
                    )}

                    {hasExtraDetails && (
                      <button
                        type="button"
                        onClick={toggleExpanded}
                        aria-expanded={isExpanded}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 4,
                          padding: "5px 10px",
                          borderRadius: 8,
                          border: "1px solid #cce3d6",
                          background: isExpanded ? "#eaf5ef" : "#fff",
                          color: "#087d70",
                          fontSize: 12,
                          fontWeight: 700,
                          cursor: "pointer",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {isExpanded ? "Hide details" : "Show details"}
                        {isExpanded ? <ExpandLessIcon sx={{ fontSize: 16 }} /> : <ExpandMoreIcon sx={{ fontSize: 16 }} />}
                      </button>
                    )}
                  </div>
                </div>

                {Array.isArray(person.labels) && person.labels.length > 0 && (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                    {person.labels.map((item, lIdx) => {
                      const labelText = typeof item === "string" ? item : item.label;
                      const labelColor =
                        typeof item === "string"
                          ? DEFAULT_LABEL_PALETTE[lIdx % DEFAULT_LABEL_PALETTE.length]
                          : item.color || "#087d70";
                      return (
                        <span
                          key={`${labelText}-${lIdx}`}
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 5,
                            padding: "2px 8px",
                            borderRadius: 999,
                            fontSize: 11.5,
                            fontWeight: 650,
                            background: `${labelColor}18`,
                            color: labelColor,
                            border: `1px solid ${labelColor}55`,
                          }}
                        >
                          <span style={{ width: 6, height: 6, borderRadius: "50%", background: labelColor }} />
                          {labelText}
                        </span>
                      );
                    })}
                  </div>
                )}

                {isExpanded && hasExtraDetails && (
                  <div style={{ borderTop: "1px solid #e4ece6", paddingTop: 12, display: "flex", flexDirection: "column", gap: 12 }}>
                    {(person.source || person.seniority || person.department || person.linkedin) && (
                      <dl className={viewStyles.fields} style={{ margin: 0 }}>
                        {person.source && (
                          <div className={viewStyles.field}>
                            <dt>Lead source</dt>
                            <dd>{person.source}</dd>
                          </div>
                        )}
                        {person.seniority && (
                          <div className={viewStyles.field}>
                            <dt>Seniority</dt>
                            <dd>{person.seniority}</dd>
                          </div>
                        )}
                        {person.department && (
                          <div className={viewStyles.field}>
                            <dt>Department</dt>
                            <dd>{person.department}</dd>
                          </div>
                        )}
                        {person.linkedin && (
                          <div className={viewStyles.field}>
                            <dt>LinkedIn</dt>
                            <dd>
                              <a
                                href={person.linkedin}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{ display: "inline-flex", alignItems: "center", gap: 5, fontWeight: 600, color: "#0a66c2", textDecoration: "none" }}
                              >
                                <LinkedInIcon sx={{ fontSize: 15 }} />
                                View profile
                              </a>
                            </dd>
                          </div>
                        )}
                      </dl>
                    )}

                    {addresses.length > 0 && (
                      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                          <PlaceOutlinedIcon sx={{ color: "#087d70", fontSize: 17 }} />
                          <span style={{ fontSize: 12.5, fontWeight: 700, color: "#173e2c" }}>
                            Lead addresses ({addresses.length})
                          </span>
                        </div>
                        <StorefrontAddressBookCard
                          addresses={addresses}
                          labels={resolvedAddressLabels}
                          showActions={false}
                          testId={`${testId}-item-${originalIndex + 1}-addresses`}
                        />
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {visible.length < filtered.length && (
        <button
          type="button"
          className={miscStyles.resourceListShowMore}
          onClick={() => setVisibleCount((current) => Math.min(current + pageSize, filtered.length))}
          data-testid={`${testId}-show-more`}
        >
          Show more
        </button>
      )}
    </section>
  );
}

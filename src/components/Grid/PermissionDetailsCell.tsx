import { useState } from "react";
import VerifiedUserOutlinedIcon from "@mui/icons-material/VerifiedUserOutlined";
import { GridChip } from "./GridChip";
import { OpsModal, OpsModalContent } from "../Dialog/OpsModal";
import { OpsText } from "../Primitives/typography";

export interface PermissionDetailsCellProps {
  /** Human-readable permission name. */
  name: string;
  /** Machine-readable permission code (e.g. `ViewUser`). */
  code?: string;
  /** Permission category label (e.g. `User Management`). */
  category?: string;
  /** Full permission description. */
  description?: string;
  /** Optional explicit color for the category chip. */
  categoryColor?: string;
  /** Maximum characters shown before truncating with a "See more" modal button. */
  descriptionPreviewLimit?: number;
  testId?: string;
}

const CATEGORY_COLOR_PALETTE = [
  "#0f766e",
  "#2563eb",
  "#7c3aed",
  "#d97706",
  "#db2777",
  "#0891b2",
  "#15803d",
  "#b45309",
];

export const getPermissionCategoryColor = (category: string): string => {
  let hash = 0;
  for (let i = 0; i < category.length; i++) {
    hash = (hash * 31 + category.charCodeAt(i)) >>> 0;
  }
  return CATEGORY_COLOR_PALETTE[hash % CATEGORY_COLOR_PALETTE.length];
};

/** Self-contained permission details cell with local "See more" modal state so opening it never re-renders the parent grid. */
export function PermissionDetailsCell({
  name,
  code,
  category,
  description = "",
  categoryColor,
  descriptionPreviewLimit = 140,
  testId = "permission-details-cell",
}: Readonly<PermissionDetailsCellProps>): JSX.Element {
  const [modalOpen, setModalOpen] = useState(false);
  const isTruncated = description.length > descriptionPreviewLimit;
  const previewText = isTruncated
    ? `${description.slice(0, descriptionPreviewLimit).trimEnd()}…`
    : description;
  const resolvedCategoryColor = categoryColor ?? (category ? getPermissionCategoryColor(category) : "#0f766e");

  return (
    <>
      <div
        data-testid={testId}
        style={{
          display: "grid",
          gap: 8,
          minHeight: 88,
          alignContent: "center",
          padding: "12px 4px",
          width: "100%",
          minWidth: 0,
        }}
      >
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
          <VerifiedUserOutlinedIcon sx={{ fontSize: 17, color: "#0f766e", flexShrink: 0 }} aria-hidden="true" />
          <OpsText kind="inherit" component="span" sx={{ color: "#173e2c", fontSize: "0.95rem", fontWeight: 700, lineHeight: 1.3 }}>
            {name}
          </OpsText>
          {code && (
            <code
              style={{
                padding: "2px 7px",
                borderRadius: 6,
                background: "#f1f5f4",
                border: "1px solid #d5e2dd",
                color: "#334e44",
                fontSize: 11.5,
                fontWeight: 600,
              }}
            >
              {code}
            </code>
          )}
          {category && (
            <GridChip
              label={category}
              color={resolvedCategoryColor}
              variant="soft"
              size="small"
            />
          )}
        </div>
        {description && (
          <div style={{ color: "#4f645b", fontSize: 13, lineHeight: 1.5, paddingLeft: 25 }}>
            <span>{previewText}</span>
            {isTruncated && (
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  setModalOpen(true);
                }}
                style={{
                  marginLeft: 6,
                  padding: 0,
                  border: 0,
                  background: "transparent",
                  color: "#0f766e",
                  fontSize: 12.5,
                  fontWeight: 700,
                  cursor: "pointer",
                  textDecoration: "underline",
                }}
                data-testid={`${testId}-see-more`}
              >
                See more
              </button>
            )}
          </div>
        )}
      </div>

      {modalOpen && (
        <OpsModal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          title={name}
          subtitle={code || undefined}
          closeButtonLabel="Close"
          maxWidth="sm"
          fullWidth
          dataTestId={`${testId}-description-modal`}
        >
          <OpsModalContent>
            <div style={{ display: "grid", gap: 14 }}>
              {category && (
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <OpsText kind="overline" component="span" sx={{ color: "#5f746b", fontWeight: 700 }}>
                    Category:
                  </OpsText>
                  <GridChip
                    label={category}
                    color={resolvedCategoryColor}
                    variant="soft"
                    size="small"
                  />
                </div>
              )}
              <div
                style={{
                  padding: 16,
                  borderRadius: 12,
                  border: "1px solid #d5e2dd",
                  background: "#f8fbf9",
                  color: "#243b31",
                  fontSize: 14,
                  lineHeight: 1.65,
                  whiteSpace: "pre-wrap",
                }}
              >
                {description}
              </div>
            </div>
          </OpsModalContent>
        </OpsModal>
      )}
    </>
  );
}

export default PermissionDetailsCell;

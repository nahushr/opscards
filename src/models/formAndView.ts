import type { ReactNode } from "react";
import type { OpsViewCardConfig } from "../components/Content/OpsViewSchemaRenderer";
import type { AuditTrailCardLabels } from "../components/Grid/AuditTrailCard";
import type { GridAuditActor } from "../components/Grid/GridAuditCell";
import type { SuperDataGridActionButtonsConfig, SuperDataGridToolbarConfig } from "../components/Tables/types";
import type { OpsBaseComponentProps, OpsChipSpec, OpsImageClickPayload, OpsViewFieldsProps } from "./common";
import type { OpsDataGridQuery, OpsDataGridResult } from "./dataGrid";

export type OpsAddEditFormMode = "add" | "edit";

/** Standard props contract shared by schema-driven Add/Edit components (AddEditProduct, AddEditPackage, etc.). */
export interface OpsAddEditFormProps<
  TValues = Record<string, any>,
  TCard = unknown,
> extends OpsBaseComponentProps {
  cards: readonly TCard[];
  mode?: OpsAddEditFormMode;
  initialValues?: Partial<TValues>;
  onSubmit?: (values: TValues) => void | Promise<void>;
  onCancel?: () => void;
  onFieldChange?: (name: string, value: unknown) => void;
  disabled?: boolean;
  submitLabel?: string;
  cancelLabel?: string;
  successMessage?: string;
  errorMessage?: string;
  testData?: Partial<TValues>;
  dataPreview?: unknown;
}

/** Shared context passed to custom DataGrid renderers inside Add/Edit form schemas. */
export interface OpsFormDataGridFieldContext<
  TColumn = unknown,
  TQuery = OpsDataGridQuery,
  TResult = OpsDataGridResult,
> {
  name: string;
  value: unknown;
  data?: unknown;
  fetchData?: (params: TQuery) => Promise<TResult>;
  columns?: readonly TColumn[];
  disableFilter?: boolean;
  disableDensity?: boolean;
  disableExport?: boolean;
  disableColumns?: boolean;
  disableViews?: boolean;
  toolbar?: SuperDataGridToolbarConfig;
  actionButtons?: SuperDataGridActionButtonsConfig;
  disabled: boolean;
  error?: string;
  onChange: (value: unknown) => void;
  setValue: (name: string, value: unknown) => void;
}

/** Common audit metadata shared across entity View Details payloads. */
export interface OpsAuditMetadata {
  createdBy?: GridAuditActor | string | null;
  createdAt?: string | number | Date | null;
  modifiedBy?: GridAuditActor | string | null;
  modifiedAt?: string | number | Date | null;
}

/** Base props shared by schema-driven View Details components across modules. */
export interface OpsViewDetailsBaseProps<TData = Record<string, unknown>> extends OpsViewFieldsProps {
  cards?: readonly OpsViewCardConfig[];
  data: TData;
  icons?: Partial<Record<string, ReactNode | string>>;
  auditLabels?: AuditTrailCardLabels;
  expandedIds?: readonly (string | number)[];
  onExpandedIdsChange?: (ids: readonly (string | number)[]) => void;
  onImageClick?: (image: OpsImageClickPayload) => void;
  onChipClick?: (chip: OpsChipSpec, fieldName: string) => void;
}

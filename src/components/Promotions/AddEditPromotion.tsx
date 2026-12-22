import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import type { GridRowId, GridRowSelectionModel, GridValidRowModel } from "@mui/x-data-grid";
import type { UseFormSetError, UseFormReturn } from "react-hook-form";
import { FieldType, TextFieldInput, type DateTimeValue } from "@simplishelf/polyform";
import LocalOfferOutlinedIcon from "@mui/icons-material/LocalOfferOutlined";
import CalendarTodayOutlinedIcon from "@mui/icons-material/CalendarTodayOutlined";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";
import NotesOutlinedIcon from "@mui/icons-material/NotesOutlined";
import type { PromotionAudienceScope, ViewPromotionData } from "./ViewPromotionDetails";
import { OpsEntityEditor, validateRequiredFields, type OpsEntityEditorCard } from "../Content/OpsEntityEditor";
import { UsersGrid } from "../User/UsersGrid";
import { UserGroupGrid } from "../User/UserGroupGrid";
import { OpsText } from "../Primitives/typography";
import { CurrencyNumberInput } from "../Primitives";
import { GridChip } from "../Grid/GridChip";
import type { SuperDataGridCellProps } from "../Tables/types";
import { getPromotionGridHeight, PROMOTION_GRID_TOOLBAR_FEATURES } from "./utils/promotionGridToolbar";

export interface PromoRuleDetails {
  minPurchase: number;
  maxDiscountCap: number;
  perCustomerLimit: number;
}

export interface AddEditPromotionScope extends Omit<PromotionAudienceScope, "channels" | "customerGroups" | "targetUserGroups" | "targetUsers" | "applicableCategories" | "excludedCategories"> {
  channels: string[];
  customerGroups: string[];
  targetUserGroups: string[];
  targetUsers: string[];
  applicableCategories: string[];
  excludedCategories: string[];
}

export interface AddEditPromotionValues extends Omit<ViewPromotionData, "scope" | "startDate" | "expiryDate" | "isPercent" | "isActive" | "status"> {
  promoCode: string;
  name: string;
  description: string;
  discountValue: number;
  isPercent: boolean;
  currency: string;
  refundGeneratedVoucher: boolean;
  startDate: DateTimeValue;
  expiryDate: DateTimeValue;
  status: string;
  isActive: boolean;
  scope: AddEditPromotionScope;
  /** Selected user IDs from the Users grid. */
  targetUserIds: Array<string | number>;
  /** Selected user group IDs from the User Groups grid. */
  targetUserGroupIds: Array<string | number>;
  /** Per-user promo rules map keyed by userId. */
  userPromoRules: Record<string, PromoRuleDetails>;
  /** Per-user-group promo rules map keyed by userGroupId. */
  userGroupPromoRules: Record<string, PromoRuleDetails>;
  notes: string;
}

type PromotionDateTimeInput = DateTimeValue | string | Date | null;

export type AddEditPromotionInitialValues = Omit<Partial<AddEditPromotionValues>, "startDate" | "expiryDate"> & {
  startDate?: PromotionDateTimeInput;
  expiryDate?: PromotionDateTimeInput;
};

export interface PromotionTargetOption {
  value: string;
  label: string;
}

export interface AddEditPromotionProps {
  mode?: "add" | "edit";
  initialValues?: AddEditPromotionInitialValues;
  /** Optional rows for the selectable Users grid in the Target audience card. */
  userRows?: readonly GridValidRowModel[];
  /** Optional rows for the selectable User Groups grid in the Target audience card. */
  userGroupRows?: readonly GridValidRowModel[];
  userOptions?: readonly PromotionTargetOption[];
  userGroupOptions?: readonly PromotionTargetOption[];
  onSubmit?: (values: AddEditPromotionValues) => void | Promise<void>;
  onCancel?: () => void;
  disabled?: boolean;
  submitLabel?: string;
  cancelLabel?: string;
  testData?: AddEditPromotionInitialValues;
  testId?: string;
  className?: string;
  style?: CSSProperties;
}

const DEFAULT_PROMO_RULE: PromoRuleDetails = {
  minPurchase: 0,
  maxDiscountCap: 0,
  perCustomerLimit: 1,
};

const getDefaultTimeZone = (): string => Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";

const emptyDateTime = (timezone = getDefaultTimeZone()): DateTimeValue => ({ dateTime: null, timezone });

const toLocalMidnight = (value: string): Date | null => {
  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!dateOnly) {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }
  const parsed = new Date(Number(dateOnly[1]), Number(dateOnly[2]) - 1, Number(dateOnly[3]));
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

const normalizeDateTime = (value: PromotionDateTimeInput | undefined, timezone: string): DateTimeValue => {
  if (value && typeof value === "object" && !(value instanceof Date) && "dateTime" in value) {
    return { dateTime: value.dateTime, timezone: value.timezone || timezone };
  }
  if (value instanceof Date) return { dateTime: value, timezone };
  if (typeof value === "string" && value.trim()) return { dateTime: toLocalMidnight(value), timezone };
  return emptyDateTime(timezone);
};

const defaults = (): AddEditPromotionValues => ({
  promoCode: "",
  name: "",
  description: "",
  discountValue: 10,
  isPercent: true,
  currency: "USD",
  refundGeneratedVoucher: false,
  startDate: emptyDateTime(),
  expiryDate: emptyDateTime(),
  status: "Draft",
  isActive: false,
  scope: {
    channels: ["Online Storefront"],
    customerGroups: ["All customers"],
    targetUserGroups: [],
    targetUsers: [],
    applicableCategories: [],
    excludedCategories: [],
    minimumPurchaseAmount: 0,
    maximumDiscountCap: 0,
    perCustomerLimit: 1,
  },
  targetUserIds: [],
  targetUserGroupIds: [],
  userPromoRules: {},
  userGroupPromoRules: {},
  notes: "",
});

const normalize = (values?: AddEditPromotionInitialValues): AddEditPromotionValues => {
  const base = defaults();
  const startDate = normalizeDateTime(values?.startDate, base.startDate.timezone);
  return {
    ...base,
    ...values,
    startDate,
    expiryDate: normalizeDateTime(values?.expiryDate, startDate.timezone),
    scope: { ...base.scope, ...values?.scope },
    targetUserIds: values?.targetUserIds ?? [],
    targetUserGroupIds: values?.targetUserGroupIds ?? [],
    userPromoRules: values?.userPromoRules ?? {},
    userGroupPromoRules: values?.userGroupPromoRules ?? {},
  };
};

const validate = (values: AddEditPromotionValues, setError: UseFormSetError<AddEditPromotionValues>): boolean => {
  let valid = validateRequiredFields(values, [
    { name: "name", label: "Promotion name" },
    { name: "promoCode", label: "Promotion code" },
    { name: "status", label: "Status" },
  ], setError);
  if (!values.startDate.dateTime || Number.isNaN(values.startDate.dateTime.getTime())) {
    setError("startDate", { type: "required", message: "Start date, time, and timezone are required." });
    valid = false;
  }
  if (values.discountValue <= 0) { setError("discountValue", { type: "validate", message: "Discount must be greater than zero." }); valid = false; }
  const startDateTime = values.startDate.dateTime?.getTime();
  const expiryDateTime = values.expiryDate.dateTime?.getTime();
  if (startDateTime !== undefined && expiryDateTime !== undefined && expiryDateTime < startDateTime) {
    setError("expiryDate", { type: "validate", message: "Expiry must be on or after the start date and time." });
    valid = false;
  }
  return valid;
};

interface PromoRulesInputCellProps {
  rowKey: string;
  currency: string;
  initialRule: PromoRuleDetails;
  onChange: (rowKey: string, next: PromoRuleDetails) => void;
  disabled?: boolean;
  testIdPrefix: string;
}

function PromoRulesInputCell({
  rowKey,
  currency,
  initialRule,
  onChange,
  disabled,
  testIdPrefix,
}: Readonly<PromoRulesInputCellProps>): JSX.Element {
  const [rule, setRule] = useState<PromoRuleDetails>(initialRule);

  useEffect(() => {
    setRule(initialRule);
  }, [initialRule]);

  const updateField = (field: keyof PromoRuleDetails, raw: string) => {
    const parsed = Math.max(0, Number(raw) || 0);
    setRule((prev) => {
      const next = { ...prev, [field]: parsed };
      onChange(rowKey, next);
      return next;
    });
  };

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "minmax(125px, 1fr) minmax(125px, 1fr) minmax(96px, 0.8fr)",
        gap: 8,
        padding: "8px 4px",
        alignItems: "center",
        width: "100%",
        minWidth: 0,
      }}
      onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => e.stopPropagation()}
    >
      <CurrencyNumberInput
        compact
        currency={currency}
        label="Min purchase"
        size="small"
        variant="outlined"
        value={rule.minPurchase}
        disabled={disabled}
        onChange={(e) => updateField("minPurchase", e.target.value)}
        inputProps={{ min: 0, step: 0.01, "data-testid": `${testIdPrefix}-${rowKey}-min-purchase` }}
      />
      <CurrencyNumberInput
        compact
        currency={currency}
        label="Max cap"
        size="small"
        variant="outlined"
        value={rule.maxDiscountCap}
        disabled={disabled}
        onChange={(e) => updateField("maxDiscountCap", e.target.value)}
        inputProps={{ min: 0, step: 0.01, "data-testid": `${testIdPrefix}-${rowKey}-max-cap` }}
      />
      <TextFieldInput
        type="number"
        label="Per customer"
        size="small"
        variant="outlined"
        value={rule.perCustomerLimit}
        disabled={disabled}
        onChange={(e) => updateField("perCustomerLimit", e.target.value)}
        inputProps={{ min: 0, step: 1, "data-testid": `${testIdPrefix}-${rowKey}-per-customer` }}
      />
    </div>
  );
}

const masterCardStyle: CSSProperties = {
  borderRadius: 16,
  border: "1px solid #d5e2dd",
  background: "#fff",
  padding: 24,
  display: "grid",
  gap: 24,
  width: "100%",
  minWidth: 0,
};

const subSectionStyle: CSSProperties = {
  display: "grid",
  gap: 12,
  width: "100%",
  minWidth: 0,
};

export function AddEditPromotion({
  mode = "add",
  initialValues,
  userRows = [],
  userGroupRows = [],
  onSubmit,
  disabled,
  submitLabel = mode === "edit" ? "Save promotion" : "Create promotion",
  testData,
  testId = "add-edit-promotion",
  className,
  style,
}: Readonly<AddEditPromotionProps>): JSX.Element {
  const normalized = useMemo(() => normalize(initialValues), [initialValues]);
  const normalizedTestData = useMemo(() => (testData ? normalize(testData) : undefined), [testData]);

  const [selectedUserIds, setSelectedUserIds] = useState<GridRowId[]>(
    () => (normalized.targetUserIds ?? []) as GridRowId[],
  );
  const [selectedGroupIds, setSelectedGroupIds] = useState<GridRowId[]>(
    () => (normalized.targetUserGroupIds ?? []) as GridRowId[],
  );
  const [rulesVersion, setRulesVersion] = useState(0);

  // Store rule maps in refs so typing inside a row input never re-renders the entire grid.
  const userRulesRef = useRef<Record<string, PromoRuleDetails>>({ ...normalized.userPromoRules });
  const groupRulesRef = useRef<Record<string, PromoRuleDetails>>({ ...normalized.userGroupPromoRules });

  const handleFillTestData = useCallback(() => {
    const pickRandomIds = (rows: readonly GridValidRowModel[], idField: string, minCount: number, maxCount: number): GridRowId[] => {
      if (!rows.length) return [];
      const pool: GridRowId[] = rows.flatMap((row) => {
        const id = row[idField] ?? row.id;
        return id === undefined || id === null ? [] : [id as GridRowId];
      });
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      const count = Math.min(pool.length, minCount + Math.floor(Math.random() * (maxCount - minCount + 1)));
      return pool.slice(0, count);
    };

    const randomRule = (): PromoRuleDetails => ({
      minPurchase: (1 + Math.floor(Math.random() * 10)) * 25,
      maxDiscountCap: (1 + Math.floor(Math.random() * 8)) * 20,
      perCustomerLimit: 1 + Math.floor(Math.random() * 5),
    });

    const nextGroupIds = pickRandomIds(userGroupRows, "userGroupId", 50, 60);
    const nextUserIds = pickRandomIds(userRows, "userId", 50, 60);

    const nextGroupRules: Record<string, PromoRuleDetails> = { ...groupRulesRef.current };
    for (const gid of nextGroupIds) {
      nextGroupRules[String(gid)] = randomRule();
    }
    const nextUserRules: Record<string, PromoRuleDetails> = { ...userRulesRef.current };
    for (const uid of nextUserIds) {
      nextUserRules[String(uid)] = randomRule();
    }

    groupRulesRef.current = nextGroupRules;
    userRulesRef.current = nextUserRules;
    setSelectedGroupIds(nextGroupIds);
    setSelectedUserIds(nextUserIds);
    setRulesVersion((v) => v + 1);
  }, [userGroupRows, userRows]);

  const handleUserRuleChange = useCallback((rowKey: string, next: PromoRuleDetails) => {
    userRulesRef.current[rowKey] = next;
  }, []);

  const handleGroupRuleChange = useCallback((rowKey: string, next: PromoRuleDetails) => {
    groupRulesRef.current[rowKey] = next;
  }, []);

  const userPromoRulesCell = useMemo(
    () => ({ row }: SuperDataGridCellProps<GridValidRowModel>) => {
      const key = String(row.userId ?? row.id ?? "");
      return (
        <PromoRulesInputCell
          key={`${key}-${rulesVersion}`}
          rowKey={key}
          currency={normalized.currency || "USD"}
          initialRule={userRulesRef.current[key] ?? DEFAULT_PROMO_RULE}
          onChange={handleUserRuleChange}
          disabled={disabled}
          testIdPrefix={`${testId}-user-rule`}
        />
      );
    },
    [disabled, handleUserRuleChange, normalized.currency, rulesVersion, testId],
  );

  const groupPromoRulesCell = useMemo(
    () => ({ row }: SuperDataGridCellProps<GridValidRowModel>) => {
      const key = String(row.userGroupId ?? row.id ?? "");
      return (
        <PromoRulesInputCell
          key={`${key}-${rulesVersion}`}
          rowKey={key}
          currency={normalized.currency || "USD"}
          initialRule={groupRulesRef.current[key] ?? DEFAULT_PROMO_RULE}
          onChange={handleGroupRuleChange}
          disabled={disabled}
          testIdPrefix={`${testId}-group-rule`}
        />
      );
    },
    [disabled, handleGroupRuleChange, normalized.currency, rulesVersion, testId],
  );

  const userSelectionModel = useMemo<GridRowSelectionModel>(
    () => ({ type: "include", ids: new Set(selectedUserIds) }),
    [selectedUserIds],
  );
  const groupSelectionModel = useMemo<GridRowSelectionModel>(
    () => ({ type: "include", ids: new Set(selectedGroupIds) }),
    [selectedGroupIds],
  );

  const handleGroupSelectionChange = useCallback(
    (model: GridRowSelectionModel) => {
      if (model.type === "include") {
        setSelectedGroupIds(Array.from(model.ids));
      } else {
        setSelectedGroupIds(
          userGroupRows
            .map((r) => (r.userGroupId ?? r.id) as GridRowId)
            .filter((id) => !model.ids.has(id)),
        );
      }
    },
    [userGroupRows],
  );

  const handleUserSelectionChange = useCallback(
    (model: GridRowSelectionModel) => {
      if (model.type === "include") {
        setSelectedUserIds(Array.from(model.ids));
      } else {
        setSelectedUserIds(
          userRows
            .map((r) => (r.userId ?? r.id) as GridRowId)
            .filter((id) => !model.ids.has(id)),
        );
      }
    },
    [userRows],
  );

  const handleWrappedSubmit = useCallback(
    async (values: AddEditPromotionValues) => {
      const userPromoRules: Record<string, PromoRuleDetails> = {};
      for (const uid of selectedUserIds) {
        const key = String(uid);
        userPromoRules[key] = userRulesRef.current[key] ?? { ...DEFAULT_PROMO_RULE };
      }

      const userGroupPromoRules: Record<string, PromoRuleDetails> = {};
      for (const gid of selectedGroupIds) {
        const key = String(gid);
        userGroupPromoRules[key] = groupRulesRef.current[key] ?? { ...DEFAULT_PROMO_RULE };
      }

      await onSubmit?.({
        ...values,
        targetUserIds: [...selectedUserIds],
        targetUserGroupIds: [...selectedGroupIds],
        userPromoRules,
        userGroupPromoRules,
      });
    },
    [onSubmit, selectedGroupIds, selectedUserIds],
  );

  const cards = useCallback(
    (_form: UseFormReturn<AddEditPromotionValues, any, AddEditPromotionValues>): OpsEntityEditorCard<AddEditPromotionValues>[] => [
      { id: "promotion-offer", title: "Offer & discount", subtitle: "Define the campaign, code, discount, and currency.", icon: <LocalOfferOutlinedIcon />, sections: [{ title: "Promotion terms", fields: [
        { name: "name", label: "Promotion name", required: true, placeholder: "e.g. Winter launch offer" },
        { name: "promoCode", label: "Promotion code", required: true, placeholder: "e.g. WINTER15" },
        { name: "description", label: "Description", type: FieldType.Textarea, rows: 3, gridSize: { xs: 12, sm: 12 } },
        { name: "isPercent", label: "Discount type", type: FieldType.Switch, switchLabel: "Discount is a percentage" },
        { name: "discountValue", label: "Discount value", type: FieldType.Number, required: true, currencyFieldName: "currency" },
        { name: "currency", label: "Currency", type: FieldType.Select, options: ["USD", "CAD", "EUR", "GBP", "INR"].map((value) => ({ value, label: value })) },
      ] }] },
      { id: "promotion-schedule", title: "Schedule & status", subtitle: "Set campaign availability and lifecycle state.", icon: <CalendarTodayOutlinedIcon />, sections: [{ title: "Campaign lifecycle", fields: [
        { name: "startDate", label: "Start date & time", type: FieldType.DateTime, dateTimeLabel: "Start date & time", timezoneLabel: "Start timezone", dateTimeLayout: "horizontal", required: true, gridSize: { xs: 12, sm: 12 } },
        { name: "expiryDate", label: "Expiry date & time", type: FieldType.DateTime, dateTimeLabel: "Expiry date & time", timezoneLabel: "Expiry timezone", dateTimeLayout: "horizontal", gridSize: { xs: 12, sm: 12 } },
        { name: "status", label: "Status", type: FieldType.Select, required: true, options: ["Draft", "Scheduled", "Active", "Paused", "Expired", "Deactivated"].map((value) => ({ value, label: value })) },
        { name: "isActive", label: "Activation", type: FieldType.Switch, switchLabel: "Promotion is active" },
      ] }] },
      {
        id: "promotion-audience",
        title: "Target audience & eligibility",
        subtitle: "Select user groups and specific users with per-row promo rules.",
        icon: <GroupsOutlinedIcon />,
        sections: [],
        render: () => (
          <section style={masterCardStyle}>
            <header style={{ display: "flex", alignItems: "center", gap: 14, paddingBottom: 16, borderBottom: "1px solid #e5ece9" }}>
              <span
                style={{
                  display: "grid",
                  placeItems: "center",
                  width: 44,
                  height: 44,
                  borderRadius: 12,
                  background: "#e7f5ef",
                  color: "#0f766e",
                  flexShrink: 0,
                }}
              >
                <GroupsOutlinedIcon />
              </span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <OpsText kind="heading" component="h3" sx={{ margin: 0, fontSize: "1.05rem", fontWeight: 700, color: "#173e2c" }}>
                  Target audience & eligibility
                </OpsText>
                <OpsText kind="body" component="p" sx={{ margin: "2px 0 0", fontSize: 13, color: "#5f746b" }}>
                  Select user groups and users below and configure per-row minimum purchase, max discount cap, and per-customer limits.
                </OpsText>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                <GridChip label={`${selectedGroupIds.length} groups selected`} color="#0f766e" variant="soft" size="small" />
                <GridChip label={`${selectedUserIds.length} users selected`} color="#2563eb" variant="soft" size="small" />
              </div>
            </header>

            <div style={subSectionStyle}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <GroupsOutlinedIcon sx={{ fontSize: 19, color: "#0f766e" }} />
                <OpsText kind="heading" component="h4" sx={{ margin: 0, fontSize: "0.95rem", fontWeight: 700, color: "#173e2c" }}>
                  User Groups
                </OpsText>
              </div>
              <div style={{ width: "100%", minWidth: 0 }}>
                <UserGroupGrid
                  rows={[...userGroupRows]}
                  userCatalog={userRows}
                  columnsConfig={{
                    visibleColumns: ["groupDetails", "members", "createdBy"],
                    additionalColumns: [
                      { field: "promoRules", headerName: "Promo Rules (Min / Cap / Limit)", flex: 1.8, minWidth: 420, sortable: false, filterable: false },
                    ],
                  }}
                  cellComponents={{ promoRules: groupPromoRulesCell }}
                  showActionsColumn={false}
                  checkboxSelection
                  rowSelectionModel={groupSelectionModel}
                  onRowSelectionModelChange={handleGroupSelectionChange}
                  toolbarFeatures={PROMOTION_GRID_TOOLBAR_FEATURES}
                  disableViews={false}
                  defaultViewsOpen={false}
                  hideIncludeDeleted
                  embedded
                  embeddedFrame={false}
                  workspacePadding="none"
                  columnHeaderHeight={72}
                  pageSizeOptions={[5, 10, 20, 50]}
                  gridPreferenceDefaultPageSize={10}
                  minHeight={0}
                  height={getPromotionGridHeight(userGroupRows.length, 112)}
                  gridKey={`${testId}-target-user-groups`}
                  dataTestId={`${testId}-target-user-groups`}
                />
              </div>
            </div>

            <div style={{
              ...subSectionStyle,
              borderTop: "1px solid #e5ece9",
              marginTop: 16,
              paddingTop: 16,
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <PeopleAltOutlinedIcon sx={{ fontSize: 19, color: "#2563eb" }} />
                <OpsText kind="heading" component="h4" sx={{ margin: 0, fontSize: "0.95rem", fontWeight: 700, color: "#173e2c" }}>
                  Users
                </OpsText>
              </div>
              <div style={{ width: "100%", minWidth: 0 }}>
                <UsersGrid
                  rows={[...userRows]}
                  userGroupCatalog={userGroupRows}
                  columnsConfig={{
                    visibleColumns: ["userDetails", "statusAndLastLogin", "resources", "createdBy"],
                    additionalColumns: [
                      { field: "promoRules", headerName: "Promo Rules (Min / Cap / Limit)", flex: 1.8, minWidth: 420, sortable: false, filterable: false },
                    ],
                  }}
                  cellComponents={{ promoRules: userPromoRulesCell }}
                  showActionsColumn={false}
                  checkboxSelection
                  rowSelectionModel={userSelectionModel}
                  onRowSelectionModelChange={handleUserSelectionChange}
                  toolbarFeatures={PROMOTION_GRID_TOOLBAR_FEATURES}
                  disableViews={false}
                  defaultViewsOpen={false}
                  hideIncludeDeleted
                  embedded
                  embeddedFrame={false}
                  workspacePadding="none"
                  columnHeaderHeight={72}
                  pageSizeOptions={[5, 10, 20, 50]}
                  gridPreferenceDefaultPageSize={10}
                  minHeight={0}
                  height={getPromotionGridHeight(userRows.length, 128)}
                  gridKey={`${testId}-target-users`}
                  dataTestId={`${testId}-target-users`}
                />
              </div>
            </div>
          </section>
        ),
      },
      { id: "promotion-notes", title: "Campaign notes", subtitle: "Internal campaign guidance for your team.", icon: <NotesOutlinedIcon />, sections: [{ fields: [{ name: "notes", label: "Internal notes", type: FieldType.Textarea, rows: 4, gridSize: { xs: 12, sm: 12 } }] }] },
    ],
    [
      groupPromoRulesCell,
      groupSelectionModel,
      handleGroupSelectionChange,
      handleUserSelectionChange,
      selectedGroupIds.length,
      selectedUserIds.length,
      testId,
      userGroupRows,
      userPromoRulesCell,
      userRows,
      userSelectionModel,
    ],
  );

  return (
    <div className={className} style={{ width: "100%", minWidth: 0, ...style }}>
      <OpsEntityEditor
        mode={mode}
        initialValues={normalized}
        cards={cards}
        validate={validate}
        onSubmit={handleWrappedSubmit}
        disabled={disabled}
        submitLabel={submitLabel}
        testData={normalizedTestData}
        onFillTestData={handleFillTestData}
        successMessage={mode === "edit" ? "Promotion changes saved." : "Promotion created successfully."}
        testId={testId}
      />
    </div>
  );
}

export default AddEditPromotion;

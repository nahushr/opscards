import React, { useCallback, useEffect, useImperativeHandle, useMemo, useState } from "react";
import { Typography } from "@mui/material";
import {
  AppButton,
  AppFormControl,
  AppIconButton,
  AppInputLabel,
  AppMenuItem,
  AppSelect,
  AppTextField,
  AppToggleButton,
  AppToggleButtonGroup,
} from "../../Primitives/inputs";
import AddIcon from "@mui/icons-material/Add";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import {
  Controller,
  useFieldArray,
  useForm,
  useWatch,
  type Path,
} from "react-hook-form";
import { GridLogicOperator } from "@mui/x-data-grid";
import type {
  SuperDataGridFilterField,
  SuperDataGridFilterGroup,
  SuperDataGridFilterModel,
  SuperDataGridFilterRule,
  SuperDataGridLabels,
} from "../types";
import styles from "../styles/filter-form.module.css";
import { createUniqueId } from "../utils/uniqueId";

// The filter form sits inside OpsModal (z-index 1400); its select menus are
// portaled to the document body and must appear above that dialog.
const filterSelectMenuProps = { sx: { zIndex: 1500 }, transitionDuration: 0 } as const;

type FilterGroupCombinator = "and" | "or";

interface FilterCondition {
  id: string;
  field: string;
  operator: string;
  value: unknown;
}

interface ConditionReference {
  kind: "condition";
  conditionId: string;
}

interface GroupReference {
  kind: "group";
  group: FilterGroupNode;
}

type FilterGroupRule = ConditionReference | GroupReference;

interface FilterGroupNode {
  id: string;
  combinator: FilterGroupCombinator;
  rules: FilterGroupRule[];
}

interface FilterFormValues {
  conditions: FilterCondition[];
}

interface DateTimeValue {
  dateTime: Date | null;
  timezone: string;
}

interface FilterFormDefaults {
  values: FilterFormValues;
  root: FilterGroupNode;
}

interface SuperDataGridPolyFilterFormProps {
  labels: SuperDataGridLabels["filterBuilder"];
  columns: SuperDataGridFilterField[];
  initialModel: SuperDataGridFilterModel;
  resetKey?: string | number | boolean;
  onChange: (model: SuperDataGridFilterModel) => void;
  title?: string;
  addButtonLabel: string;
  emptyMessage?: string;
  startWithBlankCondition?: boolean;
}

export interface SuperDataGridPolyFilterFormHandle {
  getModel: () => SuperDataGridFilterModel;
}

const TEXT_OPERATOR_VALUES = ["contains", "equals", "startsWith", "endsWith", "isEmpty", "isNotEmpty", "isAnyOf"];
const NUMBER_OPERATOR_VALUES = ["=", "!=", ">", ">=", "<", "<=", "isEmpty", "isNotEmpty"];
const DATE_OPERATOR_VALUES = ["is", "not", "after", "onOrAfter", "before", "onOrBefore", "isEmpty", "isNotEmpty"];
const DATE_TIME_OPERATOR_VALUES = ["is", "not", "after", "onOrAfter", "before", "onOrBefore", "isEmpty", "isNotEmpty"];
const TIME_OPERATOR_VALUES = ["timeIs", "timeBefore", "timeAfter", "isEmpty", "isNotEmpty"];
const LIST_OPERATOR_VALUES = ["isOneOf", "isNotOneOf", "containsOneOf", "isEmpty", "isNotEmpty"];

function operatorsFor(
  column: SuperDataGridFilterField | undefined,
  labels: SuperDataGridLabels["filterBuilder"],
) {
  const values = column?.type === "list" ? LIST_OPERATOR_VALUES
    : column?.type === "number" ? NUMBER_OPERATOR_VALUES
      : column?.type === "boolean" ? ["is"]
        : column?.type === "date" ? DATE_OPERATOR_VALUES
          : column?.type === "dateTime" ? DATE_TIME_OPERATOR_VALUES
            : column?.type === "time" ? TIME_OPERATOR_VALUES
              : TEXT_OPERATOR_VALUES;
  return values.map((value) => ({ value, label: labels.operators[value] }));
}

function needsValue(operator: string): boolean {
  return operator !== "isEmpty" && operator !== "isNotEmpty";
}

function hasValue(value: unknown): boolean {
  if (typeof value === "string") return value.trim().length > 0;
  if (typeof value === "number" || typeof value === "boolean") return true;
  if (value instanceof Date) return !Number.isNaN(value.getTime());
  if (Array.isArray(value)) return value.length > 0;
  if (typeof value === "object" && value !== null && "dateTime" in value) {
    return value.dateTime instanceof Date && !Number.isNaN(value.dateTime.getTime());
  }
  return false;
}

function localTimeValue(date: Date): string {
  return [date.getHours(), date.getMinutes(), date.getSeconds()]
    .map((value) => String(value).padStart(2, "0"))
    .join(":");
}

function emptyValueForType(type?: SuperDataGridFilterField["type"]): unknown {
  return type === "dateTime" || type === "time" ? null : "";
}

function valueToDraft(value: unknown, type: SuperDataGridFilterField["type"] | undefined, timezone: string): unknown {
  if (type === "dateTime") {
    const dateTime = value instanceof Date
      ? value
      : typeof value === "string" || typeof value === "number"
        ? new Date(value)
        : null;
    return {
      dateTime: dateTime && !Number.isNaN(dateTime.getTime()) ? dateTime : null,
      timezone,
    } satisfies DateTimeValue;
  }
  if (type === "time") {
    if (value instanceof Date) return value;
    if (typeof value === "string") {
      const [hours, minutes, seconds = "0"] = value.split(":");
      const date = new Date(1970, 0, 1, Number(hours), Number(minutes), Number(seconds));
      return Number.isNaN(date.getTime()) ? null : date;
    }
    return null;
  }
  if (value instanceof Date) {
    const month = String(value.getUTCMonth() + 1).padStart(2, "0");
    const day = String(value.getUTCDate()).padStart(2, "0");
    return `${value.getUTCFullYear()}-${month}-${day}`;
  }
  if (Array.isArray(value)) return value.join(";");
  return value == null ? "" : String(value);
}

function makeEmptyCondition(): FilterCondition {
  return {
    id: createUniqueId("filter"),
    field: "",
    operator: "",
    value: "",
  };
}

function makeEmptyGroup(): FilterGroupNode {
  return { id: createUniqueId("filter-group"), combinator: "and", rules: [] };
}

const isQueryGroup = (
  rule: SuperDataGridFilterRule | SuperDataGridFilterGroup,
): rule is SuperDataGridFilterGroup => "rules" in rule && Array.isArray(rule.rules);

function modelToDefaults(
  model: SuperDataGridFilterModel,
  columns: readonly SuperDataGridFilterField[],
  startWithBlankCondition: boolean,
  timezone: string,
): FilterFormDefaults {
  const conditions: FilterCondition[] = [];
  const root = makeEmptyGroup();

  const addRule = (
    group: FilterGroupNode,
    rule: SuperDataGridFilterRule | SuperDataGridFilterGroup,
  ): void => {
    if (isQueryGroup(rule)) {
      const nested: FilterGroupNode = {
        id: rule.id ?? createUniqueId("filter-group"),
        combinator: rule.combinator === "or" ? "or" : "and",
        rules: [],
      };
      rule.rules.forEach((child) => addRule(nested, child));
      group.rules.push({ kind: "group", group: nested });
      return;
    }

    const conditionType = columns.find((column) => column.field === rule.field)?.type;
    const condition: FilterCondition = {
      id: rule.id ?? createUniqueId("filter"),
      field: rule.field ?? "",
      operator: rule.operator ?? "",
      value: valueToDraft(rule.value, conditionType, timezone),
    };
    conditions.push(condition);
    group.rules.push({ kind: "condition", conditionId: condition.id });
  };

  if (model.filterQuery) {
    root.id = model.filterQuery.id ?? root.id;
    root.combinator = model.filterQuery.combinator === "or" ? "or" : "and";
    model.filterQuery.rules.forEach((rule) => addRule(root, rule));
  } else {
    root.combinator = model.logicOperator === GridLogicOperator.Or ? "or" : "and";
    model.items.forEach((item, index) => {
      const condition: FilterCondition = {
        id: String(item.id ?? `filter-${index}`),
        field: item.field ?? "",
        operator: item.operator ?? "",
        value: valueToDraft(
          item.value,
          columns.find((column) => column.field === item.field)?.type,
          timezone,
        ),
      };
      conditions.push(condition);
      root.rules.push({ kind: "condition", conditionId: condition.id });
    });
  }

  if (conditions.length === 0 && startWithBlankCondition) {
    const condition = makeEmptyCondition();
    conditions.push(condition);
    root.rules.push({ kind: "condition", conditionId: condition.id });
  }

  return { values: { conditions }, root };
}

function getPath(index: number, key: keyof FilterCondition): Path<FilterFormValues> {
  return `conditions.${index}.${key}` as Path<FilterFormValues>;
}

function conditionToRule(
  condition: FilterCondition,
  columns: readonly SuperDataGridFilterField[],
): SuperDataGridFilterRule | undefined {
  if (
    !condition.field ||
    !condition.operator ||
    (needsValue(condition.operator) && !hasValue(condition.value))
  ) {
    return undefined;
  }

  const column = columns.find((item) => item.field === condition.field);
  let value: unknown = condition.value;
  if (["isAnyOf", "isOneOf", "isNotOneOf", "containsOneOf"].includes(condition.operator)) {
    value = typeof condition.value === "string"
      ? condition.value.split(";").map((entry) => entry.trim()).filter(Boolean)
      : condition.value;
  } else if (column?.type === "number" && needsValue(condition.operator)) {
    value = Number(condition.value);
  } else if (column?.type === "boolean") {
    value = condition.value === true || condition.value === "true";
  } else if (column?.type === "dateTime" && needsValue(condition.operator)) {
    const dateTimeValue = condition.value as DateTimeValue | null;
    value = dateTimeValue?.dateTime?.toISOString() ?? "";
  } else if (column?.type === "time" && needsValue(condition.operator)) {
    value = condition.value instanceof Date ? localTimeValue(condition.value) : condition.value;
  }

  return {
    id: condition.id,
    field: condition.field,
    operator: condition.operator,
    value,
  };
}

function compileGroup(
  group: FilterGroupNode,
  conditionsById: ReadonlyMap<string, FilterCondition>,
  columns: readonly SuperDataGridFilterField[],
): SuperDataGridFilterGroup {
  const rules: Array<SuperDataGridFilterRule | SuperDataGridFilterGroup> = [];
  for (const rule of group.rules) {
    if (rule.kind === "group") {
      const nested = compileGroup(rule.group, conditionsById, columns);
      if (nested.rules.length > 0) rules.push(nested);
      continue;
    }
    const condition = conditionsById.get(rule.conditionId);
    if (condition) {
      const compiled = conditionToRule(condition, columns);
      if (compiled) rules.push(compiled);
    }
  }
  return { id: group.id, combinator: group.combinator, rules };
}

function flattenQuery(group: SuperDataGridFilterGroup): SuperDataGridFilterRule[] {
  return group.rules.flatMap((rule) =>
    isQueryGroup(rule) ? flattenQuery(rule) : [rule],
  );
}

function updateGroup(
  group: FilterGroupNode,
  groupId: string,
  update: (target: FilterGroupNode) => FilterGroupNode,
): FilterGroupNode {
  if (group.id === groupId) return update(group);
  return {
    ...group,
    rules: group.rules.map((rule) =>
      rule.kind === "group"
        ? { kind: "group", group: updateGroup(rule.group, groupId, update) }
        : rule,
    ),
  };
}

function removeGroup(group: FilterGroupNode, groupId: string): FilterGroupNode {
  const rules: FilterGroupRule[] = [];
  for (const rule of group.rules) {
    if (rule.kind !== "group") {
      rules.push(rule);
    } else if (rule.group.id !== groupId) {
      rules.push({ kind: "group", group: removeGroup(rule.group, groupId) });
    }
  }
  return {
    ...group,
    rules,
  };
}

function removeConditionReference(
  group: FilterGroupNode,
  conditionId: string,
): FilterGroupNode {
  const rules: FilterGroupRule[] = [];
  for (const rule of group.rules) {
    if (rule.kind === "condition") {
      if (rule.conditionId !== conditionId) rules.push(rule);
      continue;
    }
    rules.push({
      kind: "group",
      group: removeConditionReference(rule.group, conditionId),
    });
  }
  return {
    ...group,
    rules,
  };
}

function collectConditionIds(group: FilterGroupNode): string[] {
  return group.rules.flatMap((rule) =>
    rule.kind === "condition"
      ? [rule.conditionId]
      : collectConditionIds(rule.group),
  );
}

function conditionCount(group: FilterGroupNode): number {
  return collectConditionIds(group).length;
}

const SuperDataGridPolyFilterForm = React.forwardRef<SuperDataGridPolyFilterFormHandle, SuperDataGridPolyFilterFormProps>(function SuperDataGridPolyFilterForm({
  labels,
  columns,
  initialModel,
  resetKey,
  onChange,
  title,
  addButtonLabel,
  emptyMessage,
  startWithBlankCondition = false,
}: Readonly<SuperDataGridPolyFilterFormProps>, ref) {
  const initialDefaults = useMemo(
    () => modelToDefaults(initialModel, columns, startWithBlankCondition, labels.dateTimeZone),
    [columns, initialModel, labels.dateTimeZone, startWithBlankCondition],
  );
  const { control, getValues, reset, setValue } = useForm<FilterFormValues>({
    defaultValues: initialDefaults.values,
  });
  const { append, fields, remove } = useFieldArray({
    control,
    name: "conditions",
    keyName: "rowKey",
  });
  const currentConditions = useWatch({ control, name: "conditions" }) ?? [];
  const [rootGroup, setRootGroup] = useState<FilterGroupNode>(initialDefaults.root);

  useEffect(() => {
    const defaults = modelToDefaults(initialModel, columns, startWithBlankCondition, labels.dateTimeZone);
    reset(defaults.values);
    setRootGroup(defaults.root);
  }, [columns, initialModel, labels.dateTimeZone, reset, resetKey, startWithBlankCondition]);

  const conditionsById = useMemo(
    () => new Map(currentConditions.map((condition) => [condition.id, condition])),
    [currentConditions],
  );

  useImperativeHandle(ref, () => ({
    getModel: () => {
      const current = new Map(getValues("conditions").map(condition => [condition.id, condition]));
      const filterQuery = compileGroup(rootGroup, current, columns);
      return {
        items: flattenQuery(filterQuery),
        logicOperator: rootGroup.combinator === "or" ? GridLogicOperator.Or : GridLogicOperator.And,
        ...(filterQuery.rules.length > 0 ? { filterQuery } : {}),
      };
    },
  }), [columns, getValues, rootGroup]);

  useEffect(() => {
    const filterQuery = compileGroup(rootGroup, conditionsById, columns);
    const items = filterQuery.rules.length > 0 ? flattenQuery(filterQuery) : [];
    onChange({
      items,
      logicOperator:
        rootGroup.combinator === "or" ? GridLogicOperator.Or : GridLogicOperator.And,
      ...(filterQuery.rules.length > 0 ? { filterQuery } : {}),
    });
  }, [columns, conditionsById, onChange, rootGroup]);

  const handleAddCondition = useCallback(
    (groupId: string) => {
      const condition = makeEmptyCondition();
      append(condition);
      setRootGroup((current) =>
        updateGroup(current, groupId, (group) => ({
          ...group,
          rules: [...group.rules, { kind: "condition", conditionId: condition.id }],
        })),
      );
    },
    [append],
  );

  const handleAddGroup = useCallback(
    (groupId: string) => {
      const condition = makeEmptyCondition();
      const nested = makeEmptyGroup();
      nested.rules.push({ kind: "condition", conditionId: condition.id });
      append(condition);
      setRootGroup((current) =>
        updateGroup(current, groupId, (group) => ({
          ...group,
          rules: [...group.rules, { kind: "group", group: nested }],
        })),
      );
    },
    [append],
  );

  const handleRemoveCondition = useCallback(
    (conditionId: string) => {
      const index = fields.findIndex((field) => field.id === conditionId);
      if (index < 0) return;
      remove(index);
      setRootGroup((current) => removeConditionReference(current, conditionId));
    },
    [fields, remove],
  );

  const handleRemoveGroup = useCallback(
    (groupId: string) => {
      const groupToRemove = (function find(group: FilterGroupNode): FilterGroupNode | undefined {
        for (const rule of group.rules) {
          if (rule.kind !== "group") continue;
          if (rule.group.id === groupId) return rule.group;
          const nested = find(rule.group);
          if (nested) return nested;
        }
        return undefined;
      })(rootGroup);
      if (!groupToRemove) return;
      const ids = new Set(collectConditionIds(groupToRemove));
      const indexes = fields.flatMap((field, index) => ids.has(field.id) ? [index] : []);
      if (indexes.length > 0) remove(indexes);
      setRootGroup((current) => removeGroup(current, groupId));
    },
    [fields, remove, rootGroup],
  );

  function renderGroup(group: FilterGroupNode, depth: number): React.ReactNode {
      const directConditions = group.rules.flatMap((rule) => {
        if (rule.kind !== "condition") return [];
        const index = fields.findIndex((field) => field.id === rule.conditionId);
        return index >= 0 ? [{ conditionId: rule.conditionId, index }] : [];
      });
      const nestedGroups = group.rules.flatMap((rule) =>
        rule.kind === "group" ? [rule.group] : [],
      );
      return (
        <div
          key={group.id}
          className={`${styles.filterGroup} ${depth > 0 ? styles.nestedGroup : ""}`}
          data-group-depth={depth}
        >
          <div className={styles.groupHeader}>
            <div className={styles.groupLogic}>
              <span className={styles.groupLabel}>{depth === 0 ? labels.matchConditions : labels.matchWithinGroup}</span>
              <AppToggleButtonGroup
                value={group.combinator}
                exclusive
                size="small"
                aria-label={labels.groupCombinatorAriaTemplate.replace("{groupNumber}", String(depth + 1))}
                onChange={(_, value: FilterGroupCombinator | null) => {
                  if (value) {
                    setRootGroup((current) =>
                      updateGroup(current, group.id, (target) => ({ ...target, combinator: value })),
                    );
                  }
                }}
              >
                <AppToggleButton value="and" data-testid={`filter-group-and-${depth}`}>
                  {labels.combinators.and}
                </AppToggleButton>
                <AppToggleButton value="or" data-testid={`filter-group-or-${depth}`}>
                  {labels.combinators.or}
                </AppToggleButton>
              </AppToggleButtonGroup>
            </div>
            <div className={styles.groupActions}>
              <AppButton
                className={styles.addConditionButton}
                data-testid={`add-filter-condition-group-${depth}`}
                size="small"
                startIcon={<AddIcon />}
                onClick={() => handleAddCondition(group.id)}
              >
                {addButtonLabel}
              </AppButton>
              <AppButton
                className={styles.addGroupButton}
                data-testid={`add-filter-subgroup-${depth}`}
                size="small"
                startIcon={<AddIcon />}
                onClick={() => handleAddGroup(group.id)}
              >
                {labels.addGroup}
              </AppButton>
              {depth > 0 && (
                <AppIconButton
                  aria-label={labels.removeGroupTemplate.replace("{groupNumber}", String(depth + 1))}
                  className={styles.removeConditionButton}
                  data-testid={`remove-filter-subgroup-${depth}`}
                  size="small"
                  onClick={() => handleRemoveGroup(group.id)}
                >
                  <DeleteOutlineIcon fontSize="small" />
                </AppIconButton>
              )}
            </div>
          </div>
          {directConditions.length > 0 && (
            <div className={styles.conditionList}>
              {directConditions.map(({ conditionId, index }) => {
                const condition = currentConditions[index] ?? fields[index];
                const column = columns.find((item) => item.field === condition.field);
                const fieldPath = getPath(index, "field");
                const operatorPath = getPath(index, "operator");
                const valuePath = getPath(index, "value");
                const showValue = needsValue(condition.operator);
                const valueType = column?.type === "dateTime"
                  ? "datetime-local"
                  : column?.type === "date" || column?.type === "time"
                    ? column.type
                    : column?.type === "number"
                      ? "number"
                      : "text";
                const rawValue = condition.value;
                let displayValue = rawValue == null ? "" : String(rawValue);
                if (column?.type === "time" && rawValue instanceof Date) displayValue = localTimeValue(rawValue);
                if (column?.type === "dateTime" && typeof rawValue === "object" && rawValue !== null && "dateTime" in rawValue) {
                  const date = (rawValue as DateTimeValue).dateTime;
                  if (date instanceof Date && !Number.isNaN(date.getTime())) {
                    const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
                    displayValue = localDate.toISOString().slice(0, 16);
                  } else displayValue = "";
                }
                if (Array.isArray(rawValue)) displayValue = rawValue.join(";");

                return (
                  <div className={styles.conditionCard} key={conditionId}>
                    <div className={styles.conditionHeader}>
                      <Typography className={styles.conditionTitle}>{labels.condition} {index + 1}</Typography>
                      <AppIconButton
                        aria-label={labels.removeConditionTemplate.replace("{conditionNumber}", String(index + 1))}
                        className={styles.removeConditionButton}
                        data-testid={`remove-filter-condition-${index + 1}`}
                        size="small"
                        onClick={() => handleRemoveCondition(conditionId)}
                      >
                        <DeleteOutlineIcon fontSize="small" />
                      </AppIconButton>
                    </div>
                    <div className={styles.conditionFields}>
                      <Controller
                        control={control}
                        name={fieldPath}
                        render={({ field: controlField }) => (
                          <AppFormControl size="small" fullWidth>
                            <AppInputLabel id={`filter-column-${conditionId}`} shrink>{labels.column}</AppInputLabel>
                            <AppSelect
                              {...controlField}
                              labelId={`filter-column-${conditionId}`}
                              label={labels.column}
                              displayEmpty
                              MenuProps={filterSelectMenuProps}
                              value={controlField.value ?? ""}
                              onChange={(event) => {
                                controlField.onChange(event);
                                setValue(operatorPath, "");
                                const nextType = columns.find((item) => item.field === event.target.value)?.type;
                                setValue(valuePath, emptyValueForType(nextType));
                              }}
                            >
                              <AppMenuItem value=""><em>{labels.chooseColumn}</em></AppMenuItem>
                              {columns.map((item) => <AppMenuItem key={item.field} value={item.field}>{item.headerName}</AppMenuItem>)}
                            </AppSelect>
                          </AppFormControl>
                        )}
                      />
                      <Controller
                        control={control}
                        name={operatorPath}
                        render={({ field: controlField }) => (
                          <AppFormControl size="small" fullWidth>
                            <AppInputLabel id={`filter-operator-${conditionId}`}>{labels.operator}</AppInputLabel>
                            <AppSelect
                              {...controlField}
                              labelId={`filter-operator-${conditionId}`}
                              label={labels.operator}
                              MenuProps={filterSelectMenuProps}
                              disabled={!condition.field}
                              value={controlField.value ?? ""}
                              onChange={(event) => {
                                controlField.onChange(event);
                                setValue(valuePath, emptyValueForType(column?.type));
                              }}
                            >
                              <AppMenuItem value=""><em>{labels.chooseOperator}</em></AppMenuItem>
                              {operatorsFor(column, labels).map((item) => <AppMenuItem key={item.value} value={item.value}>{item.label}</AppMenuItem>)}
                            </AppSelect>
                          </AppFormControl>
                        )}
                      />
                      {showValue ? column?.type === "boolean" ? (
                        <Controller
                          control={control}
                          name={valuePath}
                          render={({ field: controlField }) => (
                            <AppFormControl size="small" fullWidth>
                              <AppInputLabel id={`filter-value-${conditionId}`}>{labels.value}</AppInputLabel>
                              <AppSelect
                                {...controlField}
                                labelId={`filter-value-${conditionId}`}
                                label={labels.value}
                                MenuProps={filterSelectMenuProps}
                                disabled={!condition.field || !condition.operator}
                                value={controlField.value ?? ""}
                              >
                                <AppMenuItem value=""><em>{labels.chooseValue}</em></AppMenuItem>
                                {(["true", "false"] as const).map((value) => <AppMenuItem key={value} value={value}>{labels.booleanValues[value]}</AppMenuItem>)}
                              </AppSelect>
                            </AppFormControl>
                          )}
                        />
                      ) : (
                        <Controller
                          control={control}
                          name={valuePath}
                          render={({ field: controlField }) => (
                            <AppTextField
                              {...controlField}
                              fullWidth
                              size="small"
                              label={labels.value}
                              type={valueType}
                              placeholder={
                                ["isAnyOf", "isOneOf", "isNotOneOf", "containsOneOf"].includes(condition.operator)
                                  ? labels.separateValuesPlaceholder
                                  : labels.enterValue
                              }
                              disabled={!condition.field || !condition.operator}
                              value={displayValue}
                              inputProps={column?.type === "number" ? { step: "any" } : undefined}
                              onChange={(event) => {
                                const nextValue = event.target.value;
                                if (column?.type === "dateTime") {
                                  setValue(valuePath, nextValue ? { dateTime: new Date(nextValue), timezone: labels.dateTimeZone } : null);
                                } else if (column?.type === "time") {
                                  const [hours, minutes, seconds = "0"] = nextValue.split(":");
                                  const date = nextValue ? new Date(1970, 0, 1, Number(hours), Number(minutes), Number(seconds)) : null;
                                  setValue(valuePath, date && !Number.isNaN(date.getTime()) ? date : null);
                                } else {
                                  controlField.onChange(nextValue);
                                }
                              }}
                            />
                          )}
                        />
                      ) : (
                        <div className={styles.noValue}>{labels.noValueRequired}</div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          {nestedGroups.map((nested) => renderGroup(nested, depth + 1))}
        </div>
      );
    }

  const hasConditions = conditionCount(rootGroup) > 0;

  return (
    <section className={styles.builder} aria-label={labels.conditionsAccessibleName}>
      {title && <Typography className={styles.builderTitle}>{title}</Typography>}
      {!hasConditions && emptyMessage && (
        <Typography className={styles.emptyState}>{emptyMessage}</Typography>
      )}
      {renderGroup(rootGroup, 0)}
    </section>
  );
});

export default SuperDataGridPolyFilterForm;

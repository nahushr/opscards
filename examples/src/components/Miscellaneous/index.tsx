import { useState } from "react";
import {
  TodoList,
  type TodoListLabels,
  type TodoListProps,
  type TodoListTask,
} from "@simplishelf/opscards";
import type { ComponentDoc, FeatureGroup } from "../../types";
import { calendarEventFormProps } from "../Events/data";
import CalendarEventFormCardExample from "../Events/components/CalendarEventFormCardExample";
import calendarEventFormCode from "../Events/components/CalendarEventFormCardExample.tsx?raw";
import { policyCardComponents } from "./policyCards";
import { contactDetailsCardComponent } from "./contactDetailsCard";
import { resourceListComponent } from "./resourceListCard";

const initialTasks: TodoListTask[] = [
  { todoId: 1, task: "Confirm pickup window with South Bend Depot", isDone: false },
  { todoId: 2, task: "Review carrier quotes for order PO-4821", isDone: false },
  { todoId: 3, task: "Replenish insulated shipping cartons", isDone: false },
  { todoId: 4, task: "Send revised invoice to Northstar Retail", isDone: true },
  { todoId: 5, task: "Verify the returned jacket inspection", isDone: true },
];

const todoListLabels: TodoListLabels = {
  title: "Fulfillment tasks",
  placeholder: "What needs to be done?",
  addButton: "Add task",
  pendingTitle: "To do",
  completedTitle: "Done",
  emptyTitle: "No tasks yet",
  emptyDescription: "Add your first task to get started.",
  loadingMessage: "Loading tasks…",
  taskSingular: "task",
  taskPlural: "tasks",
  completedSummaryTemplate: "{count} {taskLabel} · {completedCount} completed",
  dragTaskTemplate: "Drag {task} to reorder",
  markPendingTemplate: "Mark {task} pending",
  completeTaskTemplate: "Complete {task}",
  deleteTaskTemplate: "Delete {task}",
  taskAddedToast: "Task added",
  taskRemovedToast: "Task removed",
};

const todoListProps: TodoListProps = {
  items: initialTasks,
  labels: todoListLabels,
  loading: false,
  allowAdd: true,
  allowReorder: true,
};

function TodoListExample(): JSX.Element {
  const [items, setItems] = useState(todoListProps.items ?? []);
  return <TodoList {...todoListProps} items={items} onItemsChange={setItems} />;
}

export { calendarEventFormProps };

const todoListComponent: ComponentDoc = {
  id: "todo-list",
  name: "TodoList",
  category: "Miscellaneous",
  description: "A reusable task list with pending and completed groups, add and delete actions, completion toggles, optional drag reordering, and a prop-controlled loading state.",
  tags: ["Tasks", "Checklist", "Operations", "Reorder"],
  props: [
    { name: "items", type: "TodoListTask[]", required: false, description: "Controlled task records. Omit to use the component's internal state." },
    { name: "onItemsChange", type: "(items: TodoListTask[]) => void", required: false, description: "Receives the complete task array after an add, completion change, delete, or reorder." },
    { name: "loading", type: "boolean", required: false, default: "false", description: "Shows a loader while tasks are being fetched." },
    { name: "labels", type: "TodoListLabels", required: true, description: "All visible, toast, and accessible text, including count and task-name templates." },
    { name: "allowAdd / allowReorder", type: "boolean", required: false, default: "true", description: "Show the add form and enable drag ordering within each status group." },
  ],
  dataSchema: {
    name: "TodoListLabels",
    description: "Required localized visible and accessible copy. Template placeholders are interpolated with task data and current counts.",
    typescriptInterface: `export interface TodoListLabels {
  title: string;
  placeholder: string;
  addButton: string;
  pendingTitle: string;
  completedTitle: string;
  emptyTitle: string;
  emptyDescription: string;
  loadingMessage: string;
  taskSingular: string;
  taskPlural: string;
  /** Supports {count}, {taskLabel}, and {completedCount}. */
  completedSummaryTemplate: string;
  /** Supports {task}. */
  dragTaskTemplate: string;
  /** Supports {task}. */
  markPendingTemplate: string;
  /** Supports {task}. */
  completeTaskTemplate: string;
  /** Supports {task}. */
  deleteTaskTemplate: string;
  taskAddedToast: string;
  taskRemovedToast: string;
}`,
    fields: [
      { name: "labels.title / labels.pendingTitle / labels.completedTitle", type: "string", required: true, description: "Main task-list and status-group headings." },
      { name: "labels.placeholder / labels.addButton", type: "string", required: true, description: "Add-task field prompt and action text." },
      { name: "labels.emptyTitle / labels.emptyDescription / labels.loadingMessage", type: "string", required: true, description: "Empty and loading state copy." },
      { name: "labels.taskSingular / labels.taskPlural", type: "string", required: true, description: "Singular and plural nouns for the task count." },
      { name: "labels.completedSummaryTemplate", type: "string", required: true, description: "Summary template with {count}, {taskLabel}, and {completedCount} placeholders." },
      { name: "labels.dragTaskTemplate / labels.markPendingTemplate / labels.completeTaskTemplate / labels.deleteTaskTemplate", type: "string", required: true, description: "Accessible action names. Each template supports {task}." },
      { name: "labels.taskAddedToast / labels.taskRemovedToast", type: "string", required: true, description: "Success messages emitted after task creation or removal." },
    ],
  },
  code: (() => {
    const props = JSON.stringify(todoListProps, null, 2);
    return `import { useState } from "react";
import { TodoList, type TodoListProps } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const props: TodoListProps = ${props};

export default function TodoListExample() {
  const [items, setItems] = useState(props.items ?? []);

  return (
    <TodoList
      {...props}
      items={items}
      onItemsChange={setItems}
    />
  );
}`;
  })(),
  render: () => <TodoListExample />,
};

export const miscellaneousComponents: ComponentDoc[] = [todoListComponent];

export const calendarEventFormComponent: ComponentDoc = {
  id: "calendar-event-form-card",
  name: "CalendarEventFormCard",
  category: "Events",
  description: "Reusable calendar event form for creating or editing meetings, with scheduling, timezone, event type and priority, color, notes, searchable people invitations, and optional group invitations.",
  tags: ["Calendar", "Events", "Invitations", "Form", "Scheduling"],
  dataPreview: calendarEventFormProps,
  props: [
    { name: "initialEvent", type: "Partial<CalendarEventDraft>", required: false, description: "Seeds event fields for a create form or an edit flow." },
    { name: "invitees / inviteGroups", type: "CalendarEventInvitee[] / CalendarEventInviteGroup[]", required: false, description: "Prop-fed people and groups available for event invitations." },
    { name: "labels", type: "CalendarEventFormLabels", required: true, description: "All visible, accessible, validation, loading, and toast copy." },
    { name: "eventTypes / priorities / timeZoneOptions / colors", type: "CalendarEventOption[] / CalendarEventColorOption[]", required: true, description: "Caller-provided option values and display labels; the component contains no built-in event, timezone, priority, or color catalog." },
    { name: "onSubmit", type: "(event: CalendarEventDraft) => void | Promise<void>", required: true, description: "Receives the complete event draft, including local date/time values, timezone, and selected invitee IDs." },
    { name: "onChange / onCancel", type: "(event: CalendarEventDraft) => void / () => void", required: false, description: "Observe draft edits or handle cancellation in the host application." },
    { name: "loading / mode", type: "boolean / 'create' | 'edit'", required: false, default: "false / 'create'", description: "Show the host save state and choose the create or edit label set." },
    { name: "title / description / submitLabel / cancelLabel", type: "string", required: false, description: "Optional direct copy overrides. Omitted values come from labels." },
    { name: "showNotes", type: "boolean", required: false, default: "true", description: "Show or hide private organizer notes." },
  ],
  dataSchema: {
    name: "CalendarEventFormCardProps",
    description: "Complete event form input contract. Labels and option catalogs are required; event values, invitee data, and group data are supplied by the host.",
    typescriptInterface: `export interface CalendarEventOption {
  value: string;
  label: string;
}

export interface CalendarEventColorOption extends CalendarEventOption {}

export interface CalendarEventFormLabels {
  createTitle: string;
  editTitle: string;
  description: string;
  createAction: string;
  editAction: string;
  cancelAction: string;
  eventDetailsHeading: string;
  eventTitle: string;
  eventTitlePlaceholder: string;
  type: string;
  priority: string;
  allDay: string;
  starts: string;
  ends: string;
  timeZone: string;
  location: string;
  locationPlaceholder: string;
  eventDescription: string;
  eventDescriptionPlaceholder: string;
  privateNotes: string;
  privateNotesPlaceholder: string;
  calendarColor: string;
  invitePeople: string;
  /** Supports {count}. */
  selectedCountTemplate: string;
  peopleSearch: string;
  peopleSearchPlaceholder: string;
  selectedInvitees: string;
  matchingPeople: string;
  noMatchingPeople: string;
  inviteesUnavailable: string;
  availableToInvite: string;
  inviteGroups: string;
  userGroup: string;
  /** Supports {count}. */
  groupMemberCountTemplate: string;
  errorMissingTitle: string;
  errorInvalidTimeRange: string;
  errorSavingEvent: string;
  toastEventCreated: string;
  toastEventUpdated: string;
  toastEventSaveFailed: string;
  saving: string;
}`,
    fields: [
      { name: "labels", type: "CalendarEventFormLabels", required: true, description: "All user-visible and accessible text, validation messages, and toast text. Count templates use {count}." },
      { name: "eventTypes / priorities / timeZoneOptions", type: "CalendarEventOption[]", required: true, description: "Option values and their displayed labels. Event type labels are not inferred from enum keys." },
      { name: "colors", type: "CalendarEventColorOption[]", required: true, description: "Color values and caller-supplied names for the color swatches." },
      { name: "initialEvent", type: "Partial<CalendarEventDraft>", required: false, description: "Optional initial draft. Without values, date fields begin empty and type, priority, timezone, and color are initialized from provided options." },
      { name: "invitees", type: "CalendarEventInvitee[]", required: false, description: "People directory records available for invitation. Each record includes id, name, and optional email, avatarUrl, and detail." },
      { name: "inviteGroups", type: "CalendarEventInviteGroup[]", required: false, description: "Group records available for invitation. Each record includes id, name, optional memberCount, and optional detail." },
      { name: "onSubmit", type: "(event: CalendarEventDraft) => void | Promise<void>", required: true, description: "Submit callback receives the full draft, including selected user and group IDs." },
      { name: "onChange", type: "(event: CalendarEventDraft) => void", required: false, description: "Called with the full draft whenever a form field or invite selection changes." },
      { name: "title / description / submitLabel / cancelLabel", type: "string", required: false, description: "Direct copy overrides; otherwise the matching labels are used." },
      { name: "mode / loading / showNotes", type: "'create' | 'edit' / boolean / boolean", required: false, description: "Controls create/edit copy, pending UI, and private notes visibility." },
    ],
  },
  code: calendarEventFormCode,
  render: () => <CalendarEventFormCardExample />,
};

miscellaneousComponents.push(...policyCardComponents);
miscellaneousComponents.push(contactDetailsCardComponent);
miscellaneousComponents.push(resourceListComponent);

export const miscellaneousCategory: FeatureGroup = {
  id: "Miscellaneous",
  name: "Miscellaneous",
  icon: "checklist",
  badge: `${miscellaneousComponents.length} Card`,
  description: "Reusable operational forms, task lists, and other components that do not belong to a dedicated feature area.",
  components: miscellaneousComponents,
};

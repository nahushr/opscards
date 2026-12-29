import { useCallback, useMemo, useState, type DragEvent, type KeyboardEvent } from "react";
import {
  AppButton,
  AppCheckbox,
  AppIconButton,
  AppTextField,
} from "../Primitives/inputs";
import {
  AppBox,
  AppCard,
  AppCardContent,
  AppDivider,
} from "../Primitives/layout";
import { AppCircularProgress } from "../Primitives/feedback";
import { AppChip } from "../Primitives/display";
import { OpsText } from "../Primitives/typography";
import { toast } from "../Toast/toastStore";
import AddIcon from "@mui/icons-material/Add";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import DragIndicatorIcon from "@mui/icons-material/DragIndicator";
import RadioButtonUncheckedIcon from "@mui/icons-material/RadioButtonUnchecked";
import styles from "../../styles/todoList.module.scss";

export interface TodoListTask {
  todoId: string | number;
  task: string;
  isDone: boolean;
}

export interface TodoListLabels {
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
  completedSummaryTemplate: string;
  dragTaskTemplate: string;
  markPendingTemplate: string;
  completeTaskTemplate: string;
  deleteTaskTemplate: string;
  taskAddedToast: string;
  taskRemovedToast: string;
}

export interface TodoListProps {
  /** Tasks to display. Omit to use internal state; pass with onItemsChange for controlled use. */
  items?: TodoListTask[];
  /** Receives the full task array after add, complete, delete, or reorder. */
  onItemsChange?: (items: TodoListTask[]) => void;
  /** Shows a loading state in the task list. */
  loading?: boolean;
  /** All visible, toast, and accessible copy. Templates support {count}, {taskLabel}, and {task}. */
  labels: TodoListLabels;
  /** Adds a task input and action above the lists. */
  allowAdd?: boolean;
  /** Enables drag and drop ordering within Pending or Completed. */
  allowReorder?: boolean;
  /** Maximum height of each task group list before becoming vertically scrollable (defaults to 320px). */
  maxHeight?: number | string;
}

const interpolate = (template: string, values: Record<string, string | number>): string =>
  template.replace(/\{(\w+)\}/g, (match, key: string) => String(values[key] ?? match));

/** A prop-driven task list with separate pending and completed groups. */
export function TodoList({
  items,
  onItemsChange,
  loading = false,
  allowAdd = true,
  allowReorder = true,
  maxHeight = 320,
  labels,
}: Readonly<TodoListProps>): JSX.Element {
  const [internalItems, setInternalItems] = useState<TodoListTask[]>([]);
  const [newTask, setNewTask] = useState("");
  const [draggedId, setDraggedId] = useState<TodoListTask["todoId"] | null>(null);
  const [dragOverId, setDragOverId] = useState<TodoListTask["todoId"] | null>(null);
  const tasks = items ?? internalItems;

  const updateItems = useCallback((nextItems: TodoListTask[]) => {
    if (items === undefined) setInternalItems(nextItems);
    onItemsChange?.(nextItems);
  }, [items, onItemsChange]);

  const pendingTasks = useMemo(() => tasks.filter((task) => !task.isDone), [tasks]);
  const completedTasks = useMemo(() => tasks.filter((task) => task.isDone), [tasks]);

  const addTask = (): void => {
    const taskText = newTask.trim();
    if (!taskText) return;
    const id = typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `todo-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    updateItems([...tasks, { todoId: id, task: taskText, isDone: false }]);
    setNewTask("");
    toast.success(labels.taskAddedToast);
  };

  const handleAddKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
    if (event.key === "Enter") {
      event.preventDefault();
      addTask();
    }
  };

  const toggleTask = (todoId: TodoListTask["todoId"]): void => {
    updateItems(tasks.map((task) => task.todoId === todoId
      ? { ...task, isDone: !task.isDone }
      : task));
  };

  const deleteTask = (todoId: TodoListTask["todoId"]): void => {
    updateItems(tasks.filter((task) => task.todoId !== todoId));
    toast.success(labels.taskRemovedToast);
  };

  const handleDragStart = (event: DragEvent<HTMLLIElement>, todoId: TodoListTask["todoId"]): void => {
    setDraggedId(todoId);
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", String(todoId));
  };

  const handleDrop = (event: DragEvent<HTMLLIElement>, targetId: TodoListTask["todoId"]): void => {
    event.preventDefault();
    const sourceId = draggedId ?? event.dataTransfer.getData("text/plain");
    const sourceTask = tasks.find((task) => String(task.todoId) === String(sourceId));
    const targetTask = tasks.find((task) => task.todoId === targetId);
    if (!sourceTask || !targetTask || sourceTask.isDone !== targetTask.isDone || sourceId === targetId) {
      setDraggedId(null);
      setDragOverId(null);
      return;
    }

    const statusGroup = tasks.filter((task) => task.isDone === sourceTask.isDone);
    const sourceIndex = statusGroup.findIndex((task) => task.todoId === sourceTask.todoId);
    const targetIndex = statusGroup.findIndex((task) => task.todoId === targetId);
    const reorderedGroup = [...statusGroup];
    const [movedTask] = reorderedGroup.splice(sourceIndex, 1);
    reorderedGroup.splice(targetIndex, 0, movedTask);
    let nextIndex = 0;
    updateItems(tasks.map((task) => task.isDone === sourceTask.isDone ? reorderedGroup[nextIndex++] : task));
    setDraggedId(null);
    setDragOverId(null);
  };

  const renderTaskGroup = (groupTasks: TodoListTask[], isCompleted: boolean): JSX.Element | null => {
    if (groupTasks.length === 0) return null;
    const groupTitle = isCompleted ? labels.completedTitle : labels.pendingTitle;

    return (
      <AppCard className={styles.section} variant="outlined">
        <AppCardContent className={styles.sectionContent}>
          <AppBox className={styles.sectionHeader}>
            <OpsText kind="subheader" className={styles.sectionTitle}>{groupTitle}</OpsText>
            <AppChip
              size="small"
              label={groupTasks.length}
              className={isCompleted ? styles.completedCount : styles.pendingCount}
            />
          </AppBox>
          <AppDivider className={styles.divider} />
          <ul
            className={styles.list}
            aria-label={groupTitle}
            style={maxHeight != null ? { maxHeight } : undefined}
          >
            {groupTasks.map((task, index) => (
              <li
                key={task.todoId}
                className={`${styles.taskRow} ${isCompleted ? styles.taskCompleted : ""} ${draggedId === task.todoId ? styles.dragging : ""} ${dragOverId === task.todoId ? styles.dragOver : ""}`}
                draggable={allowReorder}
                onDragStart={(event) => handleDragStart(event, task.todoId)}
                onDragOver={(event) => {
                  event.preventDefault();
                  const sourceTask = tasks.find((item) => item.todoId === draggedId);
                  if (sourceTask && sourceTask.isDone === task.isDone) setDragOverId(task.todoId);
                }}
                onDrop={(event) => handleDrop(event, task.todoId)}
                onDragEnd={() => { setDraggedId(null); setDragOverId(null); }}
              >
                {allowReorder && (
                  <DragIndicatorIcon className={styles.dragHandle} aria-label={interpolate(labels.dragTaskTemplate, { task: task.task })} />
                )}
                <AppCheckbox
                  checked={task.isDone}
                  onChange={() => toggleTask(task.todoId)}
                  color="success"
                  icon={<RadioButtonUncheckedIcon />}
                  checkedIcon={<CheckCircleOutlineIcon />}
                  inputProps={{ "aria-label": interpolate(task.isDone ? labels.markPendingTemplate : labels.completeTaskTemplate, { task: task.task }) }}
                  className={styles.checkbox}
                />
                <OpsText kind="body" className={styles.taskText}>{task.task}</OpsText>
                <AppIconButton
                  size="small"
                  aria-label={interpolate(labels.deleteTaskTemplate, { task: task.task })}
                  onClick={() => deleteTask(task.todoId)}
                  className={styles.deleteButton}
                >
                  <DeleteOutlineIcon fontSize="small" />
                </AppIconButton>
                {index < groupTasks.length - 1 && <span className={styles.rowDivider} aria-hidden="true" />}
              </li>
            ))}
          </ul>
        </AppCardContent>
      </AppCard>
    );
  };

  return (
    <AppBox className={styles.todoList} aria-busy={loading}>
      <AppBox className={styles.heading}>
        <OpsText kind="heading" className={styles.title}>{labels.title}</OpsText>
        <OpsText kind="secondary" className={styles.summary}>
          {interpolate(labels.completedSummaryTemplate, {
            count: tasks.length,
            taskLabel: tasks.length === 1 ? labels.taskSingular : labels.taskPlural,
            completedCount: completedTasks.length,
          })}
        </OpsText>
      </AppBox>

      {allowAdd && (
        <AppCard className={styles.addCard} variant="outlined">
          <form
            className={styles.addForm}
            onSubmit={(event) => { event.preventDefault(); addTask(); }}
          >
            <AppTextField
              fullWidth
              value={newTask}
              onChange={(event) => setNewTask(event.target.value)}
              onKeyDown={handleAddKeyDown}
              placeholder={labels.placeholder}
              size="small"
              aria-label={labels.placeholder}
            />
            <AppButton
              type="submit"
              variant="contained"
              startIcon={<AddIcon />}
              disabled={!newTask.trim()}
              className={styles.addButton}
            >
              {labels.addButton}
            </AppButton>
          </form>
        </AppCard>
      )}

      {loading ? (
        <AppCard className={styles.loadingCard} variant="outlined">
          <AppCircularProgress size={26} color="success" />
          <OpsText kind="body">{labels.loadingMessage}</OpsText>
        </AppCard>
      ) : tasks.length === 0 ? (
        <AppCard className={styles.emptyCard} variant="outlined">
          <CheckCircleOutlineIcon className={styles.emptyIcon} />
          <OpsText kind="subheader">{labels.emptyTitle}</OpsText>
          <OpsText kind="secondary">{labels.emptyDescription}</OpsText>
        </AppCard>
      ) : (
        <AppBox className={styles.groups}>
          {renderTaskGroup(pendingTasks, false)}
          {renderTaskGroup(completedTasks, true)}
        </AppBox>
      )}
    </AppBox>
  );
}

export default TodoList;

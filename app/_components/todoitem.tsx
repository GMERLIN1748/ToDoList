"use client";
import { useEffect, useState } from "react";
import type { ITodo } from "../../types/iTodo";

function formatDueDate(dateStr?: string) {
  if (!dateStr) return null;
  const date = new Date(`${dateStr}T00:00:00`);
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function getDueStatus(todo: ITodo): "overdue" | "today" | "upcoming" | null {
  if (!todo.dueDate) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(`${todo.dueDate}T00:00:00`);
  if (due.getTime() === today.getTime()) return "today";
  if (due.getTime() < today.getTime()) return todo.isCompleted ? null : "overdue";
  return "upcoming";
}

export default function TodoItem({
  todo,
  isEditing,
  onToggle,
  onDelete,
  onStartEdit,
  onCancelEdit,
  onSaveEdit,
}: {
  todo: ITodo;
  isEditing: boolean;
  onToggle: (isCompleted: boolean) => void;
  onDelete: () => void;
  onStartEdit: () => void;
  onCancelEdit: () => void;
  onSaveEdit: (value: string, dueDate: string) => void;
}) {
  const [isCompleted, setIsCompleted] = useState(todo.isCompleted);
  const [draftValue, setDraftValue] = useState(todo.value);
  const [draftDueDate, setDraftDueDate] = useState(todo.dueDate ?? "");

  useEffect(() => setIsCompleted(todo.isCompleted), [todo.isCompleted]);

  useEffect(() => {
    if (isEditing) {
      setDraftValue(todo.value);
      setDraftDueDate(todo.dueDate ?? "");
    }
  }, [isEditing, todo.value, todo.dueDate]);

  const toggle = () => {
    const next = !isCompleted;
    setIsCompleted(next);
    onToggle(next);
  };

  const dueStatus = getDueStatus(todo);
  const dueLabel = formatDueDate(todo.dueDate);

  // edit mode
  if (isEditing) {
    return (
      <div className="flex w-full flex-col gap-3 py-4">
        <input
          autoFocus
          type="text"
          value={draftValue}
          onChange={(e) => setDraftValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && draftValue.trim()) onSaveEdit(draftValue.trim(), draftDueDate);
            if (e.key === "Escape") onCancelEdit();
          }}
          className="w-full border-b bg-transparent pb-2 text-[15px] outline-none"
          style={{ color: "var(--color-ink)", borderColor: "var(--color-accent)" }}
        />
        <div className="flex items-center justify-between gap-3">
          <input
            type="date"
            value={draftDueDate}
            onChange={(e) => setDraftDueDate(e.target.value)}
            aria-label="Due date"
            className="bg-transparent text-xs outline-none [color-scheme:dark]"
            style={{ color: "var(--color-muted)" }}
          />
          <div className="flex items-center gap-4 text-xs font-medium uppercase tracking-wider">
            <button
              onClick={onCancelEdit}
              className="transition-opacity hover:opacity-70"
              style={{ color: "var(--color-muted)" }}
            >
              Cancel
            </button>
            <button
              onClick={() => draftValue.trim() && onSaveEdit(draftValue.trim(), draftDueDate)}
              className="transition-opacity hover:opacity-70"
              style={{ color: "var(--color-accent)" }}
            >
              Save
            </button>
          </div>
        </div>
      </div>
    );
  }

  // display mode
  return (
    <div
      className="group flex w-full items-start gap-4 py-4 transition-opacity duration-300"
      style={{ opacity: isCompleted ? 0.55 : 1 }}
    >
      <button
        type="button"
        onClick={toggle}
        aria-pressed={isCompleted}
        aria-label={isCompleted ? "Mark as not done" : "Mark as done"}
        className="relative mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
        style={{
          borderColor: isCompleted ? "var(--color-accent)" : "var(--color-divider)",
          backgroundColor: isCompleted ? "var(--color-accent)" : "transparent",
        }}
      >
        <svg
          viewBox="0 0 16 16"
          className="h-2.5 w-2.5"
          style={{
            opacity: isCompleted ? 1 : 0,
            animation: isCompleted ? "check-pop 280ms ease-out" : "none",
          }}
        >
          <path
            d="M3 8.5L6.5 12L13 4.5"
            fill="none"
            stroke="white"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      <div className="min-w-0 flex-1">
        <span
          className="relative block text-[15px] leading-snug transition-colors duration-300"
          style={{ color: isCompleted ? "var(--color-muted)" : "var(--color-ink)" }}
        >
          {todo.value}
          <span
            className="absolute left-0 top-1/2 h-px -translate-y-1/2"
            style={{
              width: isCompleted ? "100%" : "0%",
              backgroundColor: "var(--color-muted)",
              animation: isCompleted ? "draw-strike 320ms ease-out" : "none",
            }}
          />
        </span>
        {dueLabel && (
          <span
            className="mt-1 inline-block text-xs font-medium"
            style={{
              color:
                dueStatus === "overdue"
                  ? "var(--color-warning)"
                  : dueStatus === "today"
                    ? "var(--color-accent)"
                    : "var(--color-muted)",
            }}
          >
            {dueStatus === "overdue" ? "Overdue · " : dueStatus === "today" ? "Today · " : ""}
            {dueLabel}
          </span>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          onClick={onStartEdit}
          aria-label="Edit task"
          className="rounded-lg p-2 transition-colors hover:bg-white/10"
          style={{ color: "var(--color-ink)" }}
        >
          <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
            <path
              d="M14.5 3.5L16.5 5.5L6.5 15.5L4 16L4.5 13.5L14.5 3.5Z"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </svg>
        </button>
        <button
          type="button"
          onClick={onDelete}
          aria-label="Delete task"
          className="rounded-lg p-2 transition-colors hover:bg-white/10"
          style={{ color: "var(--color-ink)" }}
        >
          <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
            <path
              d="M5 6H15M8.5 6V4.5H11.5V6M6.5 6L7 16H13L13.5 6"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}
"use client";
import { useEffect, useState } from "react";
//import component
import TodoItem from "./_components/todoitem";
import type { ITodo } from "../types/iTodo";

type Filter = "all" | "active" | "done";

const generateId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;

export default function Home() {
  const [inputValue, setInputValue] = useState("");
  const [inputDueDate, setInputDueDate] = useState("");
  const [todos, setTodos] = useState<ITodo[] | null>(null);
  const [today, setToday] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [editingId, setEditingId] = useState<string | null>(null);

  const saveTodosToLocalStorage = (next: ITodo[]) => {
    localStorage.setItem("todo_datastorage", JSON.stringify(next));
  };

  const loadTodosFromLocalStorage = () => {
    const savedTodos = localStorage.getItem("todo_datastorage");
    if (savedTodos) {
      const parsed = JSON.parse(savedTodos) as ITodo[];
      // migrate any legacy entries saved without an id
      const migrated = parsed.map((t) => ({ ...t, id: t.id ?? generateId() }));
      setTodos(migrated);
    } else {
      setTodos([]);
    }
  };

  useEffect(() => {
    if (todos === null) {
      loadTodosFromLocalStorage();
    }
  }, [todos]);

  useEffect(() => {
    // formatted on the client only, avoids server/client date mismatch
    setToday(
      new Date().toLocaleDateString(undefined, {
        weekday: "long",
        month: "long",
        day: "numeric",
      })
    );
  }, []);

  const addTodo = () => {
    if (inputValue.trim() === "") return;
    const newTodo: ITodo = {
      id: generateId(),
      value: inputValue.trim(),
      isCompleted: false,
      dueDate: inputDueDate || undefined,
    };
    const updated = todos ? [...todos, newTodo] : [newTodo];
    setTodos(updated);
    saveTodosToLocalStorage(updated);
    setInputValue("");
    setInputDueDate("");
  };

  const toggleTodo = (id: string, isCompleted: boolean) => {
    if (!todos) return;
    const updated = todos.map((t) => (t.id === id ? { ...t, isCompleted } : t));
    setTodos(updated);
    saveTodosToLocalStorage(updated);
  };

  const deleteTodo = (id: string) => {
    if (!todos) return;
    const updated = todos.filter((t) => t.id !== id);
    setTodos(updated);
    saveTodosToLocalStorage(updated);
    if (editingId === id) setEditingId(null);
  };

  const saveEditTodo = (id: string, value: string, dueDate: string) => {
    if (!todos) return;
    const updated = todos.map((t) => (t.id === id ? { ...t, value, dueDate: dueDate || undefined } : t));
    setTodos(updated);
    saveTodosToLocalStorage(updated);
    setEditingId(null);
  };

  const total = todos?.length ?? 0;
  const doneCount = todos?.filter((t) => t.isCompleted).length ?? 0;
  const activeCount = total - doneCount;

  const filteredTodos = (todos ?? []).filter((t) => {
    if (filter === "active") return !t.isCompleted;
    if (filter === "done") return t.isCompleted;
    return true;
  });

  const emptyMessage =
    total === 0
      ? "Nothing yet. Add your first task above."
      : filter === "done"
        ? "No completed tasks yet."
        : filter === "active"
          ? "Nothing pending — nice work."
          : "Nothing yet. Add your first task above.";

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6 py-24">
      <div
        className="w-full max-w-lg rounded-3xl border p-8 shadow-2xl backdrop-blur-xl sm:p-10"
        style={{
          backgroundColor: "var(--color-surface)",
          borderColor: "var(--color-divider)",
        }}
      >
        {/* eyebrow */}
        <p
          className="mb-2 h-4 text-xs font-medium uppercase tracking-[0.2em]"
          style={{ color: "var(--color-muted)" }}
        >
          {today}
        </p>

        {/* headline */}
        <h1
          className="mb-8 text-4xl italic"
          style={{ fontFamily: "var(--font-display)", color: "var(--color-ink)" }}
        >
          Todo List
        </h1>

        {/* input */}
        <div
          className="mb-6 flex flex-wrap items-center gap-3 border-b pb-3"
          style={{ borderColor: "var(--color-divider)" }}
        >
          <input
            type="text"
            placeholder="Add a task"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addTodo()}
            className="min-w-[10rem] flex-1 bg-transparent text-[15px] outline-none placeholder:text-[color:var(--color-muted)]"
            style={{ color: "var(--color-ink)" }}
          />
          <input
            type="date"
            value={inputDueDate}
            onChange={(e) => setInputDueDate(e.target.value)}
            aria-label="Due date"
            className="shrink-0 bg-transparent text-xs outline-none [color-scheme:dark]"
            style={{ color: "var(--color-muted)" }}
          />
          <button
            onClick={addTodo}
            className="shrink-0 text-xs font-medium uppercase tracking-wider transition-opacity hover:opacity-60"
            style={{ color: "var(--color-accent)" }}
          >
            Add
          </button>
        </div>

        {/* status filter tabs */}
        {total > 0 && (
          <div className="mb-2 flex items-center gap-5 text-xs font-medium uppercase tracking-wider">
            {(
              [
                ["all", `All ${total}`],
                ["active", `To do ${activeCount}`],
                ["done", `Done ${doneCount}`],
              ] as [Filter, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                onClick={() => setFilter(key)}
                className="relative pb-2 transition-colors"
                style={{ color: filter === key ? "var(--color-ink)" : "var(--color-muted)" }}
              >
                {label}
                {filter === key && (
                  <span
                    className="absolute -bottom-px left-0 h-px w-full"
                    style={{ backgroundColor: "var(--color-accent)" }}
                  />
                )}
              </button>
            ))}
          </div>
        )}

        {/* list */}
        <div>
          {todos === null && (
            <p className="py-8 text-sm" style={{ color: "var(--color-muted)" }}>
              Loading…
            </p>
          )}
          {todos !== null && filteredTodos.length === 0 && (
            <p className="py-8 text-sm italic" style={{ color: "var(--color-muted)" }}>
              {emptyMessage}
            </p>
          )}
          {filteredTodos.map((todo) => (
            <div key={todo.id} className="border-b last:border-b-0" style={{ borderColor: "var(--color-divider)" }}>
              <TodoItem
                todo={todo}
                isEditing={editingId === todo.id}
                onToggle={(done) => toggleTodo(todo.id, done)}
                onDelete={() => deleteTodo(todo.id)}
                onStartEdit={() => setEditingId(todo.id)}
                onCancelEdit={() => setEditingId(null)}
                onSaveEdit={(value, dueDate) => saveEditTodo(todo.id, value, dueDate)}
              />
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
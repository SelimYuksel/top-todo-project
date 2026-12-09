import { PRIORITIES } from "../models/Todo.js";

const priorityRank = (todo) => PRIORITIES.length - 1 - PRIORITIES.indexOf(todo.priority);
const dueRank = (todo) => todo.dueDate || "9999-12-31"; // no due date → last

const byPriority = (a, b) => priorityRank(a) - priorityRank(b);
const byDueDate = (a, b) => dueRank(a).localeCompare(dueRank(b));
const byTitle = (a, b) => a.title.localeCompare(b.title, undefined, { sensitivity: "base" });

const COMPARATORS = {
  priority: (a, b) => byPriority(a, b) || byDueDate(a, b),
  dueDate: (a, b) => byDueDate(a, b) || byPriority(a, b),
  title: byTitle,
  created: () => 0, // keep insertion order
};

export const SORT_OPTIONS = [
  { value: "priority", label: "Priority" },
  { value: "dueDate", label: "Due date" },
  { value: "title", label: "Title" },
  { value: "created", label: "Date added" },
];

export const DEFAULT_SORT = "priority";

export const isValidSort = (mode) => Object.hasOwn(COMPARATORS, mode);

// Returns a new sorted array; the original order is left untouched.
export default function sortTodos(todos, mode = DEFAULT_SORT) {
  const compare = COMPARATORS[mode] || COMPARATORS[DEFAULT_SORT];
  return [...todos].sort(compare);
}

# Todo List

A todo list app built for [The Odin Project](https://www.theodinproject.com/lessons/node-path-javascript-todo-list).

- Todos (title, description, due date, priority, notes, checklist) grouped into projects
- A "Default" project that always exists
- Click a todo to view or edit it, move it between projects, or delete it
- Data saved to `localStorage`

## Scripts

```bash
npm install
npm run dev      # dev server at http://localhost:8080
npm run build    # production build into dist/
npm run deploy   # build, then publish dist/ to the gh-pages branch
```

`dist/` is not tracked on `main`; the [gh-pages](https://www.npmjs.com/package/gh-pages) package publishes it straight to the `gh-pages` branch.

## Structure

| Folder | Role |
| --- | --- |
| `src/models` | `Todo` and `Project` classes |
| `src/logic` | `TodoApp`: app state and rules, with no DOM code |
| `src/storage` | `localStorage` save/load, safe when data is missing or corrupt |
| `src/ui` | DOM rendering and event handling |
| `src/utils` | date-fns helpers |

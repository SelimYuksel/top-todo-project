import "./styles.css";
import TodoApp from "./logic/TodoApp.js";
import localStorageService from "./storage/localStorageService.js";
import UIController from "./ui/UIController.js";
import preferences from "./storage/preferences.js";

// Load saved data if it exists; otherwise start fresh with an empty Default project.
function loadApp(storage) {
  const saved = storage.load();
  return saved ? TodoApp.fromJSON(saved, storage) : new TodoApp(storage);
}

const app = loadApp(localStorageService);
new UIController(app, preferences).render();

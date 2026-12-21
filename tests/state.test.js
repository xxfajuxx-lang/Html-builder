import test from "node:test";
import assert from "node:assert/strict";
import { state, page, createElement, snapshot, restoreHistory } from "../src/state.js";

test("new project has one start page", () => {
  assert.equal(state.project.pages.length, 1);
  assert.equal(page().name, "Startseite");
});

test("element factory creates stable editor fields", () => {
  const element = createElement("button");
  assert.equal(element.type, "button");
  assert.equal(typeof element.id, "string");
  assert.equal(element.locked, false);
  assert.equal(element.width > 0, true);
});

test("history restores an earlier project snapshot", () => {
  const original = JSON.stringify(state.project);
  state.project = { name: "Test A", pages: [{ id: "p1", name: "Startseite", elements: [] }], activePageId: "p1", version: 1 };
  state.history = [];
  state.historyIndex = -1;
  snapshot();
  state.project.name = "Test B";
  snapshot();
  assert.equal(restoreHistory(0), true);
  assert.equal(state.project.name, "Test A");
  state.project = JSON.parse(original);
  state.history = [];
  state.historyIndex = -1;
});

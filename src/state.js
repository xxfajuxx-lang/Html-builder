export const state = {
  project: { name: "Unbenanntes Projekt", pages: [{ id: "page-home", name: "Startseite", elements: [] }], activePageId: "page-home", version: 1, rawHtml: null, backgroundImage: "", backgroundSize: "cover" },
  selectedId: null, propertyTab: "general", assetTarget: "element", activeTab: "basic", codeView: "html", zoom: 1, grid: true, history: [], historyIndex: -1
};
export const page = () => state.project.pages.find(p => p.id === state.project.activePageId) || state.project.pages[0];
export const selected = () => page().elements.find(e => e.id === state.selectedId) || null;
export const uid = () => "el-" + Math.random().toString(36).slice(2, 10);
export function snapshot() {
  const value = JSON.stringify(state.project);
  if (state.history[state.historyIndex] === value) return;
  state.history = state.history.slice(0, state.historyIndex + 1);
  state.history.push(value);
  if (state.history.length > 80) state.history.shift();
  state.historyIndex = state.history.length - 1;
}
export function restoreHistory(index) {
  if (index < 0 || index >= state.history.length) return false;
  state.historyIndex = index;
  state.project = JSON.parse(state.history[index]);
  state.selectedId = null;
  return true;
}
export function createElement(type) {
  const presets = {
    heading: { label: "Überschrift", text: "Deine Überschrift", width: 340, height: 58, fontSize: 32, color: "#202735", background: "transparent" },
    text: { label: "Text", text: "Hier steht dein Text. Klicke, um ihn zu bearbeiten.", width: 300, height: 70, fontSize: 16, color: "#4b5565", background: "transparent" },
    button: { label: "Button", text: "Button", width: 140, height: 42, fontSize: 14, color: "#ffffff", background: "#2869d8", radius: 7 },
    box: { label: "Container", text: "", width: 260, height: 150, fontSize: 14, color: "#344054", background: "#edf2f8", radius: 8 },
    image: { label: "Bild", text: "Bild auswählen", width: 220, height: 140, fontSize: 13, color: "#64748b", background: "#e8edf4" },
    webview: { label: "Webviewer", text: "https://example.com", width: 420, height: 280, fontSize: 13, color: "#344054", background: "#ffffff", radius: 8 },
    input: { label: "Eingabefeld", text: "Text eingeben …", width: 220, height: 40, fontSize: 13, color: "#344054", background: "#ffffff", radius: 5 },
    divider: { label: "Trennlinie", text: "", width: 300, height: 2, fontSize: 1, color: "#cbd5e1", background: "#cbd5e1" },
    card: { label: "Karte", text: "Kartentitel\nEine kurze Beschreibung für deine Karte.", width: 280, height: 160, fontSize: 16, color: "#334155", background: "#f1f5f9", radius: 10 }
  };
  const p = presets[type] || presets.text;
  return { id: uid(), type, name: p.label, x: 70, y: 65, ...p, locked: false, opacity: 1, rotation: 0, command: { type: "none", value: "" } };
}
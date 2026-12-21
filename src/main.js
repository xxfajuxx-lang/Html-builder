import { state, page, selected, createElement, snapshot, restoreHistory } from "./state.js";
import { renderAll, renderCanvas } from "./render.js";
import { runCommand } from "./commands.js";
const $=id=>document.getElementById(id);let drag=null,toastTimer;
function notify(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove("show"),2200);$("codeStatus").textContent=msg}
function changed(){snapshot();try{localStorage.setItem("html-studio-autosave",JSON.stringify(state.project));$("saveState").textContent="Automatisch lokal gesichert"}catch{$("saveState").textContent="Änderungen noch nicht lokal gesichert"}renderAll()}
function add(type){const el=createElement(type);page().elements.push(el);state.selectedId=el.id;changed();notify(el.name+" hinzugefügt.")}
const catalog={basic:[["heading","T Überschrift"],["text","≡ Text"],["button","▣ Button"],["input","⌁ Eingabefeld"],["divider","― Trennlinie"],["card","▤ Karte"]],layout:[["box","□ Container"],["card","▤ Karte"],["divider","― Trennlinie"]],media:[["image","▧ Bild"],["webview","▣ Webviewer"]]};
function library(){const q=$("elementSearch").value.toLowerCase(),items=catalog[state.activeTab]||catalog.basic;$("elementLibrary").innerHTML="";items.filter(x=>x[1].toLowerCase().includes(q)).forEach(([type,label])=>{const b=document.createElement("button");b.className="element-card";b.innerHTML='<span class="element-icon">'+label.slice(0,1)+'</span><span></span>';b.querySelector("span:last-child").textContent=label.slice(2);b.onclick=()=>add(type);$("elementLibrary").append(b)})}
function point(e){const r=$("designCanvas").getBoundingClientRect();return{x:(e.clientX-r.left)/state.zoom,y:(e.clientY-r.top)/state.zoom}}
$("elementLibrary").addEventListener("click",()=>{});$("elementSearch").oninput=library;
document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>{document.querySelectorAll(".tab").forEach(x=>x.classList.remove("active"));b.classList.add("active");state.activeTab=b.dataset.tab;library()});
$("designCanvas").addEventListener("pointerdown",e=>{const node=e.target.closest(".design-item");if(!node){state.selectedId=null;renderAll();return}const el=page().elements.find(x=>x.id===node.dataset.id);state.selectedId=el.id;renderAll();if(el.locked)return;const p=point(e);drag={el,startX:p.x,startY:p.y,x:el.x,y:el.y,resize:e.target.classList.contains("resize-handle")};$("designCanvas").setPointerCapture(e.pointerId)});
$("designCanvas").addEventListener("pointermove",e=>{if(!drag)return;const p=point(e),dx=p.x-drag.startX,dy=p.y-drag.startY;if(drag.resize){drag.el.width=Math.max(30,drag.el.width+dx);drag.el.height=Math.max(20,drag.el.height+dy);drag.startX=p.x;drag.startY=p.y}else{drag.el.x=Math.max(0,drag.x+dx);drag.el.y=Math.max(0,drag.y+dy)}renderCanvas()});
window.addEventListener("pointerup",()=>{if(drag){drag=null;changed()}});

window.addEventListener("keydown",e=>{
  const mod=e.ctrlKey||e.metaKey;
  if(mod&&e.key.toLowerCase()==="s"){e.preventDefault();$("saveBtn").click()}
  if(mod&&e.key.toLowerCase()==="z"){e.preventDefault();$("undoBtn").click()}
  if(mod&&(e.key.toLowerCase()==="y"||(e.shiftKey&&e.key.toLowerCase()==="z"))){e.preventDefault();$("redoBtn").click()}
  if(mod&&e.key.toLowerCase()==="d"&&selected()){e.preventDefault();const copy=JSON.parse(JSON.stringify(selected()));copy.id="el-"+Math.random().toString(36).slice(2,10);copy.name=copy.name+" Kopie";copy.x+=24;copy.y+=24;page().elements.push(copy);state.selectedId=copy.id;changed();notify("Element dupliziert.")}
  if((e.key==="Delete"||e.key==="Backspace")&&selected()&&!["INPUT","TEXTAREA"].includes(document.activeElement.tagName)){e.preventDefault();page().elements=page().elements.filter(x=>x.id!==state.selectedId);state.selectedId=null;changed();notify("Element gelöscht.")}
});

$("undoBtn").onclick=()=>{if(restoreHistory(state.historyIndex-1))changed();else notify("Nichts zum Rückgängigmachen.")};
$("redoBtn").onclick=()=>{if(restoreHistory(state.historyIndex+1))changed();else notify("Nichts zum Wiederholen.")};
$("gridBtn").onclick=()=>{state.grid=!state.grid;$("gridBtn").classList.toggle("active",state.grid);renderCanvas()};
$("backgroundBtn").onclick=()=>{state.selectedId=null;renderAll();state.assetTarget="background";$("assetFile").click()};
$("assetFile").onchange=e=>{const file=e.target.files[0];if(!file)return;if(!file.type.startsWith("image/")){notify("Bitte eine Bilddatei auswählen.");e.target.value="";return;}if(file.size>4*1024*1024){notify("Das Bild ist zu groß. Bitte maximal 4 MB verwenden.");e.target.value="";return;}const reader=new FileReader();reader.onload=()=>{if(state.assetTarget==="background"){state.project.backgroundImage=reader.result;state.project.backgroundSize=state.project.backgroundSize||"cover";notify("Hintergrundbild übernommen.");}else{const el=selected();if(el&&el.type==="image"){el.src=reader.result;el.objectFit=el.objectFit||"cover";notify("Bild eingefügt.");}else notify("Bitte zuerst ein Bildelement auswählen.");}changed();};reader.onerror=()=>notify("Das Bild konnte nicht gelesen werden.");reader.readAsDataURL(file);e.target.value="";};
$("zoomIn").onclick=()=>{state.zoom=Math.min(1.5,state.zoom+.1);renderCanvas()};$("zoomOut").onclick=()=>{state.zoom=Math.max(.5,state.zoom-.1);renderCanvas()};$("fitBtn").onclick=()=>{state.zoom=1;renderCanvas()};
$("projectName").onchange=e=>{state.project.name=e.target.value;changed();notify("Projektname gespeichert.")};
$("saveBtn").onclick=()=>{const blob=new Blob([JSON.stringify(state.project,null,2)],{type:"application/json"}),a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=(state.project.name||"html-studio").replace(/[^a-z0-9-_]/gi,"-")+".htmlstudio.json";a.click();URL.revokeObjectURL(a.href);$("saveState").textContent="Projektdatei heruntergeladen";notify("Projekt gespeichert.")};
$("openBtn").onclick=()=>$("projectFile").click();
$("projectFile").onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const data=JSON.parse(await f.text());if(!Array.isArray(data.pages))throw Error("Ungültiges Projektformat");state.project=data;state.selectedId=null;$("projectName").value=data.name||"Projekt";changed();notify("Projekt geöffnet und lokal gesichert.")}catch(err){notify("Datei konnte nicht geöffnet werden: "+err.message)}e.target.value=""};
$("newBtn").onclick=()=>{if(!confirm("Neues Projekt erstellen? Nicht gespeicherte Änderungen gehen verloren."))return;state.project={name:"Neues Projekt",pages:[{id:"page-home",name:"Startseite",elements:[]}],activePageId:"page-home",version:1,backgroundImage:"",backgroundSize:"cover"};state.selectedId=null;$("projectName").value=state.project.name;changed();notify("Neues Projekt erstellt.")};
$("exportBtn").onclick=()=>{
  const previousView=state.codeView;
  state.codeView="html";
  renderAll();
  const html=$("codeEditor").value;
  download(html,"index.html","text/html");
  state.codeView=previousView;
  renderAll();
  notify("HTML-Datei mit Bildern, Hintergrund und Button-Aktionen exportiert.");
};
function download(content,name,type){const a=document.createElement("a"),url=URL.createObjectURL(new Blob([content],{type}));a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
document.querySelectorAll(".bottom-tab").forEach(b=>b.onclick=()=>{document.querySelectorAll(".bottom-tab").forEach(x=>x.classList.remove("active"));b.classList.add("active");state.codeView=b.dataset.view;$("codePane").classList.toggle("hidden",state.codeView==="preview"||state.codeView==="console");$("livePreview").style.display=state.codeView==="preview"?"block":"none";$("consolePane").classList.toggle("hidden",state.codeView!=="console");renderAll();if(state.codeView==="preview")$("livePreview").srcdoc=$("codeEditor").value});
$("previewBtn").onclick=()=>{state.codeView="preview";document.querySelector('[data-view="preview"]').click()};
$("toggleBottom").onclick=()=>{$("bottomPanel").style.height=$("bottomPanel").style.height==="38px"?"205px":"38px"};
$("codeEditor").addEventListener("keydown",e=>{if(e.key==="Enter"&&e.shiftKey){e.preventDefault();const line=e.target.value.slice(0,e.target.selectionStart).split("\n").pop();if(line.trim().startsWith("/")){runCommand(line,notify);changed()}}});
try{const saved=localStorage.getItem("html-studio-autosave");if(saved){const recovered=JSON.parse(saved);if(Array.isArray(recovered.pages)){state.project=recovered;$("projectName").value=recovered.name||"Wiederhergestelltes Projekt";notify("Lokale automatische Sicherung wiederhergestellt.")}}}catch{}$("projectName").value=state.project.name;snapshot();library();renderAll();
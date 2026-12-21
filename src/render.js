import { state, page, selected } from "./state.js";
const $ = id => document.getElementById(id);
export function renderAll() { renderCanvas(); renderLayers(); renderProperties(); renderCode(); }
export function renderCanvas() {
  const canvas = $("designCanvas"); canvas.innerHTML = "";
  canvas.classList.toggle("grid-on", state.grid);
  canvas.style.transform = "scale(" + state.zoom + ")";
  $("zoomValue").textContent = Math.round(state.zoom * 100) + "%";
  $("canvasPageName").textContent = page().name;
  page().elements.forEach(el => {
    const node = document.createElement("div"); node.className = "design-item" + (el.id === state.selectedId ? " selected" : "") + (el.locked ? " locked" : "");
    node.dataset.id = el.id; Object.assign(node.style,{left:el.x+"px",top:el.y+"px",width:el.width+"px",height:el.height+"px",fontSize:el.fontSize+"px",color:el.color,background:el.background,borderRadius:(el.radius||0)+"px",opacity:el.opacity,transform:"rotate("+(el.rotation||0)+"deg)"});
    if (el.type === "image" && el.src) { const img=document.createElement("img");img.src=el.src;img.alt=el.name;img.style.cssText="width:100%;height:100%;object-fit:cover;pointer-events:none";node.append(img); }
    else if (el.type === "input") { const input=document.createElement("input");input.placeholder=el.text;input.style.cssText="width:90%;padding:7px;border:1px solid #cbd5e1;border-radius:4px;background:transparent;color:inherit";node.append(input); }
    else if (el.type === "button") { const b=document.createElement("button");b.textContent=el.text;b.style.cssText="width:100%;height:100%;background:transparent;border:0;color:inherit;font:inherit";node.append(b); }
    else { node.textContent=el.text; node.style.whiteSpace="pre-wrap"; node.style.textAlign=el.type==="heading"?"left":"center"; }
    const handle=document.createElement("i");handle.className="resize-handle";node.append(handle);canvas.append(node);
  });
  $("selectionStatus").textContent = selected() ? selected().name + " ausgewählt" : "Kein Element ausgewählt";
}
export function renderLayers() {
  const list=$("layersList");list.innerHTML="";const elements=[...page().elements].reverse();
  $("layerCount").textContent=elements.length+" Elemente";
  elements.forEach(el=>{const row=document.createElement("div");row.className="layer-row"+(el.id===state.selectedId?" active":"");row.innerHTML='<span>▧</span><span class="layer-name"></span><button title="Sperren">'+(el.locked?"🔒":"·")+'</button>';row.querySelector(".layer-name").textContent=el.name;row.addEventListener("click",e=>{if(e.target.tagName==="BUTTON")return;state.selectedId=el.id;renderAll()});row.querySelector("button").onclick=e=>{e.stopPropagation();el.locked=!el.locked;renderAll()};list.append(row)});
}
export function renderProperties() {
  const host=$("properties"),el=selected();$("propertySubtitle").textContent=el?el.name:"Kein Element ausgewählt";
  if(!el){host.innerHTML='<div class="empty-state"><span>◫</span><b>Element auswählen</b><p>Wähle ein Element auf der Arbeitsfläche oder in den Ebenen aus, um seine Eigenschaften zu bearbeiten.</p></div>';return}
  host.innerHTML='<div class="property-group"><h4>Inhalt</h4><div class="field"><label>Name</label><input data-prop="name"></div><div class="field"><label>Text</label><input data-prop="text"></div></div><div class="property-group"><h4>Position & Größe</h4><div class="field"><label>X / Y</label><input data-prop="x" type="number"><input data-prop="y" type="number"></div><div class="field"><label>Breite</label><input data-prop="width" type="number"></div><div class="field"><label>Höhe</label><input data-prop="height" type="number"></div><div class="field"><label>Drehung</label><input data-prop="rotation" type="number"></div></div><div class="property-group"><h4>Darstellung</h4><div class="field"><label>Textfarbe</label><input data-prop="color" type="color"></div><div class="field"><label>Hintergrund</label><input data-prop="background" type="text"></div><div class="field"><label>Schriftgröße</label><input data-prop="fontSize" type="number"></div><div class="field"><label>Deckkraft</label><input data-prop="opacity" type="number" min="0" max="1" step=".1"></div><div class="field"><label>Ecken</label><input data-prop="radius" type="number"></div></div><div class="property-group"><button id="deleteSelected">Element löschen</button></div>';
  host.querySelectorAll("[data-prop]").forEach(input=>{const key=input.dataset.prop;input.value=el[key]??"";input.addEventListener("change",()=>{const v=input.type==="number"?Number(input.value):input.value;el[key]=v;try{localStorage.setItem("html-studio-autosave",JSON.stringify(state.project))}catch{};renderAll()})});
  $("deleteSelected").onclick=()=>{page().elements=page().elements.filter(x=>x.id!==el.id);state.selectedId=null;renderAll()};
}
export function renderCode() {
  const p=page();let html=p.elements.map(el=>{const tag=el.type==="heading"?"h2":el.type==="button"?"button":el.type==="input"?"input":el.type==="image"?"img":"div";const content=tag==="input"||tag==="img"?"":el.text;return '<'+tag+' style="position:absolute;left:'+el.x+'px;top:'+el.y+'px;width:'+el.width+'px;height:'+el.height+'px;color:'+el.color+';background:'+el.background+';font-size:'+el.fontSize+'px;border-radius:'+(el.radius||0)+'px">'+content+'</'+tag+'>';}).join("\n");
  $("codeEditor").value=state.codeView==="html"?'<!doctype html>\n<html lang="de">\n<head><meta charset="utf-8"><title>'+state.project.name+'</title></head>\n<body>\n<div style="position:relative;width:960px;height:600px">\n'+html+'\n</div>\n</body>\n</html>':state.codeView==="css"?"/* CSS für dein Projekt */\n.design-canvas { background: white; }":state.codeView==="js"?"// JavaScript für dein Projekt\nconsole.log('HTML Studio Projekt geladen');":"";
}
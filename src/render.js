import { state, page, selected, snapshot } from "./state.js";
const $ = id => document.getElementById(id);
function persistProject(){snapshot();try{localStorage.setItem("html-studio-autosave",JSON.stringify(state.project));const status=$("saveState");if(status)status.textContent="Automatisch lokal gesichert";}catch{const status=$("saveState");if(status)status.textContent="Speicher voll – bitte Projektdatei exportieren";}}
export function renderAll() { renderCanvas(); renderLayers(); renderProperties(); renderCode(); }
export function renderCanvas() {
  const canvas = $("designCanvas"); canvas.innerHTML = "";
  canvas.classList.toggle("grid-on", state.grid);
  const backgroundLayers=[];
  if(state.grid) backgroundLayers.push("linear-gradient(#e9edf455 1px,transparent 1px)","linear-gradient(90deg,#e9edf455 1px,transparent 1px)");
  if(state.project.backgroundImage) backgroundLayers.push('url("'+state.project.backgroundImage+'")');
  canvas.style.backgroundImage=backgroundLayers.length?backgroundLayers.join(", "):"none";
  canvas.style.backgroundSize=(state.grid?"20px 20px, 20px 20px"+(state.project.backgroundImage?", ":""):"")+(state.project.backgroundImage?(state.project.backgroundSize||"cover"):"");
  canvas.style.backgroundPosition=state.grid?"left top, left top, center":"center";
  canvas.style.backgroundRepeat=state.grid?"repeat, repeat, no-repeat":"no-repeat";
  canvas.style.transform = "scale(" + state.zoom + ")";
  $("zoomValue").textContent = Math.round(state.zoom * 100) + "%";
  $("canvasPageName").textContent = page().name;
  page().elements.forEach(el => {
    const node = document.createElement("div"); node.className = "design-item" + (el.id === state.selectedId ? " selected" : "") + (el.locked ? " locked" : "");
    node.dataset.id = el.id; Object.assign(node.style,{left:el.x+"px",top:el.y+"px",width:el.width+"px",height:el.height+"px",fontSize:el.fontSize+"px",color:el.color,background:el.background,borderRadius:(el.radius||0)+"px",opacity:el.opacity,transform:"rotate("+(el.rotation||0)+"deg)"});
    if (el.type === "image" && el.src) { const img=document.createElement("img");img.src=el.src;img.alt=el.name;img.style.cssText="width:100%;height:100%;object-fit:"+(el.objectFit||"cover")+";pointer-events:none";node.append(img); }
    else if (el.type === "webview") { const frame=document.createElement("iframe");const address=el.url||el.text||"";frame.src=/^https?:\/\//i.test(address)?address:"about:blank";frame.title=el.name||"Webviewer";frame.setAttribute("sandbox","allow-scripts allow-forms allow-popups");frame.style.cssText="width:100%;height:100%;border:0;pointer-events:none;background:#fff";node.append(frame); }
    else if (el.type === "input") { const input=document.createElement("input");input.placeholder=el.text;input.style.cssText="width:90%;padding:7px;border:1px solid #cbd5e1;border-radius:4px;background:transparent;color:inherit";node.append(input); }
    else if (el.type === "button") { const b=document.createElement("button");b.textContent=el.text;b.style.cssText="width:100%;height:100%;background:transparent;border:0;color:inherit;font:inherit";node.append(b); }
    else { node.textContent=el.text; node.style.whiteSpace="pre-wrap"; node.style.textAlign=el.type==="heading"?"left":"center"; }
    const handle=document.createElement("i");handle.className="resize-handle";node.append(handle);canvas.append(node);
  });
  if(page().elements.length===0){
    const welcome=document.createElement("div");welcome.className="canvas-welcome";
    welcome.innerHTML='<div class="welcome-mark">H</div><h2>Was möchtest du erstellen?</h2><p>Starte mit einem Klick. Du kannst alles danach frei verschieben und bearbeiten.</p><div class="welcome-actions"><button data-quick-add="heading">Überschrift</button><button data-quick-add="text">Text</button><button data-quick-add="button">Button</button><button data-quick-add="image">Bild</button></div><button class="welcome-template" data-quick-template="landing">✦ Landingpage-Grundgerüst erstellen</button>';
    canvas.append(welcome);
  }
  $("selectionStatus").textContent = selected() ? selected().name + " ausgewählt" : "Kein Element ausgewählt";
}
export function renderLayers() {
  const list=$("layersList");list.innerHTML="";const elements=[...page().elements].reverse();
  $("layerCount").textContent=elements.length+" Elemente";
  elements.forEach(el=>{
    const row=document.createElement("div");row.className="layer-row"+(el.id===state.selectedId?" active":"")+(el.hidden?" layer-hidden":"");
    row.innerHTML='<span class="layer-type">▧</span><span class="layer-name"></span><button class="layer-visibility" title="Sichtbarkeit umschalten">'+(el.hidden?"◌":"◉")+'</button><button class="layer-lock" title="Sperren">'+(el.locked?"🔒":"·")+'</button><button class="layer-up" title="Eine Ebene nach vorne">↑</button><button class="layer-down" title="Eine Ebene nach hinten">↓</button>';
    row.querySelector(".layer-name").textContent=el.name;
    row.addEventListener("click",e=>{if(e.target.closest("button"))return;state.selectedId=el.id;renderAll()});
    row.querySelector(".layer-visibility").onclick=e=>{e.stopPropagation();el.hidden=!el.hidden;persistProject();renderAll()};
    row.querySelector(".layer-lock").onclick=e=>{e.stopPropagation();el.locked=!el.locked;persistProject();renderAll()};
    const move=(direction)=>{const a=page().elements,index=a.findIndex(x=>x.id===el.id),next=index+direction;if(next<0||next>=a.length)return;a.splice(index,1);a.splice(next,0,el);persistProject();renderAll();};
    row.querySelector(".layer-up").onclick=e=>{e.stopPropagation();move(1)};
    row.querySelector(".layer-down").onclick=e=>{e.stopPropagation();move(-1)};
    list.append(row);
  });
}
export function renderProperties() {
  const host=$("properties"),el=selected();$("propertySubtitle").textContent=el?el.name:"Arbeitsfläche";
  if(!el){
    host.innerHTML='<div class="property-group"><h4>Hintergrund der Arbeitsfläche</h4><p class="help-text">Lege ein Bild als Hintergrund für deine gesamte Seite fest.</p><button id="chooseCanvasBackground" class="wide-btn">Bild auswählen</button><button id="removeCanvasBackground" class="wide-btn secondary-btn">Hintergrundbild entfernen</button><div class="field"><label>Bildgröße</label><select id="canvasBackgroundSize"><option value="cover">Ausfüllen</option><option value="contain">Ganzes Bild zeigen</option><option value="100% 100%">Strecken</option></select></div></div><div class="empty-state compact-empty"><b>Kein Element ausgewählt</b><p>Wähle ein Element aus oder bearbeite hier den Hintergrund der Arbeitsfläche.</p></div>';
    $("canvasBackgroundSize").value=state.project.backgroundSize||"cover";
    $("chooseCanvasBackground").onclick=()=>{state.assetTarget="background";$("assetFile").click()};
    $("removeCanvasBackground").onclick=()=>{state.project.backgroundImage="";persistProject();renderAll()};
    $("canvasBackgroundSize").onchange=e=>{state.project.backgroundSize=e.target.value;persistProject();renderCanvas()};
    return;
  }
  const general='<div class="property-group"><h4>Inhalt</h4><div class="field"><label>Name</label><input data-prop="name"></div><div class="field"><label>Text</label><input data-prop="text"></div></div><div class="property-group"><h4>Position und Größe</h4><div class="field"><label>X-Position</label><input data-prop="x" type="number"></div><div class="field"><label>Y-Position</label><input data-prop="y" type="number"></div><div class="field"><label>Breite</label><input data-prop="width" type="number"></div><div class="field"><label>Höhe</label><input data-prop="height" type="number"></div><div class="field"><label>Drehung</label><input data-prop="rotation" type="number"></div></div><div class="property-group"><h4>Darstellung</h4><div class="field"><label>Textfarbe</label><input data-prop="color" type="color"></div><div class="field"><label>Hintergrund</label><input data-prop="background" type="text"></div><div class="field"><label>Schriftgröße</label><input data-prop="fontSize" type="number"></div><div class="field"><label>Deckkraft</label><input data-prop="opacity" type="number" min="0" max="1" step=".1"></div><div class="field"><label>Ecken</label><input data-prop="radius" type="number"></div></div>';
  if(el.type==="webview"){
    const webviewGeneral=general.replace('<div class="field"><label>Text</label><input data-prop="text"></div>',"");
    host.innerHTML='<div class="property-group"><h4>Webviewer</h4><p class="help-text">Zeigt eine Webseite direkt im Entwurf. Manche Seiten blockieren Einbettungen.</p><div class="field stacked-field"><label>Webadresse</label><input id="webviewUrl" class="command-input" type="url" placeholder="https://beispiel.de"></div><button id="applyWebviewUrl" class="wide-btn">Adresse übernehmen</button></div>'+webviewGeneral;
    const urlField=$("webviewUrl");urlField.value=el.url||el.text||"";
    $("applyWebviewUrl").onclick=()=>{const value=urlField.value.trim();if(!/^https?:\/\//i.test(value)){urlField.setCustomValidity("Bitte eine vollständige http://- oder https://-Adresse eingeben.");urlField.reportValidity();return;}urlField.setCustomValidity("");el.url=value;el.text=value;persistProject();renderAll()};
  } else if(el.type==="image"){
    host.innerHTML='<div class="property-group"><h4>Bildinhalt</h4><p class="help-text">Wähle ein Bild von deinem Gerät aus. Es wird in deinem Projekt gespeichert.</p><button id="chooseElementImage" class="wide-btn">Bild auswählen</button><button id="removeElementImage" class="wide-btn secondary-btn">Bild entfernen</button><div class="field"><label>Bildname</label><input data-prop="name"></div><div class="field"><label>Bildanpassung</label><select data-prop="objectFit"><option value="cover">Ausfüllen</option><option value="contain">Ganzes Bild</option><option value="fill">Strecken</option></select></div></div>'+general;
    $("chooseElementImage").onclick=()=>{state.assetTarget="element";$("assetFile").click()};
    $("removeElementImage").onclick=()=>{el.src="";persistProject();renderAll()};
  } else if(el.type==="button"){
    host.innerHTML='<div class="inspector-tabs"><button class="inspector-tab '+(state.propertyTab==="general"?"active":"")+'" data-inspector-tab="general">Allgemein</button><button class="inspector-tab '+(state.propertyTab==="commands"?"active":"")+'" data-inspector-tab="commands">Commands</button></div><div id="inspectorBody"></div>';
    const body=$("inspectorBody");
    const showTab=tab=>{
      state.propertyTab=tab;
      host.querySelectorAll("[data-inspector-tab]").forEach(b=>b.classList.toggle("active",b.dataset.inspectorTab===tab));
      if(tab==="general"){body.innerHTML=general;}
      else{
        el.command=el.command||{type:"none",value:""};
        body.innerHTML='<div class="property-group"><h4>Aktion beim Anklicken</h4><p class="help-text">Wähle aus, was dein Button später auf der erstellten Webseite machen soll.</p><div class="field stacked-field"><label>Command auswählen</label><select id="buttonCommand"><option value="none">Keine Aktion</option><option value="code">Eigenen JavaScript-Code</option><option value="url">Link öffnen</option></select></div><div id="commandValueWrap"></div></div><p class="help-text">Eigener Code wird für den HTML-Export gespeichert. Führe nur Code aus, den du selbst kennst und dem du vertraust.</p>';
        const select=$("buttonCommand");select.value=el.command.type||"none";
        const update=()=>{const v=select.value;el.command.type=v;const wrap=$("commandValueWrap");if(v==="code")wrap.innerHTML='<label class="field-label">JavaScript-Code</label><textarea id="commandValue" class="command-editor" placeholder="console.log(\'Hallo Welt!\');"></textarea>';else if(v==="url")wrap.innerHTML='<label class="field-label">Webadresse</label><input id="commandValue" class="command-input" placeholder="https://beispiel.de">';else if(["show","hide","toggle"].includes(v))wrap.innerHTML='<label class="field-label">Element-ID</label><input id="commandValue" class="command-input" placeholder="z. B. info-box">';else wrap.innerHTML="";
        const field=$("commandValue");if(field){field.value=el.command.value||"";field.onchange=()=>{el.command.value=field.value;persistProject()};field.oninput=()=>{el.command.value=field.value};}};
        select.onchange=()=>{el.command.value="";update();persistProject()};update();
      }
      body.querySelectorAll("[data-prop]").forEach(input=>{const key=input.dataset.prop;input.value=el[key]??"";input.addEventListener("change",()=>{el[key]=input.type==="number"?Number(input.value):input.value;persistProject();renderAll()})});
    };
    host.querySelectorAll("[data-inspector-tab]").forEach(b=>b.onclick=()=>showTab(b.dataset.inspectorTab));
    showTab(state.propertyTab||"general");
    return;
  } else host.innerHTML=general;
  host.querySelectorAll("[data-prop]").forEach(input=>{const key=input.dataset.prop;input.value=el[key]??"";input.addEventListener("change",()=>{el[key]=input.type==="number"?Number(input.value):input.value;persistProject();renderAll()})});
  const del=document.createElement("button");del.id="deleteSelected";del.className="wide-btn danger-btn";del.textContent="Element löschen";host.append(del);
  del.onclick=()=>{page().elements=page().elements.filter(x=>x.id!==el.id);state.selectedId=null;persistProject();renderAll()};
}
export function renderCode() {
  const p=page();
  if(state.project.rawHtml!==null && state.codeView==="html"){ $("codeEditor").value=state.project.rawHtml; return; }
  const esc=s=>String(s??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
  const js=s=>JSON.stringify(String(s??"")).replace(/</g,"\\u003c");
  let html=p.elements.map(el=>{
    const tag=el.type==="heading"?"h2":el.type==="button"?"button":el.type==="input"?"input":el.type==="image"?"img":el.type==="webview"?"iframe":"div";
    const content=tag==="input"||tag==="img"||tag==="iframe"?"":esc(el.text);
    let action="";
    const c=el.command||{};
    if(tag==="button"&&c.type==="code"&&c.value)action=' onclick="'+esc(c.value)+'"';
    if(tag==="button"&&c.type==="url"&&c.value)action=' onclick="window.open('+esc(js(c.value))+', &quot;_blank&quot;, &quot;noopener&quot;)"';
    const src=tag==="img"?' src="'+esc(el.src||"")+'" alt="'+esc(el.name)+'"':tag==="iframe"?' src="'+esc(el.url||el.text||"about:blank")+'" title="'+esc(el.name||"Webviewer")+'" loading="lazy" sandbox="allow-scripts allow-forms allow-popups"':"";
    return '<'+tag+' id="'+esc(el.id)+'"'+src+action+' style="position:absolute;left:'+el.x+'px;top:'+el.y+'px;width:'+el.width+'px;height:'+el.height+'px;color:'+el.color+';background:'+el.background+';font-size:'+el.fontSize+'px;border-radius:'+(el.radius||0)+'px;opacity:'+el.opacity+';object-fit:'+(el.objectFit||'cover')+';'+(el.hidden?'display:none;':'')+'">'+content+'</'+tag+'>';
  }).join("\n");
  $("codeEditor").value=state.codeView==="html"?'<!doctype html>\n<html lang="de">\n<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+p.name+'</title></head>\n<body>\n<div style="position:relative;width:960px;height:600px;'+(state.project.backgroundImage?'background-image:url('+state.project.backgroundImage+');background-size:'+(state.project.backgroundSize||"cover")+';background-position:center;':'')+'">\n'+html+'\n</div>\n</body>\n</html>':state.codeView==="css"?"/* CSS für dein Projekt */\n.design-canvas { background: white; }":state.codeView==="js"?"// JavaScript für dein Projekt\nconsole.log('HTML Studio Projekt geladen');":"";
}

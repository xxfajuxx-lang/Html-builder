import { state, page, selected, createElement, snapshot, restoreHistory } from "./state.js";
import { renderAll, renderCanvas } from "./render.js";
import { runCommand } from "./commands.js";
const $=id=>document.getElementById(id);let drag=null,toastTimer;
function notify(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove("show"),2200);$("codeStatus").textContent=msg}
function changed(){snapshot();if(prefs.autosave){try{localStorage.setItem("html-studio-autosave",JSON.stringify(state.project));$("saveState").textContent="Automatisch lokal gesichert"}catch{$("saveState").textContent="Änderungen noch nicht lokal gesichert"}}renderAll()}
function add(type){if(["cameraTool","photoTool","videoTool","screenTool","audioTool","speechTool","scanTool"].includes(type)){openMedia();const actions={cameraTool:"cameraStart",photoTool:"cameraStart",videoTool:"cameraStart",screenTool:"screenRecord",audioTool:"audioRecord",speechTool:"speechStart",scanTool:"scanCodes"};if(actions[type])setTimeout(()=>$ (actions[type]).click(),120);if(type==="photoTool")setTimeout(()=>$("cameraPhoto").click(),900);return;}const el=createElement(type);page().elements.push(el);state.selectedId=el.id;changed();notify(el.name+" hinzugefügt.")}
const catalog={basic:[["heading","T Überschrift"],["text","≡ Text"],["button","▣ Button"],["input","⌁ Eingabefeld"],["divider","― Trennlinie"],["card","▤ Karte"]],layout:[["box","□ Container"],["card","▤ Karte"],["divider","― Trennlinie"]],media:[["image","▧ Bild"],["webview","▣ Webviewer"]],camera:[["cameraTool","◉ Live-Kamera"],["photoTool","▣ Foto aufnehmen"],["videoTool","▣ Video aufnehmen"],["screenTool","▣ Bildschirmaufnahme"],["audioTool","♫ Audio aufnehmen"],["speechTool","◉ Sprache zu Text"],["scanTool","⌗ Barcode-Scanner"]]};
function library(){const q=$("elementSearch").value.toLowerCase(),items=catalog[state.activeTab]||catalog.basic;$("elementLibrary").innerHTML="";items.filter(x=>x[1].toLowerCase().includes(q)).forEach(([type,label])=>{const b=document.createElement("button");b.className="element-card";b.innerHTML='<span class="element-icon">'+label.slice(0,1)+'</span><span></span>';b.querySelector("span:last-child").textContent=label.slice(2);b.onclick=()=>add(type);$("elementLibrary").append(b)})}
function point(e){const r=$("designCanvas").getBoundingClientRect();return{x:(e.clientX-r.left)/state.zoom,y:(e.clientY-r.top)/state.zoom}}
$("elementLibrary").addEventListener("click",()=>{});$("elementSearch").oninput=library;
$("designCanvas").addEventListener("click",e=>{
 const quick=e.target.closest("[data-quick-add]");if(quick){add(quick.dataset.quickAdd);return;}
 if(e.target.closest("[data-quick-template]")){
  const title=createElement("heading");Object.assign(title,{text:"Deine neue Website",x:90,y:70,width:600,height:70,fontSize:38});
  const intro=createElement("text");Object.assign(intro,{text:"Stelle dein Projekt vor und erzähle Besuchern, worum es geht.",x:95,y:165,width:570,height:65,fontSize:18});
  const action=createElement("button");Object.assign(action,{text:"Mehr erfahren",x:95,y:260,width:165,height:48});
  page().elements.push(title,intro,action);state.selectedId=title.id;changed();notify("Landingpage-Grundgerüst erstellt. Jetzt kannst du alles anpassen.");
 }
});
document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>{document.querySelectorAll(".tab").forEach(x=>x.classList.remove("active"));b.classList.add("active");state.activeTab=b.dataset.tab;library()});
$("designCanvas").addEventListener("pointerdown",e=>{const node=e.target.closest(".design-item");if(!node){state.selectedId=null;renderAll();return}const el=page().elements.find(x=>x.id===node.dataset.id);state.selectedId=el.id;renderAll();if(el.locked)return;const p=point(e);drag={el,startX:p.x,startY:p.y,x:el.x,y:el.y,resize:e.target.classList.contains("resize-handle")};$("designCanvas").setPointerCapture(e.pointerId)});
$("designCanvas").addEventListener("pointermove",e=>{if(!drag)return;const p=point(e),dx=p.x-drag.startX,dy=p.y-drag.startY;if(drag.resize){drag.el.width=Math.max(30,drag.el.width+dx);drag.el.height=Math.max(20,drag.el.height+dy);drag.startX=p.x;drag.startY=p.y}else{drag.el.x=Math.max(0,drag.x+dx);drag.el.y=Math.max(0,drag.y+dy);if(prefs.snap){drag.el.x=Math.round(drag.el.x/20)*20;drag.el.y=Math.round(drag.el.y/20)*20}}renderCanvas()});
window.addEventListener("pointerup",()=>{if(drag){drag=null;changed()}});


let elementMenu=null;
function closeElementMenu(){elementMenu?.remove();elementMenu=null;}
function duplicateElement(el){const copy=JSON.parse(JSON.stringify(el));copy.id="el-"+Math.random().toString(36).slice(2,10);copy.name=(copy.name||"Element")+" Kopie";copy.x+=24;copy.y+=24;page().elements.push(copy);state.selectedId=copy.id;changed();notify("Element dupliziert.");}
function showElementMenu(event,el){
 closeElementMenu();elementMenu=document.createElement("div");elementMenu.className="element-context-menu";
 const actions=[
  ["✎","Eigenschaften bearbeiten",()=>{state.selectedId=el.id;renderAll();}],
  ["⧉","Duplizieren",()=>duplicateElement(el)],
  [el.locked?"🔓":"🔒",el.locked?"Entsperren":"Sperren",()=>{el.locked=!el.locked;changed();notify(el.locked?"Element gesperrt.":"Element entsperrt.");}],
  ["↑","In den Vordergrund",()=>{const a=page().elements;a.splice(a.indexOf(el),1);a.push(el);changed();}],
  ["↓","In den Hintergrund",()=>{const a=page().elements;a.splice(a.indexOf(el),1);a.unshift(el);changed();}],
  ["⌫","Löschen",()=>{page().elements=page().elements.filter(x=>x.id!==el.id);if(state.selectedId===el.id)state.selectedId=null;changed();notify("Element gelöscht.");}]
 ];
 for(const [icon,label,fn] of actions){const b=document.createElement("button");b.type="button";b.innerHTML='<span></span><span></span>';b.children[0].textContent=icon;b.children[1].textContent=label;b.onclick=()=>{closeElementMenu();fn();};elementMenu.append(b);}
 document.body.append(elementMenu);
 const x=Math.min(event.clientX,window.innerWidth-elementMenu.offsetWidth-8),y=Math.min(event.clientY,window.innerHeight-elementMenu.offsetHeight-8);
 elementMenu.style.left=Math.max(8,x)+"px";elementMenu.style.top=Math.max(8,y)+"px";
}
document.addEventListener("click",e=>{if(elementMenu&&!elementMenu.contains(e.target))closeElementMenu();});
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeElementMenu();});
$("designCanvas").addEventListener("contextmenu",e=>{
 const node=e.target.closest(".design-item");if(!node)return;
 const el=page().elements.find(x=>x.id===node.dataset.id);if(!el)return;
 e.preventDefault();state.selectedId=el.id;renderAll();showElementMenu(e,el);
});

window.addEventListener("keydown",e=>{
  if(e.key==="Escape"){if(!$("mediaModal").classList.contains("hidden"))closeMedia();else $("settingsModal").classList.add("hidden");}
  const mod=e.ctrlKey||e.metaKey;
  if(mod&&e.key.toLowerCase()==="s"){e.preventDefault();$("saveBtn").click()}
  if(mod&&e.key.toLowerCase()==="z"){e.preventDefault();$("undoBtn").click()}
  if(mod&&(e.key.toLowerCase()==="y"||(e.shiftKey&&e.key.toLowerCase()==="z"))){e.preventDefault();$("redoBtn").click()}
  if(mod&&e.key.toLowerCase()==="d"&&selected()){e.preventDefault();const copy=JSON.parse(JSON.stringify(selected()));copy.id="el-"+Math.random().toString(36).slice(2,10);copy.name=copy.name+" Kopie";copy.x+=24;copy.y+=24;page().elements.push(copy);state.selectedId=copy.id;changed();notify("Element dupliziert.")}
  if((e.key==="Delete"||e.key==="Backspace")&&selected()&&!["INPUT","TEXTAREA"].includes(document.activeElement.tagName)){e.preventDefault();page().elements=page().elements.filter(x=>x.id!==state.selectedId);state.selectedId=null;changed();notify("Element gelöscht.")}
});

$("undoBtn").onclick=()=>{if(restoreHistory(state.historyIndex-1))changed();else notify("Nichts zum Rückgängigmachen.")};
$("redoBtn").onclick=()=>{if(restoreHistory(state.historyIndex+1))changed();else notify("Nichts zum Wiederholen.")};
$("gridBtn").onclick=()=>{state.grid=!state.grid;prefs.grid=state.grid;localStorage.setItem(prefsKey,JSON.stringify(prefs));$("gridBtn").classList.toggle("active",state.grid);renderCanvas()};
$("backgroundBtn").onclick=()=>{state.selectedId=null;renderAll();state.assetTarget="background";$("assetFile").click()};
$("assetFile").onchange=e=>{const file=e.target.files[0];if(!file)return;if(!file.type.startsWith("image/")){notify("Bitte eine Bilddatei auswählen.");e.target.value="";return;}if(file.size>4*1024*1024){notify("Das Bild ist zu groß. Bitte maximal 4 MB verwenden.");e.target.value="";return;}const reader=new FileReader();reader.onload=()=>{if(state.assetTarget==="background"){state.project.backgroundImage=reader.result;state.project.backgroundSize=state.project.backgroundSize||"cover";notify("Hintergrundbild übernommen.");}else{const el=selected();if(el&&el.type==="image"){el.src=reader.result;el.objectFit=el.objectFit||"cover";notify("Bild eingefügt.");}else notify("Bitte zuerst ein Bildelement auswählen.");}changed();};reader.onerror=()=>notify("Das Bild konnte nicht gelesen werden.");reader.readAsDataURL(file);e.target.value="";};
$("zoomIn").onclick=()=>{state.zoom=Math.min(1.5,state.zoom+.1);renderCanvas()};$("zoomOut").onclick=()=>{state.zoom=Math.max(.5,state.zoom-.1);renderCanvas()};$("fitBtn").onclick=()=>{state.zoom=1;renderCanvas()};
$("projectName").onchange=e=>{state.project.name=e.target.value;changed();notify("Projektname gespeichert.")};
$("saveBtn").onclick=()=>{const previousView=state.codeView;state.codeView="html";renderAll();const html=state.project.rawHtml!==null?state.project.rawHtml:$("codeEditor").value;download(html,(state.project.name||"website").replace(/[^a-z0-9-_]/gi,"-")+".html","text/html;charset=utf-8");state.codeView=previousView;renderAll();$("saveState").textContent="HTML-Datei gespeichert";notify("Als .html-Datei gespeichert.")};
$("openBtn").onclick=()=>$("projectFile").click();
$("projectFile").onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const content=await f.text();if(/\.html?$/i.test(f.name)||f.type==="text/html"||/^\s*<!doctype html|^\s*<html[\s>]/i.test(content)){const name=f.name.replace(/\.html?$/i,"")||"Importierte HTML-Seite";state.project={name,rawHtml:content,pages:[{id:"page-home",name:"HTML-Datei",elements:[]}],activePageId:"page-home",version:1,backgroundImage:"",backgroundSize:"cover"};state.selectedId=null;$("projectName").value=name;state.codeView="html";document.querySelectorAll(".bottom-tab").forEach(b=>b.classList.toggle("active",b.dataset.view==="html"));changed();$("codeEditor").value=content;$("livePreview").srcdoc=content;notify("HTML-Datei importiert. Du kannst den HTML-Code bearbeiten und wieder als .html speichern.")}else{const data=JSON.parse(content);if(!Array.isArray(data.pages))throw Error("Ungültiges Projektformat");state.project=data;state.project.rawHtml=null;state.selectedId=null;$("projectName").value=data.name||"Projekt";changed();notify("Projektdatei geöffnet.")}}catch(err){notify("Datei konnte nicht geöffnet werden: "+err.message)}e.target.value=""};
$("newBtn").onclick=()=>{if(!confirm("Neues Projekt erstellen? Nicht gespeicherte Änderungen gehen verloren."))return;state.project={name:"Neues Projekt",rawHtml:null,pages:[{id:"page-home",name:"Startseite",elements:[]}],activePageId:"page-home",version:1,backgroundImage:"",backgroundSize:"cover"};state.selectedId=null;$("projectName").value=state.project.name;changed();notify("Neues Projekt erstellt.")};
$("exportBtn").onclick=()=>{
  const previousView=state.codeView;state.codeView="html";renderAll();
  const html=state.project.rawHtml!==null?state.project.rawHtml:$("codeEditor").value;
  download(html,(state.project.name||"website").replace(/[^a-z0-9-_]/gi,"-")+".html","text/html;charset=utf-8");
  state.codeView=previousView;renderAll();notify("Website als echte .html-Datei exportiert.");
};
$("codeEditor").addEventListener("input",()=>{if(state.project.rawHtml!==null&&state.codeView==="html"){state.project.rawHtml=$("codeEditor").value;$("livePreview").srcdoc=state.project.rawHtml;$("saveState").textContent="HTML-Änderungen noch nicht heruntergeladen";}});
function download(content,name,type){const a=document.createElement("a"),url=URL.createObjectURL(new Blob([content],{type}));a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
document.querySelectorAll(".bottom-tab").forEach(b=>b.onclick=()=>{document.querySelectorAll(".bottom-tab").forEach(x=>x.classList.remove("active"));b.classList.add("active");state.codeView=b.dataset.view;$("codePane").classList.toggle("hidden",state.codeView==="preview"||state.codeView==="console");$("livePreview").style.display=state.codeView==="preview"?"block":"none";$("consolePane").classList.toggle("hidden",state.codeView!=="console");renderAll();if(state.codeView==="preview")$("livePreview").srcdoc=$("codeEditor").value});
$("previewBtn").onclick=()=>{state.codeView="preview";document.querySelector('[data-view="preview"]').click()};
$("toggleBottom").onclick=()=>{$("bottomPanel").style.height=$("bottomPanel").style.height==="38px"?"205px":"38px"};
$("codeEditor").addEventListener("keydown",e=>{if(e.key==="Enter"&&e.shiftKey){e.preventDefault();const line=e.target.value.slice(0,e.target.selectionStart).split("\n").pop();if(line.trim().startsWith("/")){runCommand(line,notify);changed()}}});

const prefsKey="html-studio-settings";
const defaults={theme:"light",canvas:"960x600",grid:true,simple:true,autosave:true,snap:false};
let prefs={...defaults};let mediaStream=null,mediaRecorder=null,mediaChunks=[],facingMode="environment",speechRecognizer=null;
function openMedia(){$("mediaModal").classList.remove("hidden")}
function closeMedia(){if(mediaRecorder&&mediaRecorder.state!=="inactive")mediaRecorder.stop();if(speechRecognizer){speechRecognizer.stop();speechRecognizer=null;}if(mediaStream){mediaStream.getTracks().forEach(t=>t.stop());mediaStream=null}$("mediaPreview").srcObject=null;$("mediaModal").classList.add("hidden")}
function applyPrefs(){
 document.body.classList.toggle("studio-dark",prefs.theme==="dark");
 $("designCanvas").classList.toggle("grid-on",!!prefs.grid);state.grid=!!prefs.grid;
 const [w,h]=prefs.canvas.split("x").map(Number);$("designCanvas").style.width=w+"px";$("designCanvas").style.height=h+"px";
 document.body.classList.toggle("simple-mode",!!prefs.simple);
}
function openSettings(){
 $("settingTheme").value=prefs.theme;$("settingCanvas").value=prefs.canvas;$("settingGrid").checked=prefs.grid;$("settingSimple").checked=prefs.simple;$("settingAutosave").checked=prefs.autosave;$("settingSnap").checked=prefs.snap;
 $("settingsModal").classList.remove("hidden");
}
$("settingsBtn").onclick=openSettings;
$("mediaCenterBtn").onclick=openMedia;
document.querySelectorAll("[data-close-modal]").forEach(b=>b.onclick=()=>{if(b.dataset.closeModal==="mediaModal")closeMedia();else $(b.dataset.closeModal).classList.add("hidden")});
document.querySelectorAll(".modal-backdrop").forEach(m=>m.addEventListener("click",e=>{if(e.target===m){if(m.id==="mediaModal")closeMedia();else m.classList.add("hidden")}}));
$("saveSettingsBtn").onclick=()=>{
 prefs={theme:$("settingTheme").value,canvas:$("settingCanvas").value,grid:$("settingGrid").checked,simple:$("settingSimple").checked,autosave:$("settingAutosave").checked,snap:$("settingSnap").checked};
 localStorage.setItem(prefsKey,JSON.stringify(prefs));applyPrefs();$("settingsModal").classList.add("hidden");notify("Einstellungen übernommen und lokal gespeichert.");
};
try{prefs={...defaults,...JSON.parse(localStorage.getItem(prefsKey)||"{}")}}catch{}applyPrefs();
async function startCamera(){
 try{if(mediaStream)mediaStream.getTracks().forEach(t=>t.stop());const [width,height]=$("cameraResolution").value.split("x").map(Number);mediaStream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:facingMode},width:{ideal:width},height:{ideal:height}},audio:false});$("mediaPreview").srcObject=mediaStream;$("mediaPreview").classList.remove("hidden");$("mediaPlaceholder").classList.add("hidden");$("mediaStatus").textContent="Kamera aktiv · "+width+" × "+height;}
 catch(err){$("mediaStatus").textContent="Kamera nicht verfügbar: "+(err.message||err.name)+". Prüfe die Geräteberechtigung.";}
}
$("cameraStart").onclick=startCamera;
$("cameraFlip").onclick=()=>{facingMode=facingMode==="user"?"environment":"user";startCamera()};
$("cameraPhoto").onclick=()=>{
 const v=$("mediaPreview");if(!v.videoWidth){$("mediaStatus").textContent="Starte zuerst die Kamera.";return;}
 const canvas=$("photoCanvas");canvas.width=v.videoWidth;canvas.height=v.videoHeight;canvas.getContext("2d").drawImage(v,0,0);
 canvas.toBlob(blob=>{if(!blob)return;const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="html-studio-foto.png";a.click();setTimeout(()=>URL.revokeObjectURL(url),1200);$("mediaStatus").textContent="Foto aufgenommen und gespeichert."},"image/png");
};
function beginRecording(stream,label){
 if(!window.MediaRecorder){$("mediaStatus").textContent="MediaRecorder wird von diesem Gerät nicht unterstützt.";return;}
 mediaChunks=[];try{mediaRecorder=new MediaRecorder(stream);mediaRecorder.ondataavailable=e=>{if(e.data.size)mediaChunks.push(e.data)};mediaRecorder.onstop=()=>{const blob=new Blob(mediaChunks,{type:mediaRecorder.mimeType||"video/webm"});const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="html-studio-"+label+"."+(blob.type.includes("audio")?"webm":"webm");a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);stream.getTracks().forEach(t=>t.stop());if(mediaStream===stream)mediaStream=null;$("mediaStatus").textContent=label+" fertig und lokal gespeichert.";};mediaRecorder.start();$("mediaStatus").textContent=label+" läuft. Zum Beenden auf Aufnahme stoppen klicken."}catch(err){$("mediaStatus").textContent="Aufnahme konnte nicht gestartet werden: "+err.message}
}
$("videoRecord").onclick=async()=>{if(!mediaStream)await startCamera();if(mediaStream)beginRecording(mediaStream,"videoaufnahme")};
$("screenRecord").onclick=async()=>{try{const stream=await navigator.mediaDevices.getDisplayMedia({video:true,audio:true});$("mediaPreview").srcObject=stream;beginRecording(stream,"bildschirmaufnahme");stream.getVideoTracks()[0].addEventListener("ended",()=>{if(mediaRecorder&&mediaRecorder.state!=="inactive")mediaRecorder.stop()})}catch(err){$("mediaStatus").textContent="Bildschirmfreigabe nicht gestartet: "+err.message}};
$("audioRecord").onclick=async()=>{try{const stream=await navigator.mediaDevices.getUserMedia({audio:true});beginRecording(stream,"audioaufnahme");if(mediaRecorder)mediaRecorder.onstop=()=>{const blob=new Blob(mediaChunks,{type:mediaRecorder.mimeType||"audio/webm"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="html-studio-audio.webm";a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);stream.getTracks().forEach(t=>t.stop());$("mediaStatus").textContent="Audioaufnahme gespeichert."}}catch(err){$("mediaStatus").textContent="Mikrofon nicht verfügbar: "+err.message}};
$("stopMediaRecord").onclick=()=>{if(mediaRecorder&&mediaRecorder.state!=="inactive")mediaRecorder.stop();else $("mediaStatus").textContent="Aktuell läuft keine Aufnahme."};
$("scanCodes").onclick=async()=>{if(!("BarcodeDetector" in window)){$("mediaStatus").textContent="QR-/Barcode-Erkennung wird in diesem Browser nicht unterstützt.";return;}try{if(!mediaStream)await startCamera();const detector=new BarcodeDetector({formats:["qr_code","ean_13","ean_8","code_128","code_39","upc_a","upc_e","data_matrix","pdf417"]});$("mediaStatus").textContent="Scanner aktiv – halte einen Code vor die Kamera.";const scan=async()=>{if(!mediaStream)return;try{const codes=await detector.detect($("mediaPreview"));if(codes.length){$("speechResult").value=codes.map(x=>x.format+": "+x.rawValue).join("\n");$("mediaStatus").textContent="Code erkannt.";return;}}catch{}requestAnimationFrame(scan)};scan()}catch(err){$("mediaStatus").textContent="Scanner konnte nicht gestartet werden: "+err.message}};
$("speechStart").onclick=()=>{
 const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;if(!Recognition){$("mediaStatus").textContent="Sprache-zu-Text wird in diesem Browser nicht unterstützt.";return;}
 if(speechRecognizer){speechRecognizer.stop();speechRecognizer=null;$("speechStart").textContent="Sprache zu Text starten";return;}
 speechRecognizer=new Recognition();speechRecognizer.lang="de-DE";speechRecognizer.continuous=true;speechRecognizer.interimResults=true;speechRecognizer.onresult=e=>{let text="";for(let i=0;i<e.results.length;i++)text+=e.results[i][0].transcript+(e.results[i].isFinal?"\n":"");$("speechResult").value=text};speechRecognizer.onerror=e=>$("mediaStatus").textContent="Spracherkennung: "+e.error;speechRecognizer.onend=()=>{$("speechStart").textContent="Sprache zu Text starten";speechRecognizer=null};speechRecognizer.start();$("speechStart").textContent="Erkennung stoppen";$("mediaStatus").textContent="Spracherkennung läuft.";
};

try{const saved=localStorage.getItem("html-studio-autosave");if(saved){const recovered=JSON.parse(saved);if(Array.isArray(recovered.pages)){state.project=recovered;state.project.rawHtml=state.project.rawHtml??null;$("projectName").value=recovered.name||"Wiederhergestelltes Projekt";notify("Lokale automatische Sicherung wiederhergestellt.")}}}catch{}$("projectName").value=state.project.name;snapshot();library();renderAll();
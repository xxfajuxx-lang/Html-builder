import { state, page, selected } from "./state.js";
export function runCommand(raw, notify) {
  const parts=raw.trim().split(/\s+/),cmd=(parts.shift()||"").toLowerCase(),arg=parts.join(" ");
  const el=selected();
  const fail=msg=>{notify(msg);return false};
  if(!cmd.startsWith("/"))return fail("Ein Command muss mit / beginnen.");
  if(cmd==="/addscore"||cmd==="/score")return fail("Score-Commands sind für interaktive Exportprojekte vorgesehen und hier noch nicht verbunden.");
  if(cmd==="/page"||cmd==="/home"){notify(cmd==="/home"?"Startseite geöffnet.":"Seiten-Navigation wird in einer späteren Ausbaustufe ergänzt.");return true}
  if(cmd==="/show"&&el){el.opacity=1;notify("Element angezeigt.");return true}
  if(cmd==="/hide"&&el){el.opacity=0;notify("Element ausgeblendet.");return true}
  if(cmd==="/toggle"&&el){el.opacity=el.opacity?0:1;notify("Sichtbarkeit umgeschaltet.");return true}
  if(cmd==="/text"&&el){el.text=arg;notify("Elementtext geändert.");return true}
  if(cmd==="/color"&&el&&/^#[0-9a-f]{6}$/i.test(arg)){el.color=arg;notify("Textfarbe geändert.");return true}
  if(cmd==="/background"&&el&&/^#[0-9a-f]{6}$/i.test(arg)){el.background=arg;notify("Hintergrund geändert.");return true}
  if(cmd==="/rotate"&&el){el.rotation=Number(arg)||0;notify("Element gedreht.");return true}
  if(cmd==="/move"&&el){const [x,y]=arg.split(",").map(Number);if(Number.isFinite(x)&&Number.isFinite(y)){el.x=x;el.y=y;notify("Element verschoben.");return true}}
  if(cmd==="/resize"&&el){const [w,h]=arg.split(",").map(Number);if(w>0&&h>0){el.width=w;el.height=h;notify("Elementgröße geändert.");return true}}
  return fail("Command unbekannt, unvollständig oder ohne ausgewähltes Element.");
}
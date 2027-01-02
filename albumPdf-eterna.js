const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./jspdf.es.min-C7jvmPEA.js","./index-voley5.js","./index-voley5.css"])))=>i.map(i=>d[i]);
import{m as precarga}from"./index-voley5.js";
const rgb=h=>{h=h.replace("#","");if(h.length===3)h=[...h].map(c=>c+c).join("");return[0,2,4].map(i=>parseInt(h.slice(i,i+2),16))};
const mezcla=(h,t)=>{const[r,g,b]=rgb(h);const k=x=>Math.round(x+(255-x)*t).toString(16).padStart(2,"0");return"#"+k(r)+k(g)+k(b)};
const limpia=s=>String(s??"").replace(/[\u2018\u2019]/g,"'").replace(/[\u201C\u201D]/g,'"').replace(/[\u2013\u2014]/g,"-").replace(/\u2026/g,"...").replace(/[^\n\x20-\xFF]/g,"").replace(/[ \t]+\n/g,"\n").replace(/ {2,}/g," ").trim();
const dia=f=>new Date(+f.slice(0,4),f.slice(5,7)-1,+f.slice(8,10));
const larga=f=>{const d=dia(f).toLocaleDateString("es-CO",{weekday:"long",day:"numeric",month:"long",year:"numeric"});return d.charAt(0).toUpperCase()+d.slice(1)};
const corta=f=>dia(f).toLocaleDateString("es-CO",{day:"numeric",month:"long",year:"numeric"});
function corazon(doc,cx,cy,s,color){
  const P=[[0,-.2],[0,-.5,-.5,-.5,-.5,-.15],[-.5,.15,-.15,.3,0,.5],[.15,.3,.5,.15,.5,-.15],[.5,-.5,0,-.5,0,-.2]];
  let px=P[0][0],py=P[0][1];const segs=[];
  for(let i=1;i<P.length;i++){const q=P[i];segs.push([(q[0]-px)*s,(q[1]-py)*s,(q[2]-px)*s,(q[3]-py)*s,(q[4]-px)*s,(q[5]-py)*s]);px=q[4];py=q[5]}
  doc.setFillColor(color);doc.lines(segs,cx+P[0][0]*s,cy+P[0][1]*s,[1,1],"F",true);
}
const CREMA="#FFFBF6",TINTA="#3A2B45",GRIS="#8D7E99";
function fondo(doc,C,CM){
  doc.setFillColor(CREMA);doc.rect(0,0,210,297,"F");
  doc.setDrawColor(CM);doc.setLineWidth(.5);doc.roundedRect(8,8,194,281,4,4,"S");
  doc.setLineWidth(.15);doc.roundedRect(10.5,10.5,189,276,3,3,"S");
  for(const[x,y]of[[16,17],[194,17],[16,281],[194,281]])corazon(doc,x,y,4.5,CM);
}
function adorno(doc,y,C,CM){
  doc.setDrawColor(CM);doc.setLineWidth(.3);doc.line(72,y,99,y);doc.line(111,y,138,y);corazon(doc,105,y,5,C);
}
function velo(doc,op,f){doc.saveGraphicsState();doc.setGState(new doc.GState({opacity:op}));f();doc.restoreGraphicsState()}
// Foto completa (sin recortar) en un marco blanco con sombra y cinta.
function polaroid(doc,src,cx,y,maxW,maxH,CM){
  let p;try{p=doc.getImageProperties(src)}catch{return 0}
  const k=Math.min(maxW/p.width,maxH/p.height),w=p.width*k,h=p.height*k,x=cx-w/2;
  velo(doc,.12,()=>{doc.setFillColor("#3A2B45");doc.roundedRect(x-2.5,y-1.5,w+10,h+13,1,1,"F")});
  doc.setFillColor("#ffffff");doc.rect(x-4,y-4,w+8,h+12,"F");
  doc.addImage(src,p.fileType||"JPEG",x,y,w,h,undefined,"FAST");
  velo(doc,.75,()=>{doc.setFillColor(CM);doc.rect(cx-15,y-7.5,30,7,"F")});
  return h+8;
}
// Miniatura cuadrada, recortada al centro.
function mini(doc,src,x,y,s){
  let p;try{p=doc.getImageProperties(src)}catch{return}
  doc.setFillColor("#ffffff");doc.setDrawColor("#E6DDEA");doc.setLineWidth(.2);doc.rect(x-2,y-2,s+4,s+4,"FD");
  const k=s/Math.min(p.width,p.height),w=p.width*k,h=p.height*k;
  doc.saveGraphicsState();doc.rect(x,y,s,s,null);doc.clip();doc.discardPath();
  doc.addImage(src,p.fileType||"JPEG",x-(w-s)/2,y-(h-s)/2,w,h,undefined,"FAST");doc.restoreGraphicsState();
}
async function portada(doc,o,items,C,CL,CM){
  doc.setFillColor(C);doc.rect(0,0,210,297,"F");
  velo(doc,.12,()=>{doc.setFillColor("#ffffff");doc.circle(190,20,50,"F");doc.circle(12,280,55,"F")});
  doc.setFillColor(CREMA);doc.roundedRect(14,14,182,269,6,6,"F");
  doc.setDrawColor(CM);doc.setLineWidth(.3);doc.roundedRect(18,18,174,261,4,4,"S");
  doc.setTextColor(GRIS);doc.setFont("helvetica","normal");doc.setFontSize(10);
  doc.text("NUESTRA HISTORIA",105,33,{align:"center",charSpace:0});
  doc.setTextColor(C);doc.setFont("times","bolditalic");doc.setFontSize(36);
  let tl=doc.splitTextToSize(limpia(o.titulo)||"Nuestro album",160).slice(0,2);
  doc.text(tl,105,49,{align:"center"});
  const y=49+(tl.length-1)*13+9;adorno(doc,y,C,CM);
  const con=[...items].reverse().find(r=>r.fav&&(r.fotos?.[0]||r.foto))||[...items].reverse().find(r=>r.fotos?.[0]||r.foto);
  let alto=0;
  if(con){try{alto=polaroid(doc,await o.reducir(con.fotos?.[0]||con.foto,1200),105,y+18,140,128,CM)}catch{}}
  if(!alto)corazon(doc,105,y+80,80,CM);
  doc.setTextColor(TINTA);doc.setFont("times","italic");doc.setFontSize(15);
  doc.text(limpia(`Para ${o.nombre}, con todo mi amor`),105,236,{align:"center"});
  doc.setFont("times","bold");doc.setFontSize(24);doc.setTextColor(C);doc.text(`${o.dias} d\xEDas juntos`,105,251,{align:"center"});
  doc.setFont("helvetica","normal");doc.setFontSize(9);doc.setTextColor(GRIS);
  doc.text(limpia(`Desde el ${corta(o.inicio)}  \xB7  ${items.length} ${items.length===1?"recuerdo":"recuerdos"}`),105,262,{align:"center"});
}
async function pagina(doc,r,o,C,CL,CM){
  doc.addPage();fondo(doc,C,CM);
  doc.setFont("helvetica","normal");doc.setFontSize(9);doc.setTextColor(GRIS);
  doc.text(limpia(larga(r.fecha)),105,25,{align:"center"});
  doc.setFont("times","bolditalic");doc.setFontSize(24);doc.setTextColor(C);
  const tl=doc.splitTextToSize(limpia(r.titulo),160).slice(0,2);doc.text(tl,105,37,{align:"center"});
  let y=37+(tl.length-1)*9+7;adorno(doc,y,C,CM);y+=13;
  const fotos=r.fotos?.length?r.fotos:(r.foto?[r.foto]:[]);
  const nota=limpia(r.nota);
  if(fotos[0]){
    try{const alto=polaroid(doc,await o.reducir(fotos[0],1200),105,y,150,nota?122:160,CM);if(alto)y+=alto+6}catch{}
    const extra=fotos.slice(1,5);let x=105-(extra.length*38-6)/2;
    for(const f of extra){try{mini(doc,await o.reducir(f,400),x,y,32)}catch{}x+=38}
    if(extra.length)y+=42;
  }
  const meta=[...(r.etiquetas||[]).map(k=>o.etiquetas?.[k]).filter(Boolean),r.lugar?.nombre].filter(Boolean).join("  \xB7  ");
  if(meta){doc.setFont("helvetica","bold");doc.setFontSize(9);doc.setTextColor(C);doc.text(limpia(meta),105,y+2,{align:"center"});y+=9}
  if(nota){
    const letra=()=>{doc.setFont("times","italic");doc.setFontSize(13);doc.setTextColor(TINTA)};letra();
    for(const l of doc.splitTextToSize(nota,156)){
      if(y>272){doc.addPage();fondo(doc,C,CM);letra();y=32}
      doc.text(l,105,y+4,{align:"center"});y+=6.4;
    }
  }else if(!fotos[0])corazon(doc,105,y+60,55,CL);
}
async function crearAlbum(lista,o){
  const{jsPDF:J}=await precarga(async()=>{const{jsPDF:e}=await import("./jspdf.es.min-C7jvmPEA.js");return{jsPDF:e}},__vite__mapDeps([0,1,2]),import.meta.url);
  const doc=new J({unit:"mm",format:"a4"});
  const C=o.color||"#7B4BB7",CL=mezcla(C,.82),CM=mezcla(C,.6);
  doc.setProperties({title:limpia(o.titulo)||"Nuestro album"});
  const items=[...lista].sort((a,b)=>a.fecha.localeCompare(b.fecha)||a.id-b.id);
  await portada(doc,o,items,C,CL,CM);
  for(let i=0;i<items.length;i++){await pagina(doc,items[i],o,C,CL,CM);o.progreso?.(i+1,items.length)}
  doc.addPage();fondo(doc,C,CM);
  corazon(doc,105,125,48,CM);corazon(doc,105,125,26,C);
  doc.setFont("times","bolditalic");doc.setFontSize(34);doc.setTextColor(C);doc.text("Continuar\xE1...",105,178,{align:"center"});
  doc.setFont("times","italic");doc.setFontSize(13);doc.setTextColor(GRIS);
  doc.text("Lo mejor todav\xEDa est\xE1 por escribirse.",105,190,{align:"center"});
  const n=doc.getNumberOfPages();
  for(let p=2;p<n;p++){doc.setPage(p);doc.setFont("times","italic");doc.setFontSize(10);doc.setTextColor(GRIS);doc.text(`${p-1}`,105,282,{align:"center"})}
  return doc.output("blob");
}
export{crearAlbum};

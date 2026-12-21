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
function ponFoto(doc,src,x,y,w,h,fondo){
  let p;try{p=doc.getImageProperties(src)}catch{return false}
  const k=Math.min(w/p.width,h/p.height),iw=p.width*k,ih=p.height*k;
  if(fondo){doc.setFillColor(fondo);doc.rect(x,y,w,h,"F")}
  doc.addImage(src,p.fileType||"JPEG",x+(w-iw)/2,y+(h-ih)/2,iw,ih,undefined,"FAST");return true;
}
async function portada(doc,o,items,C,CL,CM){
  doc.setFillColor(C);doc.rect(0,0,210,190,"F");
  doc.saveGraphicsState();doc.setGState(new doc.GState({opacity:.14}));doc.setFillColor("#ffffff");
  doc.circle(185,25,55,"F");doc.circle(10,170,45,"F");doc.circle(105,-5,30,"F");doc.restoreGraphicsState();
  doc.setTextColor("#ffffff");doc.setFont("times","bold");doc.setFontSize(40);
  const tl=doc.splitTextToSize(limpia(o.titulo)||"Nuestro album",170).slice(0,2),dos=tl.length>1;if(dos)doc.setFontSize(32);
  doc.text(tl,105,dos?32:40,{align:"center",lineHeightFactor:1.1});const yb=dos?58:56;
  doc.setFont("helvetica","normal");doc.setFontSize(12);
  doc.text(limpia(`Para ${o.nombre}, con todo mi amor`),105,yb,{align:"center"});
  corazon(doc,105,yb+10,9,"#F4A9D0");
  // marco tipo polaroid
  doc.setFillColor("#e6dfee");doc.roundedRect(47,84,120,112,2,2,"F");
  doc.setFillColor("#ffffff");doc.roundedRect(45,80,120,112,2,2,"F");
  const conFoto=[...items].reverse().find(r=>r.fav&&(r.fotos?.[0]||r.foto))||[...items].reverse().find(r=>r.fotos?.[0]||r.foto);
  let ok=false;
  if(conFoto){try{const src=await o.reducir(conFoto.fotos?.[0]||conFoto.foto,1000);ok=ponFoto(doc,src,50,85,110,90,CL)}catch{}}
  if(!ok){doc.setFillColor(CL);doc.rect(50,85,110,90,"F");corazon(doc,105,128,46,CM)}
  doc.setTextColor(C);doc.setFont("times","italic");doc.setFontSize(13);
  doc.text(limpia(`Desde el ${corta(o.inicio)}`),105,184,{align:"center"});
  // pie de la portada
  doc.setFont("helvetica","bold");doc.setFontSize(24);doc.setTextColor(C);
  doc.text(`${o.dias} d\xEDas juntos`,105,226,{align:"center"});
  doc.setFont("helvetica","normal");doc.setFontSize(11);doc.setTextColor("#2A1A35");
  doc.text(`${items.length} ${items.length===1?"recuerdo":"recuerdos"} guardados`,105,236,{align:"center"});
  corazon(doc,105,252,10,CM);
  doc.setFontSize(8);doc.setTextColor("#a090b0");
  doc.text(limpia(`Creado el ${corta(o.hoy)}`),105,285,{align:"center"});
}
async function bloque(doc,r,y0,o,C,CL,CM){
  const X=16,W=178,H=128;
  doc.setFillColor("#ffffff");doc.setDrawColor(CM);doc.setLineWidth(.3);doc.roundedRect(X,y0,W,H,3,3,"FD");
  const fotos=r.fotos?.length?r.fotos:(r.foto?[r.foto]:[]);
  let main=null;if(fotos[0]){try{main=await o.reducir(fotos[0],900)}catch{}}
  let thumbs=[];
  if(main)for(const f of fotos.slice(1,5)){try{thumbs.push(await o.reducir(f,260))}catch{}}
  let ty;
  if(main){
    const ph=thumbs.length?58:74;
    if(!ponFoto(doc,main,X+5,y0+5,W-10,ph,CL)){doc.setFillColor(CL);doc.rect(X+5,y0+5,W-10,ph,"F")}
    ty=y0+5+ph;
    if(thumbs.length){let x=X+5;const ty2=ty+3;for(const t of thumbs){ponFoto(doc,t,x,ty2,30,20,CL);x+=33}ty=ty2+20}
  }else{
    doc.setFillColor(CL);doc.roundedRect(X+5,y0+5,W-10,34,2,2,"F");corazon(doc,X+W/2,y0+22,22,CM);ty=y0+39;
  }
  let y=ty+8;
  doc.setFont("times","bold");doc.setFontSize(15);doc.setTextColor(C);
  const tl=doc.splitTextToSize(limpia(r.titulo),W-10).slice(0,2);doc.text(tl,X+5,y);y+=tl.length*6.2;
  doc.setFont("helvetica","italic");doc.setFontSize(9);doc.setTextColor("#7a6a88");doc.text(limpia(larga(r.fecha)),X+5,y);y+=5;
  const meta=[...(r.etiquetas||[]).map(k=>o.etiquetas?.[k]).filter(Boolean),r.lugar?.nombre].filter(Boolean).join("  -  ");
  if(meta){doc.setFont("helvetica","bold");doc.setFontSize(8.5);doc.setTextColor(C);doc.text(limpia(meta),X+5,y);y+=5}
  const nota=limpia(r.nota);
  if(nota){
    doc.setFont("helvetica","normal");doc.setFontSize(9.5);doc.setTextColor("#2A1A35");
    let ls=doc.splitTextToSize(nota,W-10);const cab=Math.max(1,Math.floor((y0+H-4-y)/4.3));
    if(ls.length>cab){ls=ls.slice(0,cab);ls[cab-1]=ls[cab-1].replace(/\s*\S*$/,"")+"..."}
    doc.text(ls,X+5,y+1);
  }
}
async function crearAlbum(lista,o){
  const{jsPDF:J}=await precarga(async()=>{const{jsPDF:e}=await import("./jspdf.es.min-C7jvmPEA.js");return{jsPDF:e}},__vite__mapDeps([0,1,2]),import.meta.url);
  const doc=new J({unit:"mm",format:"a4"});
  const C=o.color||"#7B4BB7",CL=mezcla(C,.88),CM=mezcla(C,.6);
  doc.setProperties({title:limpia(o.titulo)||"Nuestro album"});
  const items=[...lista].sort((a,b)=>a.fecha.localeCompare(b.fecha)||a.id-b.id);
  await portada(doc,o,items,C,CL,CM);
  for(let i=0;i<items.length;i+=2){
    doc.addPage();doc.setFillColor("#ffffff");doc.rect(0,0,210,297,"F");
    await bloque(doc,items[i],16,o,C,CL,CM);
    if(items[i+1])await bloque(doc,items[i+1],153,o,C,CL,CM);
    o.progreso?.(Math.min(i+2,items.length),items.length);
  }
  doc.addPage();doc.setFillColor("#ffffff");doc.rect(0,0,210,297,"F");
  corazon(doc,105,120,40,CM);
  doc.setFont("times","italic");doc.setFontSize(34);doc.setTextColor(C);doc.text("Continuar\xE1...",105,170,{align:"center"});
  doc.setFont("helvetica","normal");doc.setFontSize(11);doc.setTextColor("#7a6a88");
  doc.text("Lo mejor todav\xEDa est\xE1 por escribirse.",105,182,{align:"center"});
  const n=doc.getNumberOfPages();
  for(let p=2;p<=n;p++){doc.setPage(p);doc.setFont("helvetica","normal");doc.setFontSize(8);doc.setTextColor("#a090b0");
    if(p<n)doc.text(limpia(o.titulo),16,10);doc.text(`- ${p-1} -`,105,291,{align:"center"})}
  return doc.output("blob");
}
export{crearAlbum};

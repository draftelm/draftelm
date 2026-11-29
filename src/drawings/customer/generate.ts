import type { FurnitureResult,PanelComponent } from "../../furniture";
import type { PanelManufacturingDocument,PanelManufacturingProperties } from "../../manufacturing";
import { manufacturingFingerprint } from "../../manufacturing";
import { drawingSourceBinding } from "../audiences";
import { bounds2,bounds3,isometricLines,orthographicLines,projectPoint } from "../projections";
import { wrapDrawingText } from "../layout";
import type { Point2,Projection,Rect } from "../types";
import { parseCustomerPreferences } from "./preferences";
import { visibleCustomerFaces } from "./surfaces";
import type { AppearanceRole,CustomerDrawingDocumentV1,CustomerDrawingPreferencesV1,CustomerEntity,CustomerMaterialSummary,CustomerSheet,CustomerSheetId } from "./types";

const ink="#26353c",muted="#58676c",accent="#316b70";
export const REPRESENTATIVE_COLOURS:Record<AppearanceRole,string>={carcass:"#d5c7b2",fronts:"#91aaa6",interiors:"#e5dac6"};
export const formatCustomerDimension=(n:number)=>String(Number(n.toFixed(3)));
export const customerRole=(p:PanelComponent):AppearanceRole=>p.id.endsWith("/front")?"fronts":p.assemblyId==="chest/carcass"?"carcass":"interiors";
function shade(hex:string,factor:number){return"#"+[1,3,5].map(i=>Math.min(255,Math.round(parseInt(hex.slice(i,i+2),16)*factor)).toString(16).padStart(2,"0")).join("");}
function sourceLabel(text:string){let n=2166136261;for(const c of text)n=Math.imul(n^c.charCodeAt(0),16777619);return(n>>>0).toString(16).toUpperCase().padStart(8,"0");}
const status=(s:string)=>s==="verified"?"supplied verification":s==="provisional"?"provisional":"not specified";
function materialText(p:PanelManufacturingProperties):string{
  if(p.material.status==="unassigned")return"Material: Not specified";
  const m=p.material.value,ref=m.catalogue,definition=ref?.entry.specification,product=definition&&definition.status!=="unassigned"?definition.value.product:undefined;
  const facts=product?Object.entries(product).filter(([key])=>key!=="schemaVersion").map(([key,value])=>`${key}: ${value}`):[];
  return[`Material: ${m.description||ref?.entry.name||m.stockMaterialId} (${status(p.material.status)})`,...facts,...(m.manufacturerCodes.length?[m.manufacturerCodes.map(c=>`${c.manufacturerId}: ${c.code}`).join("; ")]:[]),...(definition&&definition.status!=="unassigned"&&definition.value.appearance?[`Appearance description: ${definition.value.appearance} (${status(definition.status)})`]:[])].join("\n");
}
function finishText(p:PanelManufacturingProperties){return p.faces.map(f=>{const label=f.faceId.endsWith(":a")?"A":"B",s=f.finish;if(s.status==="unassigned")return`${label}: Not specified`;if(s.value.kind==="none")return`${label}: No applied finish (${status(s.status)})`;const a=s.value.appearance;return`${label}: ${s.value.catalogue?.entry.name||s.value.specificationId}${a.status!=="unassigned"&&a.value?"; "+a.value:""} (${status(s.status)})`;}).join("; ");}
export function customerMaterialSummaries(panels:PanelComponent[],applied:PanelManufacturingDocument):CustomerMaterialSummary[]{
  const groups=new Map<string,CustomerMaterialSummary>();
  for(const panel of panels){const record=applied.panels.find(p=>p.componentId===panel.id)!;const role=panel.id==="chest/carcass/back"?"Back":({carcass:"Carcass",fronts:"Drawer fronts",interiors:"Drawer boxes"}[customerRole(panel)]),text=materialText(record)+"\nFinish "+finishText(record),key=role+text,old=groups.get(key);if(old)old.panelIds.push(panel.id);else groups.set(key,{label:role,panelIds:[panel.id],text});}
  return [...groups.values()];
}
function addText(sheet:CustomerSheet,text:string,x:number,y:number,size=3.2,bold=false,colour=ink,align?:"middle"|"right",rotation?:number){sheet.entities.push({kind:"text",text,at:{x,y},size,bold,colour,...(align?{align}:{}),...(rotation?{rotation}:{})});}
function line(sheet:CustomerSheet,from:Point2,to:Point2,width=.25,colour=ink){sheet.entities.push({kind:"line",from,to,width,colour});}
function wrapped(sheet:CustomerSheet,text:string,x:number,y:number,width:number,size=3.2,bold=false,colour=ink){const lines=wrapDrawingText(text,width,size);lines.forEach((t,i)=>addText(sheet,t,x,y+i*size*1.5,size,bold,colour));return y+lines.length*size*1.5;}
function view(sheet:CustomerSheet,panels:PanelComponent[],all:PanelComponent[],projection:Projection,frame:Rect,prefs:CustomerDrawingPreferencesV1,scaleOverride?:number){
  const edges=projection==="isometric"?isometricLines(panels,"visible-edges"):orthographicLines(panels,projection),bb=bounds2(edges.flatMap(e=>[e.from,e.to])),w=bb.max.x-bb.min.x,h=bb.max.y-bb.min.y,scale=scaleOverride??Math.min((frame.width-4)/w,(frame.height-4)/h);
  const map=(p:Point2)=>({x:frame.x+(frame.width-w*scale)/2+(p.x-bb.min.x)*scale,y:frame.y+(frame.height-h*scale)/2+(bb.max.y-p.y)*scale});
  const index=new Map(panels.map(p=>[p.id,p]));
  const faces=new Map<string,Extract<CustomerEntity,{kind:"polygon"}>>();
  for(const face of visibleCustomerFaces(panels,projection)){const role=customerRole(index.get(face.componentId)!),base=prefs.colours[role]??REPRESENTATIVE_COLOURS[role],factor=face.axis==="y"?1.1:face.axis==="x"?.82:1,points=face.points.map(p=>map(projectPoint(p,projection))),key=face.componentId+face.axis,old=faces.get(key);if(old)old.contours!.push(points);else faces.set(key,{kind:"polygon",componentId:face.componentId,points,contours:[points],colour:prefs.colourMode==="monochrome"?shade("#e5e5e5",factor):shade(base,factor)});}
  sheet.entities.push(...faces.values());
  for(const edge of edges)sheet.entities.push({kind:"line",from:map(edge.from),to:map(edge.to),width:.22,colour:ink,componentId:edge.references[0]?.componentId});
  const info={id:`${sheet.id}-${projection}-${sheet.views.length+1}`,projection,frame,scale,panelIds:panels.map(p=>p.id),omittedPanelIds:all.filter(p=>!index.has(p.id)).map(p=>p.id)};sheet.views.push(info);return {map,bounds:bb,scale};
}
function horizontal(sheet:CustomerSheet,x1:number,x2:number,y:number,label:string){line(sheet,{x:x1,y},{x:x2,y},.2);for(const [x,sign]of [[x1,1],[x2,-1]]){line(sheet,{x,y},{x:x+sign*2,y:y-1},.2);line(sheet,{x,y},{x:x+sign*2,y:y+1},.2);}addText(sheet,label,(x1+x2)/2,y-2.5,3.1,false,ink,"middle");}
function vertical(sheet:CustomerSheet,y1:number,y2:number,x:number,label:string){line(sheet,{x,y:y1},{x,y:y2},.2);for(const [y,sign]of [[y1,1],[y2,-1]]){line(sheet,{x,y},{x:x-1,y:y+sign*2},.2);line(sheet,{x,y},{x:x+1,y:y+sign*2},.2);}addText(sheet,label,x-2.5,(y1+y2)/2,3.1,false,ink,"middle",-90);}
export function generateCustomerDrawings(source:FurnitureResult,applied:PanelManufacturingDocument,preferences:CustomerDrawingPreferencesV1,project:{id:string;name:string}):{document:CustomerDrawingDocumentV1|null;issues:string[]}{
 try{
  const prefs=parseCustomerPreferences(preferences),binding=drawingSourceBinding(source,applied),panels=source.components.filter((p):p is PanelComponent=>p.kind==="panel"),allBounds=bounds3(panels),carcassBounds=bounds3(panels.filter(p=>p.assemblyId==="chest/carcass"));
  if(!project.id||!project.name||project.name.length>120)throw Error("Customer drawings require a valid project identity.");
  const extent=(b:ReturnType<typeof bounds3>)=>({width:b.max.x-b.min.x,height:b.max.y-b.min.y,depth:b.max.z-b.min.z});
  const envelope=extent(allBounds),carcass=extent(carcassBounds),drawers=source.assemblies.filter(a=>a.componentIds.some(id=>id.endsWith("/box-front"))),summaries=customerMaterialSummaries(panels,applied),fingerprint=manufacturingFingerprint({recipe:"customer-presentation-1",source:binding,preferences:prefs,project}),sourceKey=sourceLabel(manufacturingFingerprint(binding));
  const W=prefs.paper==="A3"?420:297,H=prefs.paper==="A3"?297:210,M=prefs.paper==="A3"?14:12,bodyW=W-2*M,footerY=H-22,title=prefs.metadata.title.trim()||project.name,sheets:CustomerSheet[]=[];
  const make=(id:string,family:CustomerSheetId,subject:string)=>{const s:CustomerSheet={id,family,title:subject,format:prefs.paper,widthMm:W,heightMm:H,page:0,total:0,entities:[],views:[]};const titleSize=prefs.paper==="A3"?7:5.5,titleWidth=bodyW*.67;
    addText(s,"CUSTOMER DRAWINGS",M,M,2.8,true,accent);let y=wrapped(s,title,M,M+10,titleWidth,titleSize,true);const companyEnd=prefs.metadata.company?wrapped(s,prefs.metadata.company,W-M-bodyW*.29,M+1,bodyW*.29,3.3,true):M;
    y=Math.max(y,companyEnd)+2;if(prefs.metadata.customer)y=wrapped(s,"Customer: "+prefs.metadata.customer,M,y,bodyW,3);if(prefs.metadata.reference)y=wrapped(s,"Project reference: "+prefs.metadata.reference,M,y,bodyW,3);
    y+=2;line(s,{x:M,y},{x:W-M,y},.5,prefs.colourMode==="monochrome"?ink:accent);addText(s,`${id}  /  ${subject}`,M,y+6,3.3,true);const top=y+13,bottom=footerY-6;if(bottom-top<55)throw Error("Customer metadata leaves insufficient readable page space. Shorten the title or references.");
    line(s,{x:M,y:footerY},{x:W-M,y:footerY},.3);addText(s,"Design proposal - Not for manufacture",M,footerY+5,3.1,true);addText(s,`${id}  |  Revision ${prefs.metadata.revision}  |  Source ${sourceKey}`,M,footerY+11,2.8,false,muted);
    addText(s,prefs.colourMode==="monochrome"?"Appearance: monochrome illustrative shading; actual finishes are not depicted.":Object.keys(prefs.colours).length?"Appearance: user-indicative colours; remaining colours are representative.":"Appearance: representative colours; no verified product colour match.",M,footerY+17,2.8,false,muted);
    sheets.push(s);return{s,top,bottom,height:bottom-top};};
  if(prefs.selectedSheets.includes("CD-001")){
    const {s,top,bottom,height}=make("CD-001","CD-001","Product presentation"),leftW=bodyW*.65,rightX=M+leftW+9,rightW=W-M-rightX;
    view(s,panels,panels,"isometric",{x:M,y:top,width:leftW,height:height-38},prefs);addText(s,"Illustrative appearance - no supplier texture or verified colour match",M,bottom-30,2.8,false,muted);addText(s,"Fitted isometric presentation - not a measuring view",M,bottom-24,2.8,false,muted);
    addText(s,`${drawers.length} drawers  /  single-column chest`,M,bottom-17,3.3,true);addText(s,`Closed envelope: ${formatCustomerDimension(envelope.width)} W x ${formatCustomerDimension(envelope.height)} H x ${formatCustomerDimension(envelope.depth)} D mm`,M,bottom-10,3.2,true);
    addText(s,`Carcass: ${formatCustomerDimension(carcass.width)} x ${formatCustomerDimension(carcass.height)} x ${formatCustomerDimension(carcass.depth)} mm (nominal)`,M,bottom-4,2.8,false,muted);
    let active=s,x=rightX,y=top+2,width=rightW,limit=bottom,continuation=0;
    const continuationPage=()=>{if(++continuation>64)throw Error("Customer material/notes content exceeds 64 continuation sheets.");const next=make(`CD-001-C${String(continuation).padStart(2,"0")}`,"CD-001","Materials, finishes and notes - continued");active=next.s;x=M;y=next.top+2;width=bodyW;limit=next.bottom;};
    const flow=(text:string,bold=false,size=3)=>{const lines=wrapDrawingText(text,width,size);for(const text of lines){if(y+size*1.5>limit)continuationPage();addText(active,text,x,y,size,bold);y+=size*1.5;}y+=2;};
    flow("MATERIALS & FINISHES",true,3.2);for(const summary of summaries){flow(`${summary.label} / ${summary.panelIds.length} ${summary.panelIds.length===1?"panel":"panels"}`,true);flow(summary.text);}
    flow(prefs.colourMode==="monochrome"?"Monochrome presentation. Shading is illustrative.":Object.keys(prefs.colours).length?"User-specified visual colours are indicative. Remaining colours are representative.":"Representative colours only. Exact product colour is not verified.");
    if(prefs.metadata.notes){flow("CUSTOMER NOTES",true);flow(prefs.metadata.notes);}
  }
  if(prefs.selectedSheets.includes("CD-002")){
    const {s,top,height}=make("CD-002","CD-002","Overall arrangement"),gap=14,frontW=bodyW*.58,rightW=bodyW-frontW-gap,topH=height*.39,lowerH=height-topH-14;
    const frames:Record<"front"|"right"|"top",Rect>={front:{x:M+14,y:top+topH+14,width:frontW-20,height:lowerH-15},right:{x:M+frontW+gap,y:top+topH+14,width:rightW-10,height:lowerH-15},top:{x:M+14,y:top+3,width:frontW-20,height:topH-10}};
    const fit=Math.min(frames.front.width/envelope.width,frames.front.height/envelope.height,frames.right.width/envelope.depth,frames.right.height/envelope.height,frames.top.width/envelope.width,frames.top.height/envelope.depth)*.88;
    const denominators=[1,2,5,10,15,20,25,50,100,200,500,1000],den=denominators.find(n=>1/n<=fit);if(!den)throw Error("Furniture envelope cannot fit readable supported Customer scales.");
    for(const projection of ["top","front","right"] as const){const frame=frames[projection],v=view(s,panels,panels,projection,frame,prefs,1/den);addText(s,`${projection==="top"?"PLAN":projection==="right"?"RIGHT SIDE":"FRONT"}  /  1:${den}`,frame.x,frame.y-2,2.8,true);
      if(projection==="front"){const a=v.map(v.bounds.min),b=v.map(v.bounds.max);horizontal(s,a.x,b.x,frame.y+frame.height+6,formatCustomerDimension(envelope.width));vertical(s,b.y,a.y,frame.x-7,formatCustomerDimension(envelope.height));}
      if(projection==="right"){const a=v.map(v.bounds.min),b=v.map(v.bounds.max);horizontal(s,a.x,b.x,frame.y+frame.height+6,formatCustomerDimension(envelope.depth));}
    }
    addText(s,"Third-angle arrangement / nominal closed external dimensions in mm",M+frontW+gap,top+5,2.6,false,muted);wrapped(s,"Dimensions include represented projecting fronts. No finished-size tolerance or manufacturing allowance is specified.",M+frontW+gap,top+12,rightW,2.8,false,muted);
  }
  if(prefs.selectedSheets.includes("CD-003")){
    if(!drawers.length)throw Error("Customer interior configuration is unsupported for this source.");
    const {s,top,bottom,height}=make("CD-003","CD-003","Interior configuration"),leftW=bodyW*.64,visible=panels.filter(p=>p.id!=="chest/carcass/top"&&p.id!=="chest/carcass/right"&&!p.id.endsWith("/front")&&!(p.assemblyId!=="chest/carcass"&&p.id.endsWith("/right")));
    view(s,visible,panels,"isometric",{x:M,y:top,width:leftW,height:height-27},prefs);wrapped(s,"Cutaway: top, right carcass side, decorative fronts and right drawer walls omitted. Remaining panels stay in their closed assembled positions.",M,bottom-20,leftW,2.8,false,muted);
    const x=M+leftW+10,w=W-M-x;let y=top+3;addText(s,`${drawers.length} actual drawer boxes`,x,y,3.5,true);y+=9;
    y=wrapped(s,"No illustrative drawer extension, runner travel or hardware is added.",x,y,w,3,false,muted)+3;
    for(const [i,a]of drawers.entries()){const box=panels.filter(p=>p.assemblyId===a.id&&!p.id.endsWith("/front")),b=bounds3(box),e=extent(b);y=wrapped(s,`Drawer ${i+1} (bottom to top): ${formatCustomerDimension(e.width)} x ${formatCustomerDimension(e.height)} x ${formatCustomerDimension(e.depth)} mm nominal box envelope`,x,y,w,2.9)+3;if(y>bottom)throw Error("Drawer summary cannot fit this paper size; choose A3 or fewer Customer sheets.");}
  }
  sheets.forEach((s,i)=>{s.page=i+1;s.total=sheets.length;addText(s,`${i+1} / ${sheets.length}`,W-M,footerY+11,2.8,false,muted,"right");if(prefs.colourMode==="monochrome")for(const e of s.entities){const g=Math.round(parseInt(e.colour.slice(1,3),16)*.2126+parseInt(e.colour.slice(3,5),16)*.7152+parseInt(e.colour.slice(5,7),16)*.0722).toString(16).padStart(2,"0");e.colour="#"+g.repeat(3);}});
  const pdfIssues=[...new Set(sheets.flatMap(s=>s.entities.filter((e):e is Extract<CustomerEntity,{kind:"text"}>=>e.kind==="text").filter(e=>/[^\x20-\x7e\u00a0-\u00ff\u2013\u2014]/.test(e.text)).map(()=>"PDF uses the current Helvetica vector font. Unsupported characters remain in preview; use supported text before export.")))];
  const outputFingerprint=manufacturingFingerprint({recipe:"customer-presentation-1",input:fingerprint,sheets});
  return{document:{schemaVersion:1,audience:"customer",recipeVersion:"customer-presentation-1",project:{...project},source:binding,preferences:prefs,inputFingerprint:fingerprint,outputFingerprint,sourceLabel:sourceKey,envelope:{...envelope,units:"mm",status:"nominal-closed-panel-envelope"},carcass,drawerCount:drawers.length,materialSummaries:summaries,sheets,pdfIssues,status:"Design proposal - Not for manufacture",manufacturingReady:false,complianceVerified:false},issues:[]};
 }catch(e){return{document:null,issues:[e instanceof Error?e.message:"Customer drawing generation failed."]};}
}

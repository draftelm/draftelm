import { PDFDocument,StandardFonts,rgb,degrees } from "pdf-lib";
import { MM_TO_PT,pdfText } from "../pdf";
import type { CustomerDrawingDocumentV1 } from "./types";
import { manufacturingFingerprint } from "../../manufacturing";

const colour=(hex:string)=>rgb(...[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255) as [number,number,number]);
/** A separate colour-vector writer; original Manufacturing exporter is untouched. */
export async function exportCustomerDrawingPDF(document:CustomerDrawingDocumentV1):Promise<Uint8Array>{
  if(document.schemaVersion!==1||document.recipeVersion!=="customer-presentation-1"||document.status!=="Design proposal - Not for manufacture"||document.audience!=="customer"||document.manufacturingReady||document.complianceVerified||!document.sheets.length||document.pdfIssues.length)throw Error(document.pdfIssues.join(" ")||"Only current Customer design proposals can be exported.");
  if(document.inputFingerprint!==manufacturingFingerprint({recipe:"customer-presentation-1",source:document.source,preferences:document.preferences,project:document.project})||document.outputFingerprint!==manufacturingFingerprint({recipe:"customer-presentation-1",input:document.inputFingerprint,sheets:document.sheets}))throw Error("Customer drawing inputs or vector output changed. Regenerate the proposal before export.");
  const pdf=await PDFDocument.create(),regular=await pdf.embedFont(StandardFonts.Helvetica),bold=await pdf.embedFont(StandardFonts.HelveticaBold);
  pdf.setTitle(`${document.preferences.metadata.title||document.project.name} - Customer Drawings`);pdf.setCreator("DRAFTELM Customer Drawings");pdf.setSubject(`Design proposal - Not for manufacture. Source ${document.sourceLabel}; exact provenance attached. Indicative appearance, no standards conformity claim.`);
  if(document.preferences.metadata.company)pdf.setAuthor(pdfText(document.preferences.metadata.company));
  for(const sheet of document.sheets){const page=pdf.addPage([sheet.widthMm*MM_TO_PT,sheet.heightMm*MM_TO_PT]),y=(n:number)=>(sheet.heightMm-n)*MM_TO_PT;
    for(const e of sheet.entities){if(e.kind==="line")page.drawLine({start:{x:e.from.x*MM_TO_PT,y:y(e.from.y)},end:{x:e.to.x*MM_TO_PT,y:y(e.to.y)},thickness:e.width*MM_TO_PT,color:colour(e.colour)});
      else if(e.kind==="polygon"){const data=(e.contours??[e.points]).map(points=>points.map((p,i)=>`${i?"L":"M"} ${p.x*MM_TO_PT} ${p.y*MM_TO_PT}`).join(" ")+" Z").join(" ");page.drawSvgPath(data,{x:0,y:sheet.heightMm*MM_TO_PT,color:colour(e.colour)});}
      else{if(pdfText(e.text)!==e.text)throw Error("Customer PDF text contains unsupported characters; no text was substituted.");const font=e.bold?bold:regular,size=e.size*MM_TO_PT,advance=e.align==="middle"?font.widthOfTextAtSize(e.text,size)/2:e.align==="right"?font.widthOfTextAtSize(e.text,size):0,angle=-(e.rotation??0)*Math.PI/180;page.drawText(e.text,{x:e.at.x*MM_TO_PT-Math.cos(angle)*advance,y:y(e.at.y)-Math.sin(angle)*advance,font,size,color:colour(e.colour),rotate:degrees(-(e.rotation??0))});}
    }
  }
  await pdf.attach(new TextEncoder().encode(JSON.stringify({format:"DRAFTELM-CUSTOMER-PROVENANCE",schemaVersion:1,recipeVersion:document.recipeVersion,project:document.project,source:document.source,preferences:document.preferences,inputFingerprint:document.inputFingerprint,views:document.sheets.map(s=>({id:s.id,views:s.views})),status:document.status,manufacturingReady:false})),"DRAFTELM-customer-source.json",{mimeType:"application/json",description:"Exact design-proposal source and presentation provenance; not manufacturing approval"});
  return pdf.save({useObjectStreams:false});
}
export function customerPDFFilename(document:CustomerDrawingDocumentV1){const safe=(s:string)=>s.normalize("NFKD").replace(/[^a-zA-Z0-9_-]+/g,"-").slice(0,64)||"Project";return`${safe(document.project.name)}-${safe(document.project.id)}-Customer-Drawings-${safe(document.preferences.metadata.revision)}.pdf`;}

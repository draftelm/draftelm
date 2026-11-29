import type { CustomerDrawingPreferencesV1 } from "./types";
import { CUSTOMER_SHEETS } from "./types";

export function defaultCustomerPreferences(company=""): CustomerDrawingPreferencesV1 {
  return { schemaVersion:1,selectedSheets:CUSTOMER_SHEETS.map(s=>s.id),paper:"A3",colourMode:"colour",metadata:{title:"",company,customer:"",reference:"",revision:"A",notes:""},colours:{} };
}
const record=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==="object"&&!Array.isArray(v);
function shape(v:unknown,required:string[],optional:string[]=[]):asserts v is Record<string,unknown>{if(!record(v)||required.some(k=>!Object.prototype.hasOwnProperty.call(v,k))||Object.keys(v).some(k=>![...required,...optional].includes(k)))throw Error("Customer drawing preferences contain missing or unsupported fields.");}
/** Strict, bounded, versioned optional project-v1 extension. Never default-fill imports. */
export function parseCustomerPreferences(value:unknown):CustomerDrawingPreferencesV1 {
  shape(value,["schemaVersion","selectedSheets","paper","colourMode","metadata","colours"]);
  if(value.schemaVersion!==1)throw Error("Unsupported Customer drawing preference version.");
  if(!["A3","A4"].includes(String(value.paper))||!["colour","monochrome"].includes(String(value.colourMode)))throw Error("Unsupported Customer paper or colour mode.");
  if(!Array.isArray(value.selectedSheets)||value.selectedSheets.length<1||value.selectedSheets.length>3||new Set(value.selectedSheets).size!==value.selectedSheets.length||value.selectedSheets.some(id=>!CUSTOMER_SHEETS.some(s=>s.id===id)))throw Error("Choose one or more supported, unique Customer sheets.");
  shape(value.metadata,["title","company","customer","reference","revision","notes"]);
  for(const [key,max]of [["title",120],["company",120],["customer",120],["reference",80],["revision",16],["notes",1600]] as const){const t=value.metadata[key];if(typeof t!=="string"||t.length>max||/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(t)||key!=="notes"&&/[\r\n]/.test(t)||key==="revision"&&!t.trim())throw Error(`Customer ${key} must be valid text of at most ${max} characters.`);}
  shape(value.colours,[],["carcass","fronts","interiors"]);
  for(const colour of Object.values(value.colours))if(typeof colour!=="string"||!/^#[0-9a-fA-F]{6}$/.test(colour))throw Error("Customer colours must use six-digit hexadecimal values.");
  // Export order is stable, independent of checkbox/import order.
  return {...structuredClone(value) as unknown as CustomerDrawingPreferencesV1,selectedSheets:CUSTOMER_SHEETS.filter(s=>(value.selectedSheets as string[]).includes(s.id)).map(s=>s.id)};
}

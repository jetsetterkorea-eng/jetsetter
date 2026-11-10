import {JWT} from 'google-auth-library';
import {HEADERS,rowFor} from './applications.mjs';
export async function saveApplication(data, policyVersion) {
  const auth = new JWT({email:process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,key:process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g,'\n'),scopes:['https://www.googleapis.com/auth/spreadsheets']});
  const base = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(process.env.GOOGLE_SHEETS_ID)}`;
  const sheetName = '신청접수';
  const header = await auth.request({url:base+'/values/'+encodeURIComponent(`'${sheetName}'!A1:P1`)});
  if (JSON.stringify(header.data.values?.[0]) !== JSON.stringify(HEADERS)) throw Error('SHEET_HEADER_MISMATCH');
  const metadata = await auth.request({url:base,params:{fields:'sheets.properties'}});
  const sheetId = metadata.data.sheets.find(s=>s.properties.title===sheetName)?.properties.sheetId;
  if (sheetId === undefined) throw Error('SHEET_NOT_FOUND');
  // A unique named range and append occur atomically. Concurrent retries cannot append twice.
  const marker = 'application_' + data.requestId.replaceAll('-','');
  try {
    await auth.request({url:base+':batchUpdate',method:'POST',data:{requests:[
      {addNamedRange:{namedRange:{name:marker,range:{sheetId,startRowIndex:0,endRowIndex:1,startColumnIndex:0,endColumnIndex:1}}}},
      {appendCells:{sheetId,rows:[{values:rowFor(data,policyVersion).map(value=>({userEnteredValue:{stringValue:value}}))}],fields:'userEnteredValue'}}
    ]}});
  } catch (error) {
    // If an acknowledgement was lost, resolve only this request's durable marker.
    const existing = await auth.request({url:base,params:{fields:'namedRanges.name'}});
    if (!existing.data.namedRanges?.some(r=>r.name===marker)) throw error;
  }
}

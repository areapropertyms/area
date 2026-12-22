/*
 * Bind to the existing AREA spreadsheet (Extensions > Apps Script).
 * Run setupAREA once, then test sendAreaReports manually.
 * This reports rows individually per channel, not cumulative historical files.
 */
const AREA_HEADERS = {
  Leads: ['ID','Name','Phone','Source','CreatedAt','EmailStatus','WhatsAppStatus'],
  Enquiries: ['ID','Name','Phone','Email','Address','Property','Message','CreatedAt','EmailStatus','WhatsAppStatus'],
  OwnerRequests: ['ID','Name','Phone','Email','ListingPurpose','PropertyType','PropertyAddress','PropertySize','ExpectedPrice','AdditionalDetails','CreatedAt','Status','EmailStatus','WhatsAppStatus']
};
const AREA_ZONE = 'Asia/Kolkata';
function setupAREA() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw Error('Open Apps Script from the AREA spreadsheet.');
  Object.entries(AREA_HEADERS).forEach(([name, headers]) => {
    const sh = ss.getSheetByName(name) || ss.insertSheet(name);
    if (sh.getLastRow() === 0) sh.getRange(1,1,1,headers.length).setValues([headers]);
    validateHeaders_(sh, headers);
    sh.setFrozenRows(1);
  });
  PropertiesService.getScriptProperties().setProperty('AREA_SPREADSHEET_ID', ss.getId());
  ScriptApp.getProjectTriggers().filter(t=>t.getHandlerFunction()==='sendAreaReports').forEach(t=>ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('sendAreaReports').timeBased().everyDays(1).atHour(18).nearMinute(0).inTimezone(AREA_ZONE).create();
}
function validateHeaders_(sh, headers) {
  const found=sh.getRange(1,1,1,headers.length).getDisplayValues()[0];
  if(found.join('|')!==headers.join('|'))throw Error('Header mismatch in '+sh.getName()+'. Back up and align columns before running.');
}
function getPending_(ss, channel) {
  const pending=[];
  for(const [name,headers] of Object.entries(AREA_HEADERS)) {
    const sh=ss.getSheetByName(name); if(!sh)throw Error('Missing sheet '+name);
    validateHeaders_(sh,headers);
    if(sh.getLastRow()<2)continue;
    const values=sh.getRange(2,1,sh.getLastRow()-1,headers.length).getDisplayValues();
    const col=headers.indexOf(channel);
    values.forEach(row=> {
      if(row[0] && String(row[col]).trim().toUpperCase()==='PENDING'){
        const data={};headers.forEach((h,i)=>{if(!['EmailStatus','WhatsAppStatus'].includes(h))data[h]=row[i]});
        pending.push({sheet:name,id:row[0],data,col:col+1});
      }
    });
  }
  return pending;
}
function markArea_(ss,items) {
  const mark='SENT '+new Date().toISOString();
  for(const name of Object.keys(AREA_HEADERS)){
    const matches=items.filter(x=>x.sheet===name);if(!matches.length)continue;
    const sh=ss.getSheetByName(name),ids=sh.getRange(2,1,sh.getLastRow()-1,1).getDisplayValues().flat();
    const target=matches.map(x=>{const i=ids.indexOf(x.id);if(i<0)throw Error('Record removed during reporting: '+x.id);return sh.getRange(i+2,x.col).getA1Notation()});
    sh.getRangeList(target).setValue(mark);
  }
  SpreadsheetApp.flush();
}
function groupArea_(items){return Object.fromEntries(Object.keys(AREA_HEADERS).map(name=>[name,items.filter(x=>x.sheet===name).map(x=>x.data)]));}
function sendAreaReports() {
  const lock=LockService.getScriptLock();lock.waitLock(30000);
  const failures=[];
  try{
    const props=PropertiesService.getScriptProperties(),id=props.getProperty('AREA_SPREADSHEET_ID');
    if(!id)throw Error('Run setupAREA first');
    const ss=SpreadsheetApp.openById(id),date=Utilities.formatDate(new Date(),AREA_ZONE,'yyyy-MM-dd');
    const email=getPending_(ss,'EmailStatus');
    if(email.length){
      try{
        const to=props.getProperty('REPORT_EMAIL');if(!to)throw Error('REPORT_EMAIL is missing');
        const grouped=groupArea_(email);
        const attachments=Object.entries(grouped).map(([name,rows])=>Utilities.newBlob(JSON.stringify(rows,null,2),'application/json',name==='OwnerRequests'?'ownerRequests.json':name.toLowerCase()+'.json'));
        MailApp.sendEmail({to,subject:'AREA daily property report — '+date,
          body:'New unreported records: '+grouped.Leads.length+' brochure leads, '+grouped.Enquiries.length+' enquiries, '+grouped.OwnerRequests.length+' owner requests. The attached JSON files contain contact details. Keep them private.\nSheet: '+ss.getUrl(),attachments});
        markArea_(ss,email);
      }catch(e){failures.push('Email: '+e.message)}
    }
    const wa=getPending_(ss,'WhatsAppStatus');
    if(wa.length){
      try{
        const token=props.getProperty('WA_ACCESS_TOKEN'),phoneId=props.getProperty('WA_PHONE_NUMBER_ID'),
          to=props.getProperty('WA_RECIPIENT'),version=props.getProperty('WA_GRAPH_VERSION'),
          template=props.getProperty('WA_TEMPLATE_NAME')||'area_daily_report',language=props.getProperty('WA_TEMPLATE_LANGUAGE')||'en_US';
        if(!token||!phoneId||!to||!version)throw Error('WhatsApp configuration missing');
        const grouped=groupArea_(wa);
        const payload={messaging_product:'whatsapp',to,type:'template',template:{name:template,language:{code:language},components:[{type:'body',parameters:[date,String(grouped.Leads.length),String(grouped.Enquiries.length),String(grouped.OwnerRequests.length)].map(text=>({type:'text',text}))}]}};
        const r=UrlFetchApp.fetch('https://graph.facebook.com/'+version+'/'+phoneId+'/messages',{method:'post',contentType:'application/json',headers:{Authorization:'Bearer '+token},payload:JSON.stringify(payload),muteHttpExceptions:true});
        let response;try{response=JSON.parse(r.getContentText())}catch(e){throw Error('Invalid WhatsApp response')}
        if(r.getResponseCode()<200||r.getResponseCode()>=300||!response.messages?.[0]?.id)throw Error('WhatsApp request rejected (HTTP '+r.getResponseCode()+')');
        markArea_(ss,wa);
      }catch(e){failures.push('WhatsApp: '+e.message)}
    }
  }finally{lock.releaseLock()}
  if(failures.length)throw Error(failures.join('; '));
}

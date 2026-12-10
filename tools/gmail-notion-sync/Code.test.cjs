const fs=require('fs'),vm=require('vm'),assert=require('assert');
const rt=t=>({type:'rich_text',rich_text:[{plain_text:t}]});
function run(rows,{failSend=false,failSentPatch=false}={}){
  const sent=[],patches=[];
  const ctx={console,LockService:{getScriptLock:()=>({tryLock:()=>true,releaseLock(){}})},
    GmailApp:{sendEmail:(...a)=>{if(failSend)throw new Error('x');sent.push(a)}},
    PropertiesService:{getScriptProperties:()=>({getProperty:()=>'t'})},
    UrlFetchApp:{fetch:(url,o)=>{const body=JSON.parse(o.payload);let res={results:rows,has_more:false};
      if(o.method==='patch'){const s=body.properties.Statut.select.name;
        if(failSentPatch&&s==='Envoyé')return{getResponseCode:()=>500,getContentText:()=>'boom'};
        patches.push(s);res={}}
      else assert.deepStrictEqual(body.filter,{property:'Statut',select:{equals:'À expédier'}});
      return{getResponseCode:()=>200,getContentText:()=>JSON.stringify(res)}}}};
  vm.createContext(ctx);vm.runInContext(fs.readFileSync(require('path').join(__dirname,'Code.gs'),'utf8'),ctx);
  let error;try{ctx.sendQueuedEmails()}catch(e){error=e}
  return{sent,patches,error};
}
const row=(email,body='Bonjour A,\n\nTexte')=>({id:'1',properties:{Email:{type:'email',email},'Objet à envoyer':rt('Objet'),'Message à envoyer':rt(body)}});
let r=run([row('a@example.com')]);assert.strictEqual(r.sent.length,1);assert.deepStrictEqual(r.patches,['Envoi en cours','Envoyé']);
for(const bad of [row(''),row('a@example.com, b@example.com'),row('a@example.com',''),row('a@example.com','Bonjour «prénom»,')]){
  r=run([bad]);assert.strictEqual(r.sent.length,0);assert.deepStrictEqual(r.patches,['Erreur'])}
r=run([row('a@example.com')],{failSend:true});assert.deepStrictEqual(r.patches,['Envoi en cours','Erreur']);
r=run([row('a@example.com')],{failSentPatch:true});assert.strictEqual(r.sent.length,1);assert.deepStrictEqual(r.patches,['Envoi en cours']);assert(r.error);
console.log('all send cases pass');

const {initializeTestEnvironment,assertSucceeds,assertFails}=require('@firebase/rules-unit-testing');
const {doc,collection,collectionGroup,query,orderBy,getDocs,setDoc,getDoc,deleteDoc,writeBatch,serverTimestamp,Timestamp}=require('firebase/firestore');
const fs=require('node:fs');
let testEnvironment;
(async()=>{
 const env=testEnvironment=await initializeTestEnvironment({projectId:'demo-frifas',firestore:{host:'127.0.0.1',port:8080,rules:fs.readFileSync(__dirname+'/firestore.rules','utf8')}});
 const a=env.authenticatedContext('alice').firestore(),b=env.authenticatedContext('bob').firestore(),owner=env.authenticatedContext('zslxVPC5TOhFVefTSGqYAxjI6Xi1').firestore(),guest=env.unauthenticatedContext().firestore(),mod=env.authenticatedContext('mod1').firestore();
 const msg=(uid='alice')=>({uid,displayName:'Teste',photoData:'',text:'Olá',createdAt:serverTimestamp()});
 function send(db,uid='alice',extra={}){const ref=doc(collection(db,'chatMessages')),batch=writeBatch(db);batch.set(ref,{...msg(uid),...extra});batch.set(doc(db,'chatLimits',uid),{messageId:ref.id,lastSentAt:serverTimestamp()});return {ref,run:()=>batch.commit()};}
 const first=send(a);await assertSucceeds(first.run());await assertSucceeds(getDoc(doc(guest,'chatMessages',first.ref.id)));
 await assertFails(send(a).run());await assertFails(setDoc(doc(collection(a,'chatMessages')),msg()));await assertFails(deleteDoc(doc(a,'chatLimits','alice')));
 await assertFails(getDoc(doc(b,'chatLimits','alice')));await assertFails(send(b,'alice').run());await assertFails(send(guest).run());
 await assertFails(setDoc(first.ref,{text:'edit'},{merge:true}));await assertFails(deleteDoc(doc(b,'chatMessages',first.ref.id)));
 await env.withSecurityRulesDisabled(async c=>{await setDoc(doc(c.firestore(),'chatLimits','alice'),{messageId:first.ref.id,lastSentAt:Timestamp.fromMillis(Date.now()-6000)});});
 await assertFails(send(a,'alice',{text:'   \n  '}).run());await assertFails(send(a,'alice',{photoData:'a'.repeat(300001)}).run());await assertFails(send(a,'alice',{text:'a'.repeat(301)}).run());
 const second=send(a,'alice',{text:'multi\nline'});await assertSucceeds(second.run());
 function report(db,uid,id){const batch=writeBatch(db);batch.set(doc(db,'chatReports',id,'reporters',uid),{messageId:id,reporterUid:uid,reason:'spam',createdAt:serverTimestamp()});batch.set(doc(db,'reportLimits',uid),{messageId:id,lastReportedAt:serverTimestamp()});return batch.commit();}
 await assertFails(report(a,'alice',first.ref.id));await assertSucceeds(report(b,'bob',first.ref.id));await assertFails(report(b,'bob',second.ref.id));await assertFails(report(b,'bob',first.ref.id));
 const reportRef=doc(b,'chatReports',first.ref.id,'reporters','bob');await assertFails(getDoc(reportRef));await assertFails(getDoc(doc(guest,'chatReports',first.ref.id,'reporters','bob')));console.log('CHECK: owner report access');await assertSucceeds(getDoc(doc(owner,'chatReports',first.ref.id,'reporters','bob')));console.log('PASS: owner report access');
 // Moderator permissions are granted only by an owner-created role document.
 await env.withSecurityRulesDisabled(async c=>{await setDoc(doc(c.firestore(),'chatModerators','mod1'),{role:'moderator'});await setDoc(doc(c.firestore(),'chatMessages','mod-target'),{uid:'alice',displayName:'Alice',photoData:'',text:'Mensagem denunciada',createdAt:Timestamp.now()});});
 const moderatorRole=await getDoc(doc(mod,'chatModerators','mod1'));if(!moderatorRole.exists())throw new Error('Moderator role document was not created in the emulator.');console.log('PASS: moderator role exists');await assertFails(setDoc(doc(mod,'chatModerators','bob'),{role:'moderator'}));
 console.log('CHECK: moderator report access');await assertSucceeds(getDoc(reportRef));console.log('PASS: moderator report access');console.log('CHECK: moderator collection-group report query');await assertSucceeds(getDocs(query(collectionGroup(mod,'reporters'),orderBy('createdAt','desc'))));console.log('PASS: moderator collection-group report query');
 const moderationBatch=writeBatch(mod);moderationBatch.delete(doc(mod,'chatMessages','mod-target'));moderationBatch.set(doc(mod,'chatModerationLogs','mod-target'),{messageId:'mod-target',moderatorUid:'mod1',action:'delete_message',reason:'Violação das regras',createdAt:serverTimestamp()});await assertSucceeds(moderationBatch.commit());
 await assertFails(deleteDoc(doc(b,'chatMessages','mod-target')));
 await assertSucceeds(setDoc(doc(a,'users','alice'),{displayName:'Teste'}));await assertFails(getDoc(doc(b,'users','alice')));
 await assertSucceeds(deleteDoc(doc(owner,'chatMessages',first.ref.id)));
 // Multiple message writes cannot share a single throttle update.
 await env.withSecurityRulesDisabled(async c=>{await deleteDoc(doc(c.firestore(),'chatLimits','alice'));});
 const x=doc(collection(a,'chatMessages')),y=doc(collection(a,'chatMessages')),batch=writeBatch(a);batch.set(x,msg());batch.set(y,msg());batch.set(doc(a,'chatLimits','alice'),{messageId:x.id,lastSentAt:serverTimestamp()});await assertFails(batch.commit());
 // Site rating: authenticated one-vote-per-account, private vote records, public aggregate.
 const ratingBatch=writeBatch(a);
 ratingBatch.set(doc(a,'siteRatings','alice'),{uid:'alice',rating:5,createdAt:serverTimestamp()});
 ratingBatch.set(doc(a,'siteRatingStats','global'),{ratingCount:1,ratingSum:5,updatedAt:serverTimestamp()});
 await assertSucceeds(ratingBatch.commit());
 await assertSucceeds(getDoc(doc(guest,'siteRatingStats','global')));
 await assertSucceeds(getDoc(doc(a,'siteRatings','alice')));
 await assertFails(getDoc(doc(guest,'siteRatings','alice')));
 await assertFails(getDocs(collection(b,'siteRatings')));
 await assertFails(setDoc(doc(a,'siteRatings','alice'),{uid:'alice',rating:1,createdAt:serverTimestamp()}));
 const duplicateBatch=writeBatch(a);
 duplicateBatch.set(doc(a,'siteRatings','alice'),{uid:'alice',rating:4,createdAt:serverTimestamp()});
 duplicateBatch.update(doc(a,'siteRatingStats','global'),{ratingCount:2,ratingSum:9,updatedAt:serverTimestamp()});
 await assertFails(duplicateBatch.commit());
 const invalidBatch=writeBatch(b);
 invalidBatch.set(doc(b,'siteRatings','bob'),{uid:'bob',rating:6,createdAt:serverTimestamp()});
 invalidBatch.update(doc(b,'siteRatingStats','global'),{ratingCount:2,ratingSum:11,updatedAt:serverTimestamp()});
 await assertFails(invalidBatch.commit());
 const validSecond=writeBatch(b);
 validSecond.set(doc(b,'siteRatings','bob'),{uid:'bob',rating:4,createdAt:serverTimestamp()});
 validSecond.update(doc(b,'siteRatingStats','global'),{ratingCount:2,ratingSum:9,updatedAt:serverTimestamp()});
 await assertSucceeds(validSecond.commit());
 await assertFails(setDoc(doc(guest,'siteRatings','guest'),{uid:'guest',rating:5,createdAt:serverTimestamp()}));
 console.log('PASS: server cooldown, atomic writes, duplicate reports, privacy, ownership, validation and multi-message bypass.');
})().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{if(testEnvironment) await testEnvironment.cleanup();});

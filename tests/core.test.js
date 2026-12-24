import test from 'node:test';
import assert from 'node:assert/strict';
import {splitText,newBook,newChapter,progress,contextMessages,inspect,validateBackup} from '../src/core.js';
test('split preserves complete string, unicode and boundaries',()=>{
 const text='青松阁。\n'+('林舟走过山路。'.repeat(100))+'😀';
 const parts=splitText(text,180);
 assert.equal(parts.join(''),text);
 assert.ok(parts.every(s=>Array.from(s).length<=180));
 assert.equal(splitText('',180).length,0);
});
test('progress and resume only count completed segments',()=>{
 const c=newChapter(1,'test','中文。'.repeat(80));
 assert.equal(progress(c).done,0);
 c.segments[0].status='done';c.segments[0].translation='한국어';
 assert.equal(progress(c).done,1);
});
test('book scoped memory, relevant glossary, prior summary and translation',()=>{
 const b=newBook('one'),other=newBook('two');
 other.memory='다른 작품';b.memory='사부 관계';b.terms=[{original:'林舟',translation:'임주',note:''},{original:'別人',translation:'비관련',note:''}];
 const c1=newChapter(1,'first','前文'),c2=newChapter(2,'second','林舟下山');
 c1.summary='이전 사건';c1.segments[0].status='done';c1.segments[0].translation='앞 번역';b.chapters=[c1,c2];
 const text=contextMessages(b,c2,c2.segments[0]).map(m=>m.content).join('\n');
 for(const item of ['사부 관계','임주','이전 사건','앞 번역','林舟下山'])assert.ok(text.includes(item));
 assert.ok(!text.includes('비관련')&&!text.includes('다른 작품'));
});
test('validation rejects conflicting and malformed data',()=>{
 const b=newBook('one'),c=newChapter(1,'one','林舟。');b.chapters=[c];
 const d={schema:1,books:[b]};assert.equal(validateBackup(d),d);
 assert.throws(()=>validateBackup({schema:2,books:[]}));
 assert.throws(()=>validateBackup({schema:1,books:[b,b]}));
 c.segments[0].status='broken';assert.throws(()=>validateBackup(d));
});
test('heuristic checks',()=>{
 const terms=[{original:'林舟',translation:'임주'}];
 assert.deepEqual(inspect('林舟。','임주.',terms),[]);
 assert.ok(inspect('林舟','林舟',terms).length===2);
 assert.deepEqual(inspect('文本','',[]),['빈 번역']);
});

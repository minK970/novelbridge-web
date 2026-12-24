import test from 'node:test';
import assert from 'node:assert/strict';
import {Window} from 'happy-dom';
import {indexedDB} from 'fake-indexeddb';
import {load} from '../src/db.js';

const wait=async predicate=>{for(let i=0;i<100;i++){if(predicate())return;await new Promise(r=>setTimeout(r,5))}throw Error('UI state timeout')};
test('DOM integration: register book, term, chapter, edit translation, persist, inspect GPU',async()=>{
 const win=new Window({url:'https://novelbridge.example/'});
 for(const [key,value] of Object.entries({window:win,document:win.document,navigator:win.navigator,FormData:win.FormData,indexedDB,isSecureContext:true}))
  Object.defineProperty(globalThis,key,{value,configurable:true,writable:true});
 win.document.body.innerHTML='<div id="app"></div><dialog id="editor"></dialog><div id="toast"></div>';
 const $=q=>win.document.querySelector(q), click=(q)=>{const el=$(q);assert.ok(el,q);el.click()}, field=(n,v)=>{$('#editor [name="'+n+'"]').value=v}, submit=()=>$('#modal-form').dispatchEvent(new win.Event('submit',{bubbles:true,cancelable:true}));
 await import('../src/main.js');
 assert.match($('#app').textContent,/나의 서재/);
 click('[data-action=new-book]');field('title','청송의 기록');submit();await wait(()=>!!$('[data-action=new-chapter]'));
 click('[data-action=go-terms]');click('[data-action=new-term]');field('original','青松阁');field('translation','청송각');submit();await wait(()=>$('#app').textContent.includes('青松阁 → 청송각'));
 click('[data-action=back-book]');click('[data-action=new-chapter]');field('title','첫 만남');field('source','林舟走进青松阁。');submit();await wait(()=>!!$('[data-action=edit-segment]'));
 click('[data-action=edit-segment]');field('translation','임주가 청송각에 들어갔다.');submit();await wait(()=>$('#app').textContent.includes('임주가 청송각에 들어갔다.'));
 click('[data-action=toggle-original]');assert.match($('#app').textContent,/林舟走进青松阁/);
 const data=await load();assert.equal(data.books[0].terms[0].translation,'청송각');assert.equal(data.books[0].chapters[0].segments[0].translation,'임주가 청송각에 들어갔다.');
 click('[data-action=nav][data-page=diagnostic]');click('[data-action=check-gpu]');await wait(()=>$('#gpu-result').textContent!=='미확인');
 assert.match($('#gpu-result').textContent,/WebGPU|GPU/);
 await win.happyDOM.close();
});

const NAME='novelbridge-web-db';
let conn;
async function db(){
 if(conn)return conn;
 conn=await new Promise((resolve,reject)=>{
  const request=indexedDB.open(NAME,1);
  request.onupgradeneeded=()=>request.result.createObjectStore('state');
  request.onsuccess=()=>resolve(request.result);
  request.onerror=()=>reject(request.error);
 });
 return conn;
}
export async function load(){
 const d=await db();
 return new Promise((resolve,reject)=>{const r=d.transaction('state').objectStore('state').get('library');r.onsuccess=()=>resolve(r.result??{schema:1,books:[]});r.onerror=()=>reject(r.error)});
}
export async function save(data) {
 const d=await db(),copy=structuredClone(data);
 return new Promise((resolve,reject)=>{const t=d.transaction('state','readwrite');t.objectStore('state').put(copy,'library');t.oncomplete=resolve;t.onerror=()=>reject(t.error);t.onabort=()=>reject(t.error)});
}

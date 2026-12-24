import { CreateMLCEngine,CreateWebWorkerMLCEngine,prebuiltAppConfig } from '@mlc-ai/web-llm';
import { MODEL } from './core.js';
export async function getGPU(){
 if(!globalThis.isSecureContext)throw Error('HTTPS 또는 localhost에서 열어야 WebGPU를 사용할 수 있습니다.');
 if(!navigator.gpu)throw Error('이 브라우저에서는 WebGPU를 지원하지 않습니다.');
 const adapter=await navigator.gpu.requestAdapter();
 if(!adapter)throw Error('사용 가능한 WebGPU 어댑터가 없습니다.');
 return {f16:adapter.features.has('shader-f16'),description:adapter.info?.description||adapter.info?.device||'GPU 어댑터 감지됨',maxBuffer:adapter.limits.maxBufferSize};
}
export async function createEngine(onProgress,mode="safe-direct"){
 const gpu=await getGPU();
 const selected=gpu.f16?MODEL:'Qwen2.5-1.5B-Instruct-q4f32_1-MLC';
 if(!prebuiltAppConfig.model_list.some(x=>x.model_id===selected))throw Error('모델을 WebLLM 구성에서 찾지 못했습니다.');
 const options={context_window_size:mode==='normal'?2048:1024};
 const config={initProgressCallback:onProgress};
 if(mode==='safe-direct'){
  const engine=await CreateMLCEngine(selected,config,options);
  return {engine,worker:null,selected,mode};
 }
 const worker=new Worker(new URL('./worker.js',import.meta.url),{type:'module'});
 try{
  const engine=await CreateWebWorkerMLCEngine(worker,selected,config,options);
  return {engine,worker,selected,mode};
 }catch(e){worker.terminate();throw e}
}

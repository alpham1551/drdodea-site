// Finds the eyes in each camera frame, on this device. Nothing leaves the page.
self.exports={};self.module={exports:self.exports};importScripts('vision_bundle.js');
(()=>{const V=self.module.exports.FaceLandmarker?self.module.exports:self.exports;let F=null,last=0;
onmessage=async e=>{const m=e.data;
 if(m.init){try{const base=new URL('.',self.location.href).href;const set={wasmLoaderPath:base+'vision_wasm_internal.js',wasmBinaryPath:base+'vision_wasm_internal.wasm'};F=await V.FaceLandmarker.createFromOptions(set,{baseOptions:{modelAssetPath:base+'face_landmarker.task',delegate:'CPU'},runningMode:'VIDEO',numFaces:1,outputFaceBlendshapes:true});postMessage({ready:1})}catch(x){postMessage({error:String(x&&x.message||x)})}return}
 if(m.frame){let v=null;try{const t=Math.max(last+1,m.t);last=t;const r=F.detectForVideo(m.frame,t),c=r.faceBlendshapes?.[0]?.categories;if(c){const g=n=>c.find(q=>q.categoryName===n)?.score||0;v=[g('eyeBlinkLeft'),g('eyeBlinkRight'),g('eyeLookDownLeft')]}}catch(x){postMessage({warn:String(x)})}m.frame.close?.();postMessage({v,t:m.t})}};
})();

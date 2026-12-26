// Camera + blink detection. Calls onclose the moment the lids come down and onopen when they lift.
export function createEyes({onclose,onopen,onface}){
 let w=null,ready=null,stream=null,video=null,run=false,busy=false,closed=false,open=.12,hist=[],lastFace=0,seen=false,closedAt=0,raf=0,gen=0,loop=0,plain=false,replyAt=0,dog=0;
 // the detector starts loading while the menu is on screen
 function load(){return ready||=new Promise((ok,no)=>{try{w=new Worker(new URL('./eyes/eyes-worker.js',import.meta.url))}catch(e){no(e);return}w.onerror=e=>{ready=null;no(Error(e.message||'worker'))};w.onmessage=e=>{const m=e.data;if(m.ready)ok();else if(m.error){ready=null;no(Error(m.error))}else if('v'in m)read(m.v,performance.now())};w.postMessage({init:1})})}
 function read(v,t){busy=false;replyAt=t;if(!run)return;
  if(!v){if(seen!==false&&t-lastFace>1600){seen=false;onface(false)}if(closed&&t-closedAt>1500){closed=false;onopen()}return}
  lastFace=t;if(!seen){seen=true;onface(true)}
  const s=(v[0]+v[1])/2+Math.min(v[0],v[1])*.0;hist.push([t,s]);while(hist.length&&t-hist[0][0]>260)hist.shift();
  // "open" follows this person's own relaxed eyes, so glasses and narrow eyes work too
  if(!closed)open+=(s-open)*(s<open?.12:s<open+.12?.03:.004);open=Math.min(.45,open);
  const need=Math.max(.36,open+(1-open)*.36),low=Math.min(...hist.map(h=>h[1]));
  if(!closed&&s>need&&s-low>.17){closed=true;closedAt=t;onclose()}
  else if(closed&&(s<open+(need-open)*.62||t-closedAt>6000)){closed=false;onopen()}}
 async function pump(id){if(!run||id!==loop)return;if(!busy&&video.readyState>=2&&!document.hidden){busy=true;try{const f=await createImageBitmap(video);w.postMessage({frame:f,t:performance.now()},[f])}catch{busy=false}if(!run||id!==loop)return}
  video.requestVideoFrameCallback&&!plain?video.requestVideoFrameCallback(()=>pump(id)):raf=setTimeout(pump,33,id)}
 // the camera was unplugged, a call took it, or the detector died: say so, and try again
 function watch(){const t=performance.now();if(document.hidden){replyAt=t;return}if(t-replyAt<4000)return;replyAt=t;if(closed){closed=false;onopen()}seen=false;onface(false);busy=false;plain=true;clearTimeout(raf);load().then(()=>run&&pump(++loop),()=>{})}
 async function start(){stop();const g=gen,mine=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:640},height:{ideal:480},frameRate:{ideal:30}},audio:false});
  if(g!==gen){mine.getTracks().forEach(t=>t.stop());return false}
  stream=mine;video=document.createElement('video');video.playsInline=true;video.muted=true;video.style.cssText='position:fixed;left:0;bottom:0;width:1px;height:1px;opacity:0;pointer-events:none';document.body.append(video);video.srcObject=mine;await video.play();await load();if(g!==gen)return false;
  run=true;busy=false;seen=null;closed=false;open=.12;hist=[];replyAt=lastFace=performance.now();dog=setInterval(watch,1000);pump(++loop);return true}
 function stop(){gen++;loop++;run=false;clearTimeout(raf);clearInterval(dog);stream?.getTracks().forEach(t=>t.stop());stream=null;if(video){video.srcObject=null;video.remove()}closed=false}
 return{load,start,stop,get on(){return run}}}

import{paint}from'./paint.js';
onmessage=e=>{const{i,K,job}=e.data;for(const l of paint(i,K)){const bmp=l.c.transferToImageBitmap();postMessage({job,i,id:l.id,z:l.z,r:l.r,anim:l.anim,bmp},[bmp])}postMessage({job,i,done:1})};

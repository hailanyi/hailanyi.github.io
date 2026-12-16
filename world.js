// Coordinates are in metres. All objects are procedurally sampled illustrations.
function buildCloud(){
 const {sin,cos,PI,abs,sqrt,pow}=Math, tau=2*PI
 let seed=1827
 const rnd=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
 const vertices=[],groups=[],colors={}
 let group
 function begin(id,x,y,z,dir=1){group={id,x,y,z,dir,start:vertices.length/7};groups.push(group)}
 function p(x,y,z,color,brightness=1,size=1){
  let c=colors[color]??= [color>>16,(color>>8)&255,color&255].map(k=>k/255)
  let b=brightness*(.58+rnd()*.57)
  vertices.push(x,y,z,c[0]*b,c[1]*b,c[2]*b,size)
 }
 function edge(a,b,c,step=.06,br=1.1,r=1){
  let n=Math.ceil(Math.hypot(...a.map((x,i)=>x-b[i]))/step)
  for(let i=0;i<=n;i++){let f=i/(n||1);p(...a.map((x,j)=>x+f*(b[j]-x)),c,br,r)}
 }
 function circle(x,y,z,r,c,n,axis=1,br=1,size=1){
  for(let i=0;i<n;i++){let a=i*tau/n;p(x+(axis===0?0:r*cos(a)),y+(axis===1?0:r*cos(a)),z+r*sin(a),c,br,size)}
 }
 const ice=0x95f9ff,aqua=0x17effd,blue=0x419cff,dim=0x286898,amber=0xffad3e,white=0xf6ffff
 begin('city',0,0,0)
 // Tower facades, window strips and rooftops
 for(let sign of [-1,1])for(let i=0;i<13;i++){
  let z=-18+i*8.4,x=sign*(11.5+rnd()*3),h=6+pow(rnd(),1.7)*25,d=6+rnd()*2,w=5+rnd()*4
  let tint=rnd()<.5?0x528fff:0x48b2db
  for(let side=0;side<2;side++){
   let q=(u,v)=>[x+sign*(side?u:0),v,z+(side?0:u)],width=side?w:d
   for(let j=0;j<=width;j+=.72){
    edge(q(j,0),q(j,h),tint,.19,.85,1.15)
    for(let k=1;k<h;k+=1.1)if(rnd()<.68){
     let col=rnd()<.09?0xffba76:0x65c5fa,br=.28+rnd()*1.12
     for(let a=0;a<5;a++)p(...q(j+(a%3)*.14,k+Math.floor(a/3)*.25),col,br,1.25)
    }
   }
   for(let k=0;k<=h;k+=2.2)edge(q(0,k),q(width,k),tint,.16,.65)
   edge(q(0,h),q(width,h),blue,.13)
   edge(q(0,0),q(0,h),blue,.12)
  }
 }
 for(let i=0;i<26;i++){
  let x=rnd()*80-40,z=65+rnd()*24,h=5+rnd()*36
  for(let j=0;j<600;j++)p(x+rnd()*4,h*rnd(),z,blue,.8)
 }
 // Road surface, dashes, curbs, lane reflectors
 for(let i=0;i<28000;i++){
  let x=(rnd()-.5)*23,z=rnd()*61-11
  p(x,.012*rnd(),z,abs(x)>8?0x328bbd:dim, .42+rnd()*.58,.86)
 }
 for(let sign of [-1,1]){
  for(let x of [7.65,8,8.15,10.7,11]){
   edge([sign*x,.08,-16],[sign*x,.08,55],x===7.65?ice:blue,.061,.86)
  }
  for(let z=-12;z<56;z+=4.6)for(let j=0;j<3;j++)
   edge([sign*(3.8+j*.055),.04,z],[sign*(3.8+j*.055),.04,z+2.35],white,.064,1)
  edge([sign*.11,.04,-12],[sign*.11,.04,56],amber,.065,1.15)
  for(let z=-10;z<=45;z+=2.3)edge([sign*8,.08,z],[sign*11,.08,z],blue,.09,.63)
  for(let i=0;i<8;i++){
   let x=sign*8.5,z=-9+8*i
   edge([x,0,z],[x,6,z],ice,.055,.8)
   edge([x,6,z],[x-sign*1.4,6.6,z],ice,.05)
   edge([x-sign*1.4,6.6,z],[x-sign*2.2,6.6,z],white,.03,1.6,2)
   x=sign*(9.3+rnd());z+=3.5
   if(sign===1&&z>1&&z<9)continue
   for(let j=0;j<210;j++)p(x+.16*rnd(),rnd()*3.8,z+.17*rnd(),0x689abc,.8)
   for(let j=0;j<1450;j++){
    let a=rnd()*tau,u=rnd()*2-1,r=(.5+.5*rnd())*1.95
    p(x+cos(a)*r*sqrt(1-u*u),3.6+u*r*1.27,z+sin(a)*r*sqrt(1-u*u),rnd()<.8?0x14b8ae:0x73ffde,.38+rnd()*.82,1.4)
   }
  }
 }
 for(let i=0;i<11;i++)for(let j=0;j<6;j++)
  edge([-7+i*1.35+j*.11,.05,20],[-7+i*1.35+j*.11,.05,22.9],ice,.11,.68)
 // Urban signal gantry
 edge([-8,0,23],[-8,6,23],blue)
 edge([-8,6,23],[7.9,6,23],blue)
 for(let x of [-5,-2,2,5])for(let j=0;j<3;j++)circle(x,5.65,23,.13,j===2?0x20ffad:dim,24,0,1.3,1.8)
 function car(id,X,Z,dir,c,lit){
  begin(id,X,0,Z,dir)
  let own=id==='ego',step=own?.047:.085
  // A rounded lower body and a tapered greenhouse
  for(let z=-2.24;z<2.24;z+=step){
   let q=abs(z)/2.24,w=1-.135*q**7,hood=.94-.22*q**5
   let a=Math.min(1,(z+1.74)/.86,(1.42-z)/1.12),roof=hood+.59*Math.max(0,a),rw=w-.18*Math.max(0,a)
   for(let x=-w;x<=w;x+=step){
    let window=(a>0&&a<.98)
    if(!window||rnd()<.42)p(x*rw/w,roof-.055*x*x,z,window?dim:c,window?.93:1.06)
   }
   for(let sign of [-1,1]){
    for(let y=.23;y<hood;y+=step){
     if(Math.hypot(abs(z)-1.39,y-.4)<.45)continue
     p(sign*w*(1-.23*(y-.57)**2),y,z,c,y<.4?.68:.94)
    }
    for(let y=hood;y<roof;y+=step){
     let pillar=abs(z+.4)<.055||a<.15
     if(pillar||rnd()<.36)p(sign*(w-(y-hood)*.305),y,z,pillar?lit:dim,.84)
    }
    p(sign*rw,roof-.045,z,lit,1.45,1.33)
    p(sign*w,hood,z,lit,1.22,1.2)
    if(abs(z-.63)<.12)edge([sign*w,1,z],[sign*1.17,1.04,z],lit,.03)
   }
  }
  for(let sign of [-1,1]){
   for(let u of [-1,1]){
    for(let r=.07;r<.42;r+=.032)circle(sign*1.006,.4,u*1.39,r,r>.32?0x234663:lit,44,0,r>.32?.79:1.15)
   }
   for(let x=-.86;x<.88;x+=step)for(let y=.23;y<.74;y+=step){
    let lights=abs(x)>.43&&y>.55&&y<.72
    p(x,y,sign*2.24,lights?(sign<0?0xff3541:white):abs(x)<.24&&y<.49&&y>.31?white:c,lights?1.7:.87,lights?2:1)
   }
   edge([-.84,.72,sign*2.24],[.84,.72,sign*2.24],sign<0?0xff3541:lit,.023,1.4,1.28)
  }
  if(own)for(let i=0;i<9;i++)circle(0,1.53+.023*i,-.25,.185,i===6?white:aqua,40,1,1.3)
 }
 car('ego',1.9,0,1,0x21d6fa,ice)
 car('A',-2,10,-1,0xff9441,0xffd795)
 car('B',5.67,8,1,0x4992ff,0x98caff)
 car('C',-5.7,3,-1,0x42ecba,0x91ffca)
 car('D',1.9,16,1,0x618fff,ice)
 car('E',-2,27,-1,0x57abe8,ice)
 car('F',5.7,32,1,0x8e8bff,ice)
 for(const args of [['uav',1.15,4.8,3.8],['uav2',-4.85,6.35,7.65],['uav3',3.9,7.36,11.4]]){
 begin(...args)
 // Camera quadrotor with motor housings, skids and rotors
 for(let i=0;i<2600;i++){
  let a=tau*rnd(),u=rnd()*2-1,b=sqrt(1-u*u)
  p(.36*b*cos(a),.21*u,.58*b*sin(a),u>.35?white:amber,1.28)
 }
 for(let s of [-1,1]){
  for(let u of [-1,1]){
   let x=s*.83,z=u*.77
   for(let j=0;j<10;j++){
    let k=j*.011
    edge([s*(.12+k),-.06,u*.16],[x+s*k,.105,z],amber,.019)
    circle(x,.08+j*.019,z,.107,j<3?0xff5034:ice,24)
    if(j<5)circle(x,.265,z,.54-j*.012,0xffd199,130,1,.83)
   }
   edge([s*.18,0,u*.22],[s*.34,-.39,u*.32],white,.015)
  }
  edge([s*.34,-.39,-.47],[s*.34,-.39,.47],amber,.013)
 }
 for(let j=0;j<16;j++)circle(0,-.235,-.33+j*.014,.115,ice,22,0)
 }
 // Corner of the roadside building. The instrument is an illustrative twin-lens camera.
 begin('roof',9.45,0,2.35)
 for(let y=.1;y<5.04;y+=.15){
  let trim=y%1.25<.17
  for(let u=0;u<5.4;u+=.096){
   let c=trim?0x518ac0:u%1<.12?0x3774b0:0x255077
   p(u,y,0,c);p(0,y,u,c)
  }
 }
 for(let u=0;u<5.4;u+=.16)edge([0,5,u],[5.4,5,u],0x487ba6,.15,.7)
 for(let j of [4.84,5.05,5.15]){
  edge([0,j,0],[5.4,j,0],ice,.05)
  edge([0,j,0],[0,j,5.4],ice,.05)
 }
 begin('infra',9.98,5.05,3.16)
 for(let j=0;j<30;j++)circle(0,j*.034,0,j<5?.53:j>17?.39:.22,j===17?aqua:0x9bbddd,65,1,1.05)
 for(let s of [-1,1]){
  for(let j=0;j<13;j++)edge([j*.028-.16,.8,s*.68],[j*.028-.16,1.61,s*.68],ice,.026)
  for(let j=0;j<38;j++){
   let r=j<6?.32:.285
   circle(-.61+j*.029,1.47,s*.316,r,j<6?0x53cfff:0xbdeaff,70,0)
  }
  for(let j=0;j<=16;j++)circle(-.63,1.47,s*.316,j*.019,j===16?white:j<6?aqua:0x2167a4,50,0)
  for(let j=0;j<6;j++)edge([-.5,1.8,s*j*.115],[.4,1.8,s*j*.115],white,.026)
 }
 // Show both lenses in the rooftop view.
 for(let j=7*group.start;j<vertices.length;j+=7){
  let x=vertices[j],z=vertices[j+2]
  vertices[j]=x*cos(.53)-z*sin(.53)
  vertices[j+2]=x*sin(.53)+z*cos(.53)
 }
 // Two crossing pedestrians and one on the pavement
 for(let idx=0;idx<3;idx++){
  let id='ped'+idx,col=[0xff77ac,0xff9fbc,0xff86e9][idx]
  let origin=[[-2.6,0,4.3],[-3.75,0,4.75],[8.05,0,1.4]][idx]
  begin(id,...origin)
  for(let j=0;j<480;j++){
   let a=tau*rnd(),v=rnd()*2-1,r=.145*sqrt(1-v*v)
   p(r*cos(a),1.6+v*.176,r*sin(a),0xffddc6,1,1.2)
  }
  for(let j=0;j<24;j++){
   let y=.82+j*.026
   for(let k=0;k<32;k++){
    let a=tau*k/32
    p(.15*cos(a),y,(.17+j*.002)*sin(a),col,1.2)
   }
  }
  for(let s of [-1,1]){
   for(let j=0;j<18;j++)circle(-.07*s,1.4-j*.03,.255*s,.058,col,11)
   for(let j=0;j<9;j++){
    begin(id+'leg'+s+'_'+j,...origin)
    group.step=s;group.phase=j
    for(let k=0;k<4;k++)circle(0,.84-j*.09-k*.023,.106*s,.075,j===8?white:0xaca7fa,14)
   }
  }
 }
 groups.forEach((o,i)=>o.n=(groups[i+1]?.start??vertices.length/7)-o.start)
 return {points:new Float32Array(vertices),groups}
}

// Shared projection for the shader, CPU fallback, callouts and thumbnails.
function projection(w,h,cam,time=0){
 let [tx,ty,tz,d,yaw,pitch,zoom]=cam
 const {sin,cos}=Math,A=cos(yaw),B=sin(yaw),C=cos(pitch),D=sin(pitch)
 let f=Math.min(h*zoom,w*.87),cx=w*.5,cy=h*.5
 function at(x,y,z){
  x-=tx;y-=ty;z-=tz
  let t=B*x+A*z,q=C*t-D*y+d
  return [cx+(A*x-B*z)*f/q,cy-(C*y+D*t)*f/q,q]
 }
 return {w,h,f,A,B,C,D,d,tx,ty,tz,at,time}
}
let driveZ=0
function offset(o,t){
 if(o.id==='ego'&&t>0)return [o.x,0,driveZ]
 if(o.id.startsWith('ped')){
  let i=+o.id[3],phase=t*4+i*1.5,dx=i===2?0:1.23*(1+Math.sin(t*.39)),dz=i===2?1.6*Math.sin(t*.42):0
  let step=(o.phase||0)*.032*(o.step||0)*Math.sin(phase)
  return [o.x+dx+(i===2?0:step),Math.abs(Math.cos(phase))*.026,o.z+dz+(i===2?step:0)]
 }
 if(o.id==='uav2')return [o.x+.78*Math.sin(t*.5),o.y+.23*Math.cos(t*1.5),o.z-.48*Math.sin(t*.37)]
 if(o.id==='uav3')return [o.x+.85*Math.cos(t*.48),o.y+.33*Math.sin(t*1.1),o.z+.62*Math.cos(t*.44)]
 if(o.id==='uav')return [o.x+.52*Math.sin(t*.54),o.y+.22*Math.sin(t*1.7),o.z+.4*Math.cos(t*.54)]
 if(o.id==='C')return [o.x,0,42-((t*3.3+31)%59)]
 if(o.id==='D')return [o.x,0,12+(t*1.35)%39]
 if(o.id==='E')return [o.x,0,56-(t*2.7+23)%39]
 if(o.id==='A'||o.id==='B')return [o.x,0,o.z+1.1*Math.sin(t*.32+o.start)]
 return [o.x,o.y,o.z]
}
function cloudRenderer(canvas,cloud){
 let gl=canvas.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:false})
 if(!gl)return null
 let prog=gl.createProgram()
 function shader(type,source){
  let sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh)
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh))
  gl.attachShader(prog,sh)
 }
 shader(gl.VERTEX_SHADER,`
 attribute vec3 pos, rgb;
 attribute float size;
 uniform vec4 basis,shift,view;
 uniform vec3 center;
 uniform float drive,time,ratio,scan,channel,category;
 varying vec3 col;
 void main(){
 vec3 world=pos*vec3(shift.w,1.,shift.w)+shift.xyz;
 vec3 p=world-center;
 float v=p.x*basis.x-p.z*basis.y;
 float u=p.x*basis.y+p.z*basis.x;
 float q=basis.z*u-basis.w*p.y+view.w;
 gl_Position=vec4(v*view.z/view.x,(p.y*basis.z+u*basis.w)*view.z/view.y,q-.3,q);
 gl_PointSize=ratio*size*clamp(1.53*sqrt(10./max(1.,q)),1.,2.9);
 float ring=max(0.,1.-abs(length(world.xz-vec2(1.9,drive))-mod(time*4.,24.))*.78)*scan;
 vec3 color=rgb;
 float lum=max(max(rgb.x,rgb.y),rgb.z);
 if(channel==1.){
 float dist=clamp(length(world-vec3(1.9,1.,drive))*.038,0.,1.);
 color=lum*mix(mix(vec3(1.,.32,.1),vec3(1.,.91,.22),min(dist*3.,1.)),mix(vec3(.12,1.,.85),vec3(.28,.4,1.),dist),dist);
 }
 if(channel==2.){
 color=lum*(category==4.?vec3(.65,.63,1.):category==3.?vec3(1.,.32,.68):category==2.?vec3(1.,.52,.12):category==1.?vec3(.08,1.,.82):world.y<.18?vec3(.53,.42,.99):vec3(.23,.41,.6));
 }
 col=color*min(1.,q*.45)*exp(-max(q-10.,0.)*.016)+vec3(.11,.5,.54)*ring;
 }`)
 shader(gl.FRAGMENT_SHADER,`
 precision mediump float;
 varying vec3 col;
 void main(){
 float r=length(gl_PointCoord-.5);
 if(r>.5)discard;
 gl_FragColor=vec4(col,1.-smoothstep(.28,.54,r));
 }`)
 gl.linkProgram(prog);gl.useProgram(prog)
 let buf=gl.createBuffer()
 gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,cloud.points,gl.STATIC_DRAW)
 for(let [name,k,off] of [['pos',3,0],['rgb',3,12],['size',1,24]]){
  let a=gl.getAttribLocation(prog,name);gl.enableVertexAttribArray(a)
  gl.vertexAttribPointer(a,k,gl.FLOAT,false,28,off)
 }
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL)
 let loc={}
 for(let n of ['view','basis','shift','center','time','ratio','scan','channel','category','drive'])loc[n]=gl.getUniformLocation(prog,n)
 return (pr,ratio,scan,channel=0)=>{
  let {w,h,f,A,B,C,D,d,tx,ty,tz,time}=pr
  gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  gl.uniform4f(loc.view,w,h,f*2,d);gl.uniform4f(loc.basis,A,B,C,D)
  gl.uniform3f(loc.center,tx,ty,tz);gl.uniform1f(loc.time,time);gl.uniform1f(loc.ratio,ratio);gl.uniform1f(loc.scan,+scan)
  gl.uniform1f(loc.channel,channel);gl.uniform1f(loc.drive,driveZ)
  for(let o of cloud.groups){
   gl.uniform1f(loc.category,o.id==='city'||o.id==='roof'?0:o.id.startsWith('uav')?2:o.id.startsWith('ped')?3:o.id==='infra'?4:1)
   gl.uniform4f(loc.shift,...offset(o,time),o.dir);gl.drawArrays(gl.POINTS,o.start,o.n)
  }
 }
}
function software(canvas,cloud,list){
 let ctx=canvas.getContext('2d'),buffer,depth
 return (pr,k=1,scan=false,channel=0)=>{
  let {w,h,f,A,B,C,D,d,tx,ty,tz,time}=pr,W=canvas.width,H=canvas.height
  if(!buffer||buffer.width!==W||buffer.height!==H){
   buffer=ctx.createImageData(W,H);depth=new Float32Array(W*H)
  }
  depth.fill(200);let data=buffer.data;data.fill(0)
  let a=cloud.points
  for(let o of list){
   let [ox,oy,oz]=offset(o,time)
   for(let i=o.start*7;i<(o.start+o.n)*7;i+=7){
    let x=a[i]*o.dir+ox-tx,y=a[i+1]+oy-ty,z=a[i+2]*o.dir+oz-tz
    let u=B*x+A*z,q=C*u-D*y+d
    if(q<.5)continue
    let X=(W*.5+(A*x-B*z)*f*k/q)|0,Y=(H*.5-(y*C+D*u)*f*k/q)|0
    if(X<0||X>=W-1||Y<0||Y>=H-1)continue
    let n=Y*W+X
    if(depth[n]<q)continue
    let l=255*Math.exp(-Math.max(q-10,0)*.016),r=scan?Math.max(0,1-Math.abs(Math.sqrt((x+tx-1.9)**2+(z+tz-driveZ)**2)-time*4%24))*110:0
    let size=Math.min(4,Math.max(1,Math.round(k*a[i+6]*Math.min(2.5,1.38*Math.sqrt(10/q)))))
    let red=a[i+3],green=a[i+4],blue=a[i+5],lum=Math.max(red,green,blue)
    if(channel===1){
     let f=Math.min(1,Math.sqrt((x+tx-1.9)**2+(y+ty-1)**2+(z+tz-driveZ)**2)*.038)
     red=lum*(1-f+f*(.12+.16*f));green=lum*((.32+.59*Math.min(1,f*3))*(1-f)+f*(1-.6*f));blue=lum*((.1+.12*Math.min(1,f*3))*(1-f)+f*(.85+.15*f))
    }else if(channel===2){
     let col=o.id.startsWith('ped')?[1,.32,.68]:o.id==='infra'?[.65,.63,1]:o.id==='city'||o.id==='roof'?y+ty<.18?[.53,.42,.99]:[.23,.41,.6]:o.id.startsWith('uav')?[1,.52,.12]:[.08,1,.82]
     red=col[0]*lum;green=col[1]*lum;blue=col[2]*lum
    }
    for(let dx=0;dx<size;dx++)for(let dy=0;dy<size;dy++){
     let j=n+dx+dy*W
     if(depth[j]<q)continue
     depth[j]=q;let m=j*4;data[m]=red*l+r*.25;data[m+1]=green*l+r;data[m+2]=blue*l+r;data[m+3]=255
    }
   }
  }
  ctx.putImageData(buffer,0,0)
 }
}


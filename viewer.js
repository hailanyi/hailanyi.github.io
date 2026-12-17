const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
const stage=$('#viewport'),world=$('#world'),ink=$('#ink'),g=ink.getContext('2d')
const gpu=cloudRenderer(world,cloud),paint=gpu||software(world,cloud,cloud.groups)
const presets=[
 [1.15,2.23,4.2,13.7,.5,.265,1.07],
 [0,1.85,6.3,20.7,-.16,1.16,1.02],
 [3.25,5.61,6.4,13.3,-.42,.185,1.1],
 [-.2,4.1,6.2,17.3,.19,.34,1.13],
 [1.9,3.25,5.35,20.5,.14,.5,1.12]
]
const views=[
 ['Car view','车辆视角','车载感知 · 车辆与行人','Car → traffic & pedestrians','car',0],
 ['UAV view','无人机视角','空中俯视 · 地面车辆与行人','UAV → traffic & pedestrians','drone',0],
 ['Infrastructure View','基建设施视角','屋顶光电设备 · 三架无人机','Rooftop camera → three UAVs','infra',1],
 ['UAV Cooperative','双机协同','双机协同 · 第三架无人机与汽车','Two UAVs → UAV 03 & cars','layers',2],
 ['V2X Cooperative','V2X 协同','车、无人机与路侧设备共享视角','Car + UAVs + roadside camera','network',2]
]
const drones=['uav','uav2','uav3']
const people=['ped0','ped1','ped2']
const observers=[['ego_car'],['ego_uav'],['ego_infra'],['ego_uav1','ego_uav2'],['ego_car','ego_uav1','ego_uav2','ego_infra']]
const subjects=[['A','B',...people,'C'],['A','B',...people,'ego','C'],drones,['uav3','A','B','ego'],['uav3','A','B',...people]]
const objectNames={ego:'EGO',A:'CAR 01',B:'CAR 02',C:'CAR 03',uav:'UAV 01',uav2:'UAV 02',uav3:'UAV 03',infra:'INFRA · EO',ped0:'PED 01',ped1:'PED 02',ped2:'PED 03'}
function getColor(id){
 if(id==='infra')return '#cbafff'
 if(people.includes(id))return '#ff90c6'
 if(drones.includes(id))return '#ffbe58'
 return id==='ego'?'#5affde':'#86caff'
}
function showLayer(){
 let info=views[mode],f=features[info[5]]
 $('#status').innerHTML='<strong>'+L('交互示意','Simulation')+'</strong><span>'+L(info[2],info[3])+'</span><button>'+f.name+' · '+papers[f.id].v+icon('link')+'</button>'
 if(channel) $('#status span').innerHTML=channel===1?L('近','Near')+' <em class="scale"></em> '+L('远','Far'):L('车辆 · 无人机 · 行人 · 路侧设备','Car · UAV · Person · Infra').split(' · ').map((t,i)=>'<em style="color:'+['#28ffcf','#ff982e','#ff76b7','#bda8ff'][i]+'">●</em> '+t).join('　')
 $('#status button').onclick=()=>openPaper(f.id)
 let list=[...observers[mode],...subjects[mode]]
 $('#targets').innerHTML=list.map(id=>'<button hidden data-name="'+id+'" style="--c:'+getColor(id)+'" title="'+L('切换视角或查看论文','Switch view or open paper')+'">'+objectNames[id]+icon('link')+'</button>').join('')
 $$('#targets button').forEach((e,i)=>e.onclick=()=>{
  let id=list[i],n=id==='infra'?2:drones.includes(id)?(id==='uav3'?2:1):0
  if(observers[mode].includes(id)||mode===n)openPaper(f.id);else setMode(n)
 })
}


let startDrive=1.2
let channel=0,mode=0,paused=reduced,labels=true,cam=presets[0].slice(),goal=cam.slice(),W,H,k,time=1.2,drag=null,last=0,dirty=true
const tint=['#60f7f0','#ffbc62','#9db4ff']
const byId=id=>cloud.groups.find(o=>o.id===id)
function preview(canvas,i,angle=0){
 let ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height
 let camera=[[1.9,.58,0,7,.84,.29,1.54],[1.15,4.66,4.2,4,.42,.37,1.63],[0,0,5,25,-.51,1.06,1.26]][i].slice()
 camera[4]+=angle
 let pr=projection(w,h,camera)
 let objs=i===2?cloud.groups.slice(1,6):[byId(['ego','uav'][i])]
 software(canvas,cloud,objs)(pr,1)
 ctx.globalCompositeOperation='destination-over'
 let col=tint[i]
 ctx.strokeStyle=col+'55';ctx.lineWidth=1.3
 const line=(a,b)=>{ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke()}
 if(i===2){
  for(let x=-22;x<23;x+=2)line(pr.at(x,0,-8),pr.at(x,0,23))
  for(let z=-8;z<24;z+=2)line(pr.at(-24,0,z),pr.at(24,0,z))
  for(let o of objs){
   let [x,y,z]=offset(o,0),a=pr.at(x,1,z)
   ctx.strokeStyle=col+'ac';ctx.lineWidth=2
   line(a,pr.at(1.9,1,0));ctx.beginPath();ctx.ellipse(a[0],a[1],30,20,0,0,7);ctx.stroke()
   let grd=ctx.createRadialGradient(a[0],a[1],1,a[0],a[1],78)
   grd.addColorStop(0,'#9b93ffb0');grd.addColorStop(1,'#6c78ff00');ctx.fillStyle=grd;ctx.fillRect(a[0]-80,a[1]-80,160,160)
  }
 }else{
  for(let r=1;r<=8;r++){
   ctx.beginPath();ctx.ellipse(280,i?112:162,r*43,r*(i?21:10),0,0,7);ctx.stroke()
  }
  for(let j=0;j<500;j++){
   let x=(j*4.71%1)*560,y=112+Math.sin(j*12.33)*102
   ctx.fillStyle=col+(j%5?'55':'b0');ctx.fillRect(x,y,1.7,1.7)
  }
  if(i===1)for(let a of [-1,1])for(let b of [-1,1]){
   let x=280+a*154,y=112+b*82
   ctx.strokeStyle=col+'bc';ctx.lineWidth=2;line([x-a*26,y],[x,y]);line([x,y-b*25],[x,y])
  }
 }
}
function setMode(n){
 mode=n;goal=presets[n].slice();if(!n)startDrive=time
 if(reduced)cam=goal.slice()
 dirty=true;toolbar()
}
function toolbar(){
 $('#modes').innerHTML=views.map((info,i)=>'<button title="'+info[0]+'" aria-pressed="'+(mode===i)+'">'+icon(info[4])+L(info[1],info[0])+'</button>').join('')
 $$('#modes button').forEach((e,i)=>e.onclick=()=>setMode(i))
 let big=$('#lab').classList.contains('large')
 let actions=[[paused?'play':'pause',paused?L('播放','Play'):L('暂停','Pause'),()=>paused=!paused],['eye',L('目标标注','Labels'),()=>labels=!labels],['reset',L('重置视角','Reset view'),()=>setMode(mode)],['expand',big?L('退出大图','Minimize'):L('放大场景','Expand'),()=>$('#lab').classList.toggle('large')]]
 if(highlight.open||$('#spot #lab'))actions.pop()
 $('#tools').innerHTML=actions.map(([ico,title],i)=>'<button title="'+title+'" aria-label="'+title+'" '+(i===1?'aria-pressed="'+labels+'"':'')+'>'+icon(ico)+'</button>').join('')
 $$('#tools button').forEach((el,i)=>el.onclick=()=>{actions[i][2]();toolbar();dirty=true})
 $('#hud').innerHTML='<span><b></b>'+(paused?'PAUSED':'SIM')+'　/　'+(cloud.points.length/7).toLocaleString('en-US')+' PTS</span><span>'+icon('mouse')+L('拖动旋转 · 滚轮缩放','Drag to orbit · Scroll to zoom')+'</span><button id="color" title="'+L('切换着色方式','Switch color mode')+'">'+icon('layers')+L(['点云着色','距离着色','类别着色'],['RGB','Range','Class'])[channel]+icon('reset')+'</button>'
 $('#color').onclick=()=>{channel=(channel+1)%3;toolbar();dirty=true}

 showLayer()
 world.setAttribute('aria-label',L('三维点云场景，方向键旋转，加减键缩放','3D point cloud. Arrow keys to orbit, plus and minus to zoom.'))
}
function overlay(pr){
 g.setTransform(k,0,0,k,0,0);g.clearRect(0,0,W,H)
 const pt=pr.at
 function line(pts,color,width=1){
  if(pts.some(p=>p[2]<.4))return
  g.beginPath();pts.forEach(p=>g.lineTo(p[0],p[1]));g.strokeStyle=color;g.lineWidth=width;g.stroke()
 }
 // Colored links represent the selected roles in the illustration.
 const position=id=>offset(byId(id),time)
 function endpoint(id){
  let [x,y,z]=position(id)
  return pt(x,y+(id==='infra'?1.5:drones.includes(id)?0:people.includes(id)?1.02:1.53),z)
 }
 function connect(src,dst,main=false){
  let a=endpoint(src),b=endpoint(dst)
  if(Math.min(a[2],b[2])<1)return
  let color=getColor(src)
  g.setLineDash(main?[7,4]:[3,5]);g.lineDashOffset=-time*9
  line([a,b],color+(main?'e5':'c0'),main?1.6:1.22)
  g.setLineDash([]);g.lineDashOffset=0
  let f=(time*.44+dst.length*.13)%1
  g.fillStyle=color;g.beginPath();g.arc(a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,main?2.8:1.9,0,Math.PI*2);g.fill()
 }
 if(mode===0||mode===1||mode===4){
  let [ox,,oz]=position(mode===1?'uav':'ego')
  for(let r of [3.5,7,10.5,14,time*4%20]){
   let pts=[]
   for(let j=0;j<=96;j++){
    let a=j*Math.PI/48,q=pt(ox+r*Math.sin(a),.09,oz+r*Math.cos(a))
    if(q[2]<.5){line(pts,'#56ffea3a');pts=[]}else pts.push(q)
   }
   line(pts,r===time*4%20?'#56ffea86':'#56ffea35')
  }
 }
 if(labels){
  if(mode===1)for(let target of ['ped0','ped2','A','B'])connect('uav',target)
  if(mode===2)for(let id of drones)connect('infra',id)
  if(mode===3){
   connect('uav','uav2',true)
   for(let src of drones.slice(0,2)){
    connect(src,'uav3');connect(src,'A');connect(src,'B')
   }
  }
  if(mode===4){
   for(let [src,dst] of [['ego','uav'],['uav','infra'],['infra','ego'],['uav2','uav']])connect(src,dst,true)
   for(let [src,dst] of [['infra','uav3'],['uav2','A'],['uav','B'],['ego','ped0']])connect(src,dst)
  }
 }


 // Soft pools of light only at projected emitters
 function glow(x,y,z,color,radius){
  let [u,v,q]=pt(x,y,z)
  if(q<1||u<0||u>W||v<0||v>H)return
  let r=Math.min(60,pr.f*radius/q),grad=g.createRadialGradient(u,v,0,u,v,r)
  grad.addColorStop(0,color+'a1');grad.addColorStop(.21,color+'41');grad.addColorStop(1,color+'00')
  g.fillStyle=grad;g.fillRect(u-r,v-r,r*2,r*2)
 }
 if(!channel){
  g.save();g.globalCompositeOperation='lighter'
  for(let s of [-1,1]){
   for(let j=0;j<8;j++)glow(s*6.7,6.6,-9+j*8,'#8adbff',1.1)
   for(let o of cloud.groups.slice(1,8)){
    let [x,y,z]=offset(o,time)
    glow(x+s*.68,.64,z-2.25,o.dir===1?'#ff3747':'#a6eeff',.51)
   }
  }
  glow(1.9,1.68,driveZ-.25,'#3bdeff',.55+.18*Math.sin(time*5))
  g.restore()
 }
 let used=[]
 $$('#targets button').forEach((el,i)=>{
  let hide=()=>{el.hidden=true}
  if(!labels)return hide()
  let id=el.dataset.name,source=observers[mode].includes(id),c=getColor(id)
  let [x,y,z]=position(id)
  let [ww,dd,top,low]=id==='infra'?[.72,.8,1.87,0]:drones.includes(id)?[1.43,1.37,.45,-.49]:people.includes(id)?[.44,.39,1.85,.01]:[1.1,2.35,1.78,.02]
  let box=[low,top].flatMap(a=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>pt(x+ww*u,y+a,z+dd*v)))
  if(box.some(a=>a[2]<.4))return hide()
  if(!source){
   for(let j=0;j<4;j++){
    let l=(j+1)%4;line([box[j],box[l],box[l+4],box[j+4],box[j]],c+'a4',.82)
   }
  }
  let anchor=pt(x,y+top,z),X=anchor[0],Y=Math.min(...box.slice(4).map(a=>a[1]))-9
  if(X<4||X>W-4||anchor[1]>H-26||anchor[1]<4)return hide()
  if((id==='ped1'||id==='C'||id==='ego'&&mode===1||id==='B'&&mode===0||id==='ped2'&&mode===4)||W<550&&i>=6)return hide()
  let minY=(X>W-182?72:31)
  if(mode===0&&id==='ped0'){X+=42;Y-=6}
  if(mode===0&&id==='ego'){X+=65;Y+=12}
  if(mode===0&&id==='ped2'){X+=64;Y-=4}
  let opts=[[0,0],[60,4],[-60,4],[0,-29]]
  if(Y<minY)opts=[[66,25],[-66,25],[70,44],[-70,44]]
  let best
  for(let [dx,dy] of opts){
   let xx=Math.max(43,Math.min(W-43,X+dx)),yy=Math.max(29,Y+dy)
   if(yy>H-32||xx>W-193&&yy<78||used.some(([x,y])=>Math.abs(x-xx)<(W<540?66:87)&&Math.abs(y-yy)<26))continue
   best=[xx,yy];break
  }
  if(!best)return hide()
  used.push(best);line([best,anchor],c+'bb')
  el.hidden=false;el.style.left=best[0]+'px';el.style.top=best[1]+'px'
 })
 for(let id of drones){
  let [x,y,z]=position(id)
  for(let a of [-1,1])for(let b of [-1,1]){
   let cx=x+a*.83,cz=z+b*.77,r=time*15*a*b
   line([pt(cx+.52*Math.sin(r),y+.27,cz+.52*Math.cos(r)),pt(cx-.52*Math.sin(r),y+.27,cz-.52*Math.cos(r))],'#ffda94df',1.5)
  }
 }
}


function resize(){
 W=stage.clientWidth;H=stage.clientHeight;if(!W||!H)return
 k=gpu?Math.min(2,Math.max(1.5,devicePixelRatio)):1.35
 for(let el of [world,ink]){el.width=Math.round(W*k);el.height=Math.round(H*k)}
 dirty=true
}
function frame(t){
 requestAnimationFrame(frame)
 if(!W||!H||document.hidden||stage.getBoundingClientRect().bottom<0||t-last<(gpu?30:48))return
 let dt=Math.min(.08,(t-last)*.001);last=t
 if(!paused)time+=dt
 let moving=cam.some((v,i)=>Math.abs(v-goal[i])>.0001)
 if(!moving&&paused&&!dirty)return
 dirty=false
 cam=cam.map((v,i)=>v+(goal[i]-v)*(reduced?1:1-Math.exp(-dt*8)))
 let actual=cam.slice();if(W<540&&mode===0){actual[3]+=1.4;actual[1]+=.34}
 actual[4]+=.035*Math.sin(time*.47)
 if(W<540&&mode>=2){actual[3]+=(mode===2?3.65:2.5)}
 if(highlight.open&&!touches.size)actual[4]+=.049*Math.sin(time*.45)
 if(mode===1){actual[0]+=.36*Math.sin(time*.54);actual[2]+=.4*Math.cos(time*.54)}
 driveZ=mode===0&&!reduced?-3.3*Math.max(0,1-(time-startDrive)/6)**2:0
 actual[2]+=driveZ
 let pr=projection(W,H,actual,time)
 paint(pr,k,(mode===0||mode===4)&&!channel,channel);overlay(pr)
}
function orbit(x,y){
 goal[4]+=x;goal[5]=Math.max(-.05,Math.min(1.56,goal[5]+y))
}
function zoom(factor){goal[3]=Math.max([7,7,6,7,8][mode],Math.min([24,34,23,35,36][mode],goal[3]*factor))}
world.tabIndex=0
let touches=new Map(),span=()=>Math.hypot(...[0,1].map(i=>[...touches.values()][0][i]-[...touches.values()][1][i]))
world.onpointerdown=e=>{world.setPointerCapture(e.pointerId);touches.set(e.pointerId,[e.clientX,e.clientY])}
world.onpointermove=e=>{
 let a=touches.get(e.pointerId);if(!a)return
 let old=touches.size===2?span():0
 touches.set(e.pointerId,[e.clientX,e.clientY])
 if(old)zoom(old/Math.max(1,span()));else orbit((e.clientX-a[0])*.006,(e.clientY-a[1])*.005)
}
world.onlostpointercapture=e=>touches.delete(e.pointerId)
world.addEventListener('wheel',e=>{if(!e.ctrlKey){e.preventDefault();zoom(Math.exp(Math.sign(e.deltaY)*.09))}},{passive:false})
world.onkeydown=e=>{let f={ArrowLeft:()=>orbit(-.14,0),ArrowRight:()=>orbit(.14,0),ArrowUp:()=>orbit(0,.1),ArrowDown:()=>orbit(0,-.1),'+':()=>zoom(.9),'-':()=>zoom(1.1)}[e.key];if(f){e.preventDefault();f()}}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#detail').open&&$('#lab').classList.contains('large')){e.preventDefault();$('#lab').classList.remove('large');toolbar()}})
render();toolbar();resize();new ResizeObserver(resize).observe(stage);requestAnimationFrame(frame)


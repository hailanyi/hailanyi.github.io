const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
const icons={
invest:'M3 3V21H21M6 16L11 11L15 14L21 6M15 6H21V12',
 infra:'M3 21V10H21V21M1 10H23M7 6H17V2H7ZM12 6V10M7 14V17M12 14V17M17 14V17',
 network:'M10 5A2 2 0 1 1 14 5A2 2 0 1 1 10 5M3 18A2 2 0 1 1 7 18A2 2 0 1 1 3 18M17 18A2 2 0 1 1 21 18A2 2 0 1 1 17 18M11 7L6 16M13 7L18 16M7 18H17',
 mail:'M2 5H22V19H2ZM2 5L12 13L22 5',
 book:'M2 4Q7 2 12 6Q17 2 22 4V20Q17 18 12 21Q7 18 2 20ZM12 6V21',
 scholar:'M1 9L12 3L23 9L12 15ZM5 12V17Q12 22 19 17V12M22 10V17',
 git:'M9 22V18Q9 17 10 16C5 16 3 13 3 10Q3 7 5 6L5 2L9 4Q12 3 15 4L19 2V6Q21 8 21 10C21 14 18 16 14 16Q15 17 15 18V22M9 20C5 21 5 18 2 17',
 link:'M5 19L19 5M6 5H19V18',
 map:'M4 10A8 8 0 1 1 20 10Q20 15 12 22Q4 15 4 10ZM9 10A3 3 0 1 1 15 10A3 3 0 1 1 9 10',
 globe:'M2 12A10 10 0 1 1 22 12A10 10 0 1 1 2 12M2 12H22M12 2Q3 12 12 22Q21 12 12 2',
 clock:'M2 12A10 10 0 1 1 22 12A10 10 0 1 1 2 12M12 6V12L16 15',
 cube:'M2 7L12 2L22 7V17L12 22L2 17ZM2 7L12 12L22 7M12 12V22M7 4.5L17 9.5',
 layers:'M2 7L12 2L22 7L12 12ZM2 12L12 17L22 12M2 17L12 22L22 17',
 search:'M3 10A7 7 0 1 1 17 10A7 7 0 1 1 3 10M15 15L22 22',
 arrow:'M4 12H20M14 6L20 12L14 18',
 down:'M5 9L12 16L19 9',
 expand:'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15',
 reset:'M4 10A8 8 0 1 1 5 17M4 4V10H10',
 pause:'M8 5V19M16 5V19',play:'M6 4L20 12L6 20Z',
 eye:'M1 12Q12 -3 23 12Q12 27 1 12ZM9 12A3 3 0 1 1 15 12A3 3 0 1 1 9 12',
 car:'M3 11L6 5H18L21 11V18H3ZM3 11H21M6 14H8M16 14H18M5 18V20M19 18V20',
 drone:'M5 5L19 19M5 19L19 5M2 5A3 3 0 1 1 8 5A3 3 0 1 1 2 5M16 5A3 3 0 1 1 22 5A3 3 0 1 1 16 5M2 19A3 3 0 1 1 8 19A3 3 0 1 1 2 19M16 19A3 3 0 1 1 22 19A3 3 0 1 1 16 19',
 grid:'M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z',
 pin:'M4 21V3Q9 1 13 4T21 4V14Q17 16 13 14T4 13',
 award:'M5 9A7 7 0 1 1 19 9A7 7 0 1 1 5 9M7 14L5 22L12 19L19 22L17 14',
 mouse:'M5 9A7 7 0 0 1 19 9V15A7 7 0 0 1 5 15ZM12 6V10',
 plus:'M5 12H19M12 5V19',minus:'M5 12H19'
}
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[k]+'"/></svg>'
const papers=profile.papers, cloud=buildCloud()
const defaultLang = 'en'
const requestedLang = new URLSearchParams(location.search).get('lang')
let lang = (requestedLang || defaultLang) === 'zh' ? 0 : 1,limit=5,topic=0,term='',expanded=false
const L=(a,b)=>lang?b:a
const names=()=>[L('全部','All'),L('三维目标检测','3D detection'),L('无人机感知','UAV perception'),L('多模态融合','Sensor fusion'),L('跟踪与重建','Tracking & mapping'),L('协同感知','Cooperative Perception')]
const sets=[[],[1,2,3,4,6,7,8,9,10,11,12,13,14,16,17],[0],[1,4,6,7,11,14,20],[15,19,20,21,22],[1,5]]
const features=[{id:14,name:'VirConv',zh:'地面目标感知',en:'Ground Object Perception',desc:['把图像信息投影到三维空间，借助虚拟稀疏卷积融合相机和激光雷达信息。','Virtual sparse convolution brings image features into the LiDAR point cloud for multimodal detection.']},
{id:0,name:'AntiUAV3D',zh:'低空目标感知',en:'Low-Altitude Object Perception',desc:['单目相机如何理解飞行器的三维位置？拖动屋顶视角，对比三架无人机在画面中的投影。','Explore monocular 3D UAV detection. Rotate the rooftop view to compare the three aircraft in projection.']},
{id:1,name:'DOtA++',zh:'协同感知',en:'Cooperative Perception',desc:['车辆、无人机与路侧设备从不同位置观察同一街区。切换双机协同和 V2X 协同，比较各观察者共享的视角。','Switch between UAV and V2X cooperation to compare how vehicles, drones and roadside cameras share views of one street.']}]
function head(i,title,en,extra=''){return '<div class="head"><h2>'+icon(i)+title+'</h2>'+(!lang?'<small>'+en+'</small>':'')+extra+'</div>'}
function drawNews(){
 let list=profile.news[lang]
 $('.lower').classList.toggle('expanded',expanded)
 $('#news').innerHTML=head('clock',L('近期动态','News'),'NEWS','<button id="allnews">'+(expanded?L('收起','Less'):L('全部','All')+' '+list.length)+icon('down')+'</button>')+'<div class="timeline">'+list.slice(0,expanded?list.length:5).map(x=>'<div><time>'+x.slice(1,8).replace('/','.')+'</time><span>'+x.slice(9).replace(' .','.').replace(/(AAAI 2027|IEEE TPAMI|CVPR 2026)/g,'<b>$1</b>')+'</span></div>').join('')+'</div>'
 $('#allnews').onclick=()=>{expanded=!expanded;drawNews()}
}
function render(){
 document.documentElement.lang=lang?'en':'zh-CN'
 $('nav').innerHTML=['top','research','publications','projects','service'].map((x,i)=>'<a href="#'+x+'">'+L(['主页','研究方向','发表论文','项目与荣誉','学术服务'][i],['Home','Research','Publications','Projects & awards','Service'][i])+'</a>').join('')
 $('#lang').innerHTML=icon('globe')+L('EN','中文')
 $('#bio').innerHTML=`<div class="identity"><img src="image/wh.png" alt="Hai Wu"><div><h1>${L('吴海 <span>Hai Wu</span>','Hai Wu <span>吴海</span>')}</h1><strong>${L('鹏城实验室 · 助理研究员','Assistant Research Scientist')}</strong><div class="location">${icon('map')}${L('中国 · 深圳','PCL · Shenzhen, China')}</div></div></div>
 <div class="bioText"><div class="eyebrow">COMPUTER VISION <i>/</i> SPATIAL INTELLIGENCE</div>
 <p>${L('研究计算机视觉与空间智能，关注如何从相机、激光雷达等数据中感知三维世界。2024 年 12 月获厦门大学博士学位，师从温程璐教授与王程教授。','I study computer vision and spatial intelligence at Pengcheng Laboratory. I received my PhD from Xiamen University in 2024, advised by Chenglu Wen and Cheng Wang.')}</p></div>
 <div class="tags">${L(['三维视觉感知','模型轻量化','世界模型'],['3D perception','Efficient AI','World models']).map(x=>'<span>'+x+'</span>').join('')}</div>
 <div class="contact">
  <a href="mailto:wuh05@pcl.ac.cn">${icon('mail')}Email</a>
  <a href="https://scholar.google.com/citations?user=OV7Yt14AAAAJ&hl=en">${icon('scholar')}Scholar</a>
  <a href="https://github.com/hailanyi">${icon('git')}GitHub</a>
  <a href="https://aureon-ai.up.railway.app/" target="_blank" rel="noopener noreferrer">${icon('invest')}${L('个人门户','Gate')}</a>
</div>`
 drawNews()
 $('#research').innerHTML=head('layers',L('研究方向','Research highlights'),'RESEARCH','<a href="#publications">'+L('查看论文','Papers')+icon('arrow')+'</a>')+'<div class="cards">'+features.map((f,i)=>`<button class="feature"><div class="thumb"><canvas width="560" height="224"></canvas><span>0${i+1}</span></div><div class="caption"><h3>${L(f.zh,f.en)}${icon('link')}</h3><div>${f.name} <i>/</i> ${papers[f.id].v}</div></div></button>`).join('')+'</div>'
 $$('.feature').forEach((b,i)=>{b.onclick=()=>openHighlight(i);let canvas=b.querySelector('canvas')
 let tick=0,start=0
 preview(canvas,i)
 if(!reduced){
  b.onpointerenter=()=>{
   start=performance.now()
   tick=setInterval(()=>preview(canvas,i,(performance.now()-start)*.00064),60)
  }
  b.onpointerleave=()=>{clearInterval(tick);preview(canvas,i)}
 }})
 $('#pubhead').innerHTML=head('book',L('发表论文','Publications'),'PUBLICATIONS','<span id="count"></span>')+'<label>'+icon('search')+'<input type="search" placeholder="'+L('搜索论文、作者、会议或年份','Title, author, venue or year')+'"></label>'
 $('input').value=term;$('input').oninput=e=>{term=e.target.value;limit=5;drawPapers()}
 $('#filters').innerHTML=names().map((n,i)=>'<button aria-pressed="'+(topic===i)+'">'+n+'</button>').join('')
 $$('#filters button').forEach((el,i)=>el.onclick=()=>{topic=i;limit=5;$$('#filters button').forEach((e,j)=>e.setAttribute('aria-pressed',j===i));drawPapers()})
 drawPapers()
 $('#projects').innerHTML=head('pin',L('科研项目','Projects'),'PROJECTS')+profile.projects[lang].map(s=>'<div class="grant"><small>2027 — 2030　 /　 PI</small><h3>'+s.split(/，2027|, 2027/)[0]+'</h3>'+L('项目主持人','Principal Investigator')+'</div>').join('')
 $('#awards').innerHTML=head('award',L('竞赛与荣誉','Awards & competitions'),'AWARDS')+'<ul>'+profile.awards[lang].map(x=>'<li>'+x+'</li>').join('')+'</ul>'
 let a=profile.activities[lang]
 $('#service').innerHTML=head('scholar',L('学术服务与经历','Academic service & experience'),'SERVICE')+'<div class="review">'+L('学术审稿','Reviewer')+a.slice(0,-1).map((x,i)=>'<abbr title="'+x+'">'+['CVPR','NeurIPS','ICLR','AAAI','TPAMI','TIP','TCSVT','TITS'][i]+'</abbr>').join('')+'</div><p>'+a.at(-1)+'</p>'
 $('footer').innerHTML='<span>© Hai Wu · Pengcheng Laboratory</span><a href="mailto:wuh05@pcl.ac.cn">wuh05@pcl.ac.cn</a><a href="mailto:wuhai@stu.xmu.edu.cn">wuhai@stu.xmu.edu.cn</a><a href="#top">↑ '+L('回到顶部','Top')+'</a>'
 markNav()
}
function links(p){
 return '<div class="refs">'+p.links.map((url,i)=>'<a target="_blank" rel="noopener" href="'+url+'">'+icon(i?'git':'book')+(i?L('代码','Code'):L('论文','Paper'))+icon('link')+'</a>').join('')+'</div>'
}
function drawPapers(){
 let ids=papers.map((p,i)=>i).filter(i=>(!topic||sets[topic].includes(i))&&[...papers[i].t,papers[i].a.replace(/<[^>]*>/g,''),papers[i].v].join(' ').toLowerCase().includes(term.trim().toLowerCase()))
 $('#count').textContent=ids.length+' / '+papers.length
 $('#papers').innerHTML=ids.slice(0,limit).map(i=>{
  let p=papers[i]
  return `<article class="paper"><button class="figure" data-id="${i}" aria-label="${L('放大配图','Enlarge figure')}"><img loading="lazy" src="${p.img}" alt=""><span>${icon('expand')}</span></button><div><div class="venue">${p.v}</div><h3><button data-id="${i}">${p.t[lang]}</button></h3>${lang?'':'<div class="original">'+p.t[1]+'</div>'}<p>${p.a}</p>${links(p)}</div></article>`
 }).join('')||'<p>'+L('没有匹配的论文，请更换关键词或筛选方向。','No matches. Try a different query or topic.')+'</p>'
 $$('#papers [data-id]').forEach(b=>b.onclick=()=>openPaper(+b.dataset.id))
 $('#more').hidden=limit>=ids.length;$('#more').innerHTML=L('加载更多','Show more')+' · '+Math.min(limit,ids.length)+' / '+ids.length+icon('down')
}
$('#more').onclick=()=>{limit+=5;drawPapers()}
function openPaper(i){
 let p=papers[i]
 $('#inside').innerHTML=`<div class="venue">${p.v}</div><h2>${p.t[lang]}</h2><p>${p.a}</p><img src="${p.img}" alt="${L('论文配图','Paper figure')}">${links(p)}`

 $('dialog').showModal();$('dialog').scrollTop=0
}
$('.close').onclick=()=>$('dialog').close()
$('dialog').onclick=e=>{if(e.target===$('dialog'))$('dialog').close()}
function markNav(){
 let links=$$('nav a'),idx=0
 links.forEach((a,i)=>{if(i&&$(a.hash).getBoundingClientRect().top<125)idx=i})
 if(innerHeight+scrollY>=document.documentElement.scrollHeight-3)idx=location.hash==='#projects'&&$('#projects').getBoundingClientRect().top>0?3:links.length-1
 links.forEach((a,i)=>a.classList.toggle('active',i===idx))
}
addEventListener('hashchange',markNav)
addEventListener('scroll',markNav,{passive:true})
$('#lang').onclick=()=>{lang=1-lang;render();toolbar()}


const highlight=$('#highlight'),lab=$('#lab')
const reading=[
 {mode:0,main:[14,7,11,4],related:[6,12]},
 {mode:2,main:[0],related:[9,16,19]},
 {mode:4,main:[1,5],related:[14,7]}
]
let savedView
function openHighlight(i){
 const rule=reading[i],f=features[i]
 savedView={mode,startDrive,cam:cam.slice(),goal:goal.slice(),channel,labels,paused,large:lab.classList.contains('large')}
 lab.classList.remove('large')
 $('#hTitle').innerHTML=icon('layers')+L(f.zh,f.en)
 $('#spot').append(lab)
 const rows=(ids,heading)=>'<h3>'+heading+' <small>'+ids.length+'</small></h3>'+ids.map(id=>{
  let p=papers[id]
  return `<article class="entry"><button data-paper="${id}"><img src="${p.img}" alt=""><span><span class="venue">${p.v}</span><strong>${p.t[lang]}</strong><span class="credit">${p.a}</span></span></button>${links(p)}</article>`
 }).join('')
 $('#collection').innerHTML='<p>'+f.desc[lang]+'</p>'+rows(rule.main,L('代表论文','Selected papers'))+rows(rule.related,L('相关方法与数据集','Related methods & datasets'))
 $$('#collection [data-paper]').forEach(b=>b.onclick=()=>openPaper(+b.dataset.paper))
 channel=0;labels=true;paused=reduced
 setMode(rule.mode);cam=goal.slice()
 highlight.showModal();highlight.scrollTop=0;resize()
}
highlight.onclose=()=>{
 $('.layout').append(lab)
 ;({mode,startDrive,cam,goal,channel,labels,paused}=savedView)
 lab.classList.toggle('large',savedView.large)
 toolbar();resize();markNav()
}
$('.back').onclick=()=>highlight.close()
highlight.onclick=e=>{if(e.target===highlight)highlight.close()}


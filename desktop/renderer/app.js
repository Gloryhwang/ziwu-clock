/* 子午流注 · 桌面助手 渲染层主逻辑 */
'use strict';
/* ============ 数据 ============ */
var SHICHEN=[
 {dz:'子',alias:'夜半',mer:'胆经当令',five:'水·胆',gan:'少阳胆经',motto:'胆经当令 · 安睡以养少阳之气',do:['入睡','存想'],dont:['熬夜','进食'],tip:'子时一阳初生，最宜深睡以助胆气升发。睡前远离屏幕，可揉按风池穴助眠。',start:1380},
 {dz:'丑',alias:'鸡鸣',mer:'肝经当令',five:'木·肝',gan:'足厥阴肝经',motto:'肝经当令 · 深睡以养肝血',do:['熟睡','闭目'],dont:['饮酒','动怒'],tip:'肝藏血，人卧则血归于肝。丑时熟睡最养肝血，怒则气上，最忌夜半动气。',start:60},
 {dz:'寅',alias:'平旦',mer:'肺经当令',five:'金·肺',gan:'手太阴肺经',motto:'肺经当令 · 静息以助肺气肃降',do:['深呼吸','轻梳头'],dont:['寒凉','剧烈运动'],tip:'寅时肺经当令，呼吸宜深长匀细。晨起先饮温水一杯，助肺气宣发。',start:180},
 {dz:'卯',alias:'日出',mer:'大肠经当令',five:'金·大肠',gan:'手阳明大肠经',motto:'大肠经当令 · 起身排浊饮温水',do:['排便','温水'],dont:['赖床','冷饮'],tip:'卯时阳气渐盛，宜起身活动。一杯温水唤醒肠道，排浊出新，神清气爽。',start:300},
 {dz:'辰',alias:'食时',mer:'胃经当令',five:'土·胃',gan:'足阳明胃经',motto:'胃经当令 · 早食宜温宜热',do:['早餐','按摩足三里'],dont:['空腹','急食'],tip:'辰时胃气最盛，早餐宜温热易消化。四指轻叩足三里，助脾胃运化。',start:420},
 {dz:'巳',alias:'隅中',mer:'脾经当令',five:'土·脾',gan:'足太阴脾经',motto:'脾经当令 · 运化最旺宜安心用脑',do:['工作','轻拍脾经'],dont:['思虑过度','久坐'],tip:'巳时脾经当令，运化最旺，正是用脑良辰。久坐每过一时辰起身活动片刻。',start:540},
 {dz:'午',alias:'日中',mer:'心经当令',five:'火·心',gan:'手少阴心经',motto:'心经当令 · 小憩以养心安神',do:['午休','静坐'],dont:['剧烈运动','大怒'],tip:'午时一阴生，心经当令。小憩一刻钟胜过夜眠一小时，闭目养神最宜。',start:660},
 {dz:'未',alias:'日昳',mer:'小肠经当令',five:'火·小肠',gan:'手太阳小肠经',motto:'小肠经当令 · 午后小食养血脉',do:['小食','分清泌浊'],dont:['饱食','生冷'],tip:'未时小肠泌别清浊，午餐营养此时吸收。可少量果仁，忌冷饮伤阳。',start:780},
 {dz:'申',alias:'晡时',mer:'膀胱经当令',five:'水·膀胱',gan:'足太阳膀胱经',motto:'膀胱经当令 · 多饮温水勤活动',do:['饮水','伸展'],dont:['憋尿','久坐'],tip:'申时膀胱经当令，是多饮温水、活动筋骨的良辰。起身拉筋，气机通畅。',start:900},
 {dz:'酉',alias:'日入',mer:'肾经当令',five:'水·肾',gan:'足少阴肾经',motto:'肾经当令 · 晚餐宜清淡敛阳',do:['清淡晚餐','搓腰'],dont:['咸食','过劳'],tip:'酉时肾经当令，晚餐七分饱、口味淡。双手搓热捂腰眼，养肾固本。',start:1020},
 {dz:'戌',alias:'黄昏',mer:'心包经当令',five:'火·心包',gan:'手厥阴心包经',motto:'心包经当令 · 散步谈心舒心气',do:['散步','谈心'],dont:['争吵','饱食'],tip:'戌时心包经当令，宜轻松愉悦。饭后缓行百步，与家人闲话，心气舒畅。',start:1140},
 {dz:'亥',alias:'人定',mer:'三焦经当令',five:'火·三焦',gan:'手少阳三焦经',motto:'三焦经当令 · 安情绪百脉准备安眠',do:['泡脚','安神'],dont:['忧思','屏幕'],tip:'亥时三焦通百脉，宜安静收敛。温水泡脚引火归元，亥时末安睡最养人。',start:1260}
];
var WEEK=['日','一','二','三','四','五','六'];
var GAN=['甲','乙','丙','丁','戊','己','庚','辛','壬','癸'];
var ZHI=['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'];
var SX=['鼠','牛','虎','兔','龙','蛇','马','羊','猴','鸡','狗','猪'];
function idxOf(h){return h<23?Math.floor(((h+1)%24)/2):0;}
function ganzhiYear(y,m,d){var y2=(m<3||d<4)?y-1:y;return GAN[(y2-4)%10]+ZHI[(y2-4)%12]+SX[(y2-4)%12]+'年';}
function $(id){return document.getElementById(id);}
var pad=n=>String(n).padStart(2,'0');

/* ============ 持久化 ============ */
var store;
try{store=JSON.parse(localStorage.getItem('ziwu.v1')||'{}');}catch(e){store={};}
store.labels=store.labels||{};store.todos=store.todos||[];store.cardPos=store.cardPos||null;
function save(){try{localStorage.setItem('ziwu.v1',JSON.stringify(store));}catch(e){}}

/* ============ 罗盘 ============ */
var NS='http://www.w3.org/2000/svg';
function buildCompass(){
  var el=$('compassWrap');
  var defs='<defs>'
   +'<radialGradient id="gSector"><stop offset="0%" stop-color="rgba(242,226,189,.30)"/><stop offset="100%" stop-color="rgba(242,226,189,.06)"/></radialGradient>'
   +'<linearGradient id="gNeedle" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f2e2bd"/><stop offset="100%" stop-color="rgba(217,185,138,.1)"/></linearGradient>'
   +'<filter id="fGlow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="2.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>'
   +'<filter id="fG" x="-120%" y="-120%" width="340%" height="340%"><feGaussianBlur stdDeviation="1.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>'
   +'<radialGradient id="gHalo"><stop offset="0%" stop-color="rgba(242,226,189,.28)"/><stop offset="100%" stop-color="rgba(242,226,189,0)"/></radialGradient>'
   +'</defs>';
  var s='<circle cx="180" cy="180" r="176" fill="none" stroke="rgba(217,185,138,.35)" stroke-width="1"/>'
   +'<circle cx="180" cy="180" r="168" fill="none" stroke="rgba(217,185,138,.18)" stroke-width="1"/>'
   +'<circle cx="180" cy="180" r="118" fill="none" stroke="rgba(217,185,138,.22)" stroke-width="1" stroke-dasharray="1 4"/>'
   +'<circle cx="180" cy="180" r="60" fill="rgba(16,28,40,.55)" stroke="rgba(217,185,138,.4)" stroke-width="1"/>'
   +'<circle cx="180" cy="180" r="52" fill="none" stroke="rgba(217,185,138,.2)" stroke-width="1"/>';
  var rad=a=>(a-90)*Math.PI/180;
  var p=function(r,a){return (180+r*Math.cos(rad(a))).toFixed(2)+' '+(180+r*Math.sin(rad(a))).toFixed(2);};
  for(var i=0;i<12;i++){
    var a1=i*30+165,a2=a1+30;
    var d='M '+p(160,a1)+' A 160 160 0 0 1 '+p(160,a2)+' L '+p(64,a2)+' A 64 64 0 0 0 '+p(64,a1)+' Z';
    s+='<path class="sector" data-i="'+i+'" d="'+d+'"/>';
    var cx=180+112*Math.cos(rad(i*30+180)),cy=180+112*Math.sin(rad(i*30+180));
    s+='<text x="'+cx.toFixed(1)+'" y="'+(cy+7).toFixed(1)+'" text-anchor="middle" class="brtxt">'+SHICHEN[i].dz+'</text>';
  }
  for(var j=0;j<24;j++){var ra=j*15+172.5;
    s+='<line x1="'+(180+126*Math.cos(rad(ra))).toFixed(1)+'" y1="'+(180+126*Math.sin(rad(ra))).toFixed(1)
     +'" x2="'+(180+134*Math.cos(rad(ra))).toFixed(1)+'" y2="'+(180+134*Math.sin(rad(ra))).toFixed(1)
     +'" stroke="rgba(217,185,138,.35)" stroke-width="1"/>';}
  s+='<g id="needleG"><path d="M 180 62 L 186 180 L 180 210 L 174 180 Z" fill="url(#gNeedle)" filter="url(#fGlow)"/>'
   +'<circle cx="180" cy="180" r="7" fill="#0d1826" stroke="rgba(217,185,138,.7)" stroke-width="1.4"/></g>';
  s+='<text x="180" y="196" text-anchor="middle" class="czi" id="ziTxt">--</text>'
   +'<text x="180" y="218" text-anchor="middle" class="calias" id="ziAlias">--</text>';
  el.innerHTML='<svg id="compass" viewBox="0 0 360 360">'+defs+s+'</svg>';
}
var arcLine=function(r,a1,a2){
  var rad2=a=>(a-90)*Math.PI/180;
  var p=function(r,a){return (180+r*Math.cos(rad2(a))).toFixed(2)+' '+(180+r*Math.sin(rad2(a))).toFixed(2);};
  return 'M '+p(r,a1)+' A '+r+' '+r+' 0 '+(a2-a1>180?1:0)+' 1 '+p(r,a2);
};

/* ============ 时间与卡片 ============ */
var lastMin=-1,lastDay=-1,lastIdx=-1,needleG=null,prog=null,els={};
function renderShichen(idx){
  var d=SHICHEN[idx];
  $('ziTxt').textContent=d.dz;$('ziAlias').textContent=d.alias;
  $('meridian').textContent=d.mer;$('five').textContent=d.five;
  $('motto').textContent=d.motto;$('do').textContent=d.do.join(' · ');$('dont').textContent=d.dont.join(' · ');
  $('tip').textContent=d.tip;
  document.querySelectorAll('.sector').forEach(function(x){
    x.classList.toggle('active',+x.dataset.i===idx);});
}
function switchShichen(idx){
  ['meridian','five','motto','do','dont','tip'].forEach(function(k){$(k).classList.add('leaving');});
  setTimeout(function(){
    renderShichen(idx);
    ['meridian','five','motto','do','dont','tip'].forEach(function(k){$(k).classList.remove('leaving');});
  },300);
}
function tick(){
  var n=new Date(),h=n.getHours(),m=n.getMinutes(),s=n.getSeconds();
  if(m!==lastMin){els.tm.innerHTML=pad(h)+':'+pad(m)+'<b>:'+pad(s)+'</b>';
    if(n.getDate()!==lastDay){els.dd.textContent=n.getFullYear()+'年'+(n.getMonth()+1)+'月'+n.getDate()+'日 · 星期'+WEEK[n.getDay()]+' · '+ganzhiYear(n.getFullYear(),n.getMonth()+1,n.getDate());lastDay=n.getDate();}
    lastMin=m;}
  var angle=(h+m/60+s/3600)/24*360+180;
  needleG.style.transform='rotate('+angle+'deg)';
  var idx=idxOf(h);
  prog.setAttribute('d',arcLine(130,idx*30+165,angle));
  if(idx!==lastIdx){if(lastIdx===-1)renderShichen(idx);else switchShichen(idx);lastIdx=idx;}
  var ns=SHICHEN[(idx+1)%12],mins=((ns.start-(h*60+m))+1440)%1440;
  els.next.textContent='距 '+ns.dz+'时「'+ns.alias+'」还有 '+(mins>=60?Math.floor(mins/60)+'时'+mins%60+'分':mins+'分');
}

/* ============ 北斗七星（真实星表几何） ============ */
var STARS=[
 {name:'天枢',dx:-.402,dy:.300},
 {name:'天璇',dx:-.420,dy:.134},
 {name:'天玑',dx:-.194,dy:.041},
 {name:'天权',dx:-.094,dy:.140},
 {name:'玉衡',dx:.074,dy:.100},
 {name:'开阳',dx:.204,dy:.063},
 {name:'摇光',dx:.300,dy:-.115}
];
var POLE={name:'紫微',dx:.85,dy:-.57};
var zone=null,lineSvg=null;
function starPts(cx,cy,rO,rI){var p=[];for(var i=0;i<10;i++){var r=i%2===0?rO:rI,a=-90+i*36;
  p.push((cx+r*Math.cos(a*Math.PI/180)).toFixed(1)+','+(cy+r*Math.sin(a*Math.PI/180)).toFixed(1));}return p.join(' ');}
function starSVG(big){
  var R=58;
  return '<svg viewBox="0 0 120 120">'
   +'<g class="rays">'
   +'<polygon points="60,'+(60-R)+' 63,60 60,'+(60+R)+' 57,60"'+(big?' style="fill:rgba(250,242,216,.5)"':'')+'/>'
   +'<polygon points="'+(60-R)+',60 60,57 '+(60+R)+',60 60,63"'+(big?' style="fill:rgba(250,242,216,.5)"':'')+'/>'
   +(big?'<polygon points="'+(60-R*.62)+','+(60-R*.62)+' 60,57 '+(60+R*.62)+','+(60-R*.62)+' 60,63" style="fill:rgba(250,242,216,.4)"/>'
        +'<polygon points="'+(60-R*.62)+','+(60+R*.62)+' 60,57 '+(60+R*.62)+','+(60+R*.62)+' 60,63" style="fill:rgba(250,242,216,.4)"/>':'')
   +'</g>'
   +'<circle class="halo" cx="60" cy="60" r="40"'+(big?' style="fill:rgba(248,240,214,.34)"':'')+'/>'
   +(big?'<circle cx="60" cy="60" r="50" fill="none" stroke="rgba(250,242,216,.5)" stroke-width="1" stroke-dasharray="3 5"/>':'')
   +'<polygon class="starbody" points="'+starPts(60,60,45,18)+'"'+(big?' style="fill:rgba(252,248,232,.5);stroke:#f6ecd0;stroke-opacity:1"':'')+'/>'
   +'<circle class="core" cx="60" cy="60" r="'+(big?6:4)+'"'+(big?' style="fill:#fffdf4"':'')+'/>'
   +'</svg>';}
function bindLabel(lab,key){
  var def=lab.textContent;
  if(store.labels[key])lab.textContent=store.labels[key];
  lab.setAttribute('contenteditable','false'); // 平时只读，双击改名（单击留给弹层）
  lab.addEventListener('dblclick',function(e){
    e.stopPropagation();
    lab.setAttribute('contenteditable','true');
    lab.focus();
    var r=document.createRange();r.selectNodeContents(lab);
    var sel=window.getSelection();sel.removeAllRanges();sel.addRange(r);});
  lab.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();lab.blur();}});
  lab.addEventListener('blur',function(){
    var t=lab.textContent.replace(/\s+/g,'').trim();
    if(!t)t=def;if(t.length>4)t=t.slice(0,4);
    lab.textContent=t;store.labels[key]=t;save();
    lab.setAttribute('contenteditable','false');});
}
function bindPopup(d,title,dirName){
  if(dirName)d.setAttribute('data-dir',dirName);
  d.addEventListener('click',function(e){
    if(window.deskUI)window.deskUI.showFolder(title(),dirName);});
}
function makeStar(s,idx){
  var d=document.createElement('div');d.className='sunit';
  d.style.animationDelay=(idx*.45)+'s';
  d.innerHTML=starSVG(false)+'<div class="label" contenteditable="true" spellcheck="false">'+s.name+'</div>';
  bindLabel(d.querySelector('.label'),'star-'+s.name);
  bindPopup(d,function(){return d.querySelector('.label').textContent;},s.name);
  return d;}
function makePole(){
  var d=document.createElement('div');d.className='sunit pole';
  d.innerHTML=starSVG(true)+'<div class="label" contenteditable="true" spellcheck="false">'+POLE.name+'</div>';
  bindLabel(d.querySelector('.label'),'pole');
  bindPopup(d,function(){return d.querySelector('.label').textContent;},'紫微');
  return d;}
function drawL(a,b,color){
  var r1=a.getBoundingClientRect(),r2=b.getBoundingClientRect();
  var x1=r1.left+r1.width/2,y1=r1.top+r1.width/2,x2=r2.left+r2.width/2,y2=r2.top+r2.width/2;
  var l=document.createElementNS(NS,'line');
  l.setAttribute('x1',x1);l.setAttribute('y1',y1);l.setAttribute('x2',x2);l.setAttribute('y2',y2);
  l.setAttribute('stroke',color);l.setAttribute('stroke-width','1');l.setAttribute('stroke-dasharray','2 5');l.setAttribute('stroke-linecap','round');
  lineSvg.appendChild(l);}
function layout(){
  if(!lineSvg)return;
  var D=Math.min(innerHeight*.75,innerWidth*.88),cx=innerWidth/2,cy=innerHeight/2;
  zone.querySelectorAll('.sunit').forEach(function(x){x.remove();});
  while(lineSvg.firstChild)lineSvg.removeChild(lineSvg.firstChild);
  var pos=[];
  STARS.concat([POLE]).forEach(function(s,i){
    var d=i<7?makeStar(s,i):makePole();
    d.style.left=(cx+s.dx*D)+'px';d.style.top=(cy+s.dy*D)+'px';
    zone.appendChild(d);pos.push(d);});
  for(var i=0;i<6;i++)drawL(pos[i],pos[i+1],'rgba(217,185,138,.32)');
  drawL(pos[0],pos[3],'rgba(217,185,138,.22)');
  drawL(pos[6],pos[7],'rgba(242,226,189,.5)');
  if(window.rebindDrops)window.rebindDrops(); // 星星重建后重绑拖放
}
/* 八方來財 */
var CWORDS=['八','方','來','財'];
function initBwords(){
  var bw=document.createElement('div');bw.id='bwords';
  CWORDS.forEach(function(c,i){
    var d=document.createElement('div');d.className='bunit';
    d.style.animationDelay=(i*.55)+'s';
    d.innerHTML='<div class="bz">'+c+'</div><div class="label" contenteditable="true" spellcheck="false">'+c+'</div>';
    bindLabel(d.querySelector('.label'),'bw-'+c);
    bindPopup(d,function(){return d.querySelector('.label').textContent;},'八方來財');
    bw.appendChild(d);});
  zone.appendChild(bw);}

/* ============ 养生卡：拖动 + 收起 + 位置持久化 ============ */
function initCard(){
  var card=$('card');
  if(store.cardPos){card.style.right='auto';card.style.bottom='auto';
    card.style.left=store.cardPos.l+'px';card.style.top=store.cardPos.t+'px';}
  var dragging=false,ox=0,oy=0;
  card.addEventListener('pointerdown',function(e){
    if(e.target.classList.contains('label')||e.target.id==='miniBtn')return;
    var r=card.getBoundingClientRect();
    card.style.left=r.left+'px';card.style.top=r.top+'px';card.style.right='auto';card.style.bottom='auto';
    ox=e.clientX-r.left;oy=e.clientY-r.top;dragging=true;
    card.setPointerCapture(e.pointerId);card.classList.add('dragging');});
  card.addEventListener('pointermove',function(e){if(!dragging)return;
    var x=Math.max(6,Math.min(innerWidth-80,e.clientX-ox)),y=Math.max(6,Math.min(innerHeight-50,e.clientY-oy));
    card.style.left=x+'px';card.style.top=y+'px';});
  card.addEventListener('pointerup',function(){dragging=false;card.classList.remove('dragging');
    var r=card.getBoundingClientRect();store.cardPos={l:Math.round(r.left),t:Math.round(r.top)};save();});
  $('miniBtn').addEventListener('click',function(){
    var c=card.classList.toggle('collapsed');
    this.textContent=c?'流注 ▸':'收起 ▾';});
}

/* ============ 弹层 / 星尘 / 鼠标穿透 ============ */
function initMisc(){
  $('popBtn').addEventListener('click',function(){$('pop').classList.remove('show');});
  $('pop').addEventListener('click',function(e){if(e.target===this)this.classList.remove('show');});
  for(var i=0;i<50;i++){var st=document.createElement('div');st.className='star';var sz=Math.random()*1.6+.4;
    st.style.cssText='width:'+sz+'px;height:'+sz+'px;left:'+(Math.random()*100)+'%;top:'+(Math.random()*100)+'%;animation-delay:'+(Math.random()*4)+'s';
    document.body.appendChild(st);}
  if(window.ziwuAPI&&window.ziwuAPI.setClickable){
    var t=null,cur=null;
    document.addEventListener('mousemove',function(e){
      if(t)return;
      t=setTimeout(function(){t=null;
        var el=e.target.closest?e.target.closest('.sunit,.bunit,.scit,#card,#topline,#todoPanel,#todoEntry,#orgEntry,#organize,#pop'):null;
        var on=!!el;
        if(on!==cur){cur=on;window.ziwuAPI.setClickable(on);}},110);});
  }
}

/* ============ 启动 ============ */
function boot(){
  buildCompass();
  needleG=document.getElementById('needleG');
  els={tm:$('tm'),dd:$('dd'),next:$('next')};
  var svg=document.querySelector('#compass');
  var progEl=document.createElementNS(NS,'path');
  progEl.setAttribute('fill','none');progEl.setAttribute('stroke','rgba(242,226,189,.55)');
  progEl.setAttribute('stroke-width','3');progEl.setAttribute('stroke-linecap','round');
  svg.insertBefore(progEl,svg.querySelector('#needleG'));
  prog=progEl;
  zone=$('zone');lineSvg=$('lines');
  layout();initBwords();
  if(window.rebindDrops)window.rebindDrops(); // 八方來財创建于 layout 之后，需补绑拖放
  initCard();initMisc();
  setInterval(tick,1000);tick();
}
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',boot):boot();

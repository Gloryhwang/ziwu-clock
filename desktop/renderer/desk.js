/* 子午流注 · 桌面助手 —— 星文件夹视图 + 整理桌面（Electron 真数据 / 浏览器演示数据） */
'use strict';
(function(){
  var api = window.deskAPI || null;
  var esc = function(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');};
  var DEMO_FILES=['项目计划书.docx','旅行照片.png','年度预算.xlsx','发布会剪辑.mp4','会议纪要.pdf','安装包-工具.zip'];
  var DEMO_SCAN={files:[
    {name:'项目计划书.docx',dir:'天枢',tip:'文档'},
    {name:'旅行照片.png',dir:'天璇',tip:'图片'},
    {name:'年度预算.xlsx',dir:'开阳',tip:'表格数据'},
    {name:'发布会剪辑.mp4',dir:'天玑',tip:'影音'},
    {name:'安装包-工具.zip',dir:'玉衡',tip:'程序与压缩'},
    {name:'随机笔记.txt',dir:'摇光',tip:'其他'}
  ]};
  var DEMO_LNK={name:'某软件.lnk',dir:'紫微',tip:'快捷方式'};

  /* ===== 星文件夹弹层 ===== */
  var appMode=false,appList=null;
  function renderList(r,dirName){
    var ul=$('popList');
    var sys=(dirName==='紫微')?'<div class="popSys"><span data-sys="computer">此电脑 · 直达</span><span data-sys="recycle">回收站 · 直达</span><span data-sys="apps">✚ 添加应用</span></div>':'';
    if(!r||!r.files||!r.files.length){ul.innerHTML=sys+'<li class="pleer">空文件夹 · 尚无归档文件</li>';return;}
    ul.innerHTML=sys+r.files.map(function(f){return '<li draggable="true" data-name="'+esc(f)+'">'+esc(f)+'<span class="tosm" data-sm="'+esc(f)+'" title="发送到开始菜单">➤开</span><span class="mv" data-mv="'+esc(f)+'" title="移动到…">移</span></li>';}).join('');
  }
  function renderApps(){
    var ul=$('popList');
    if(!appList||!appList.length){ul.innerHTML='<div class="ohead2">选择要收入紫微的应用</div><li class="pleer">开始菜单未发现快捷方式</li>';return;}
    ul.innerHTML='<div class="ohead2">开始菜单应用 · 点击收入「紫微」<span id="appBack">‹ 返回</span></div>'
      +appList.map(function(a,i){return '<li class="approw" data-ai="'+i+'">'+esc(a.name)+'</li>';}).join('');
  }
  function showFolder(name,dirName){
    appMode=false;
    $('popTitle').textContent=name;
    $('popSub').textContent=dirName?('桌面 · 「'+dirName+'」文件夹'):'';
    var ul=$('popList');
    ul.innerHTML='<li class="pleer">读取中…</li>';
    $('popText').textContent='';$('popText').style.display='none';
    $('popOpen').style.display=dirName?'':'none';
    $('popOpen').textContent='打开文件夹';
    $('pop').classList.add('show');
    if(!dirName)return;
    (api?api.listFolder(dirName):Promise.resolve({files:DEMO_FILES})).then(function(r){renderList(r,dirName);});
  }
  var suppressClick=0; // 拖拽松手后短暂屏蔽 click，防止误开文件
  document.addEventListener('dragend',function(){
    document.body.classList.remove('dragging');
    suppressClick=Date.now()+400;});
  $('popList').addEventListener('click',function(e){
    if(Date.now()<suppressClick)return;
    var s=e.target.closest?e.target.closest('[data-sys]'):null;
    if(s){
      if(s.dataset.sys==='apps'){
        if(api){appMode=true;api.startMenuApps().then(function(l){appList=l||[];renderApps();});}
        else{appList=[{name:'Adobe Photoshop',path:''},{name:'DeepSeek Harness',path:''},{name:'百度网盘',path:''},{name:'微信',path:''},{name:'抖音',path:''}];renderApps();}
      }else if(api)api.openShell(s.dataset.sys);
      return;}
    if(e.target.id==='appBack'){appMode=false;if(curDir)window.deskUI.showFolder(curDir,curDir);return;}
    var ap=e.target.closest?e.target.closest('.approw'):null;
    if(ap&&appMode){
      var a=appList[+ap.dataset.ai];
      if(api)api.addApp(a.path).then(function(){toast('已收入紫微 · 点击列表即可启动');appMode=false;window.deskUI.showFolder('紫微','紫微');});
      else toast('演示模式 · 本机 App 中可用');
      return;}
    var li=e.target.closest?e.target.closest('li[data-name]'):null;
    if(li&&curDir){
      var mv=e.target.closest?e.target.closest('.mv'):null;
      if(mv){showMoveMenu(mv,mv.dataset.mv);e.stopPropagation();return;}
      var sm=e.target.closest?e.target.closest('.tosm'):null;
      if(sm){ // 发送到开始菜单
        if(api)api.sendStartMenu(curDir,sm.dataset.sm).then(function(){toast('已发送到开始菜单');});
        else toast('演示模式 · 发送：'+sm.dataset.sm);
        e.stopPropagation();return;}
      if(api)api.openFile(curDir,li.dataset.name);
      else toast('演示模式 · 点开：'+li.dataset.name);}
  });
  /* ===== 点击式移动菜单（拖拽的保底路径） ===== */
  var MOVE_TARGETS=['散放界面','天枢','天璇','天玑','天权','玉衡','开阳','摇光','紫微','八方來財','开始菜单'];
  function showMoveMenu(anchor,name){
    var m=document.getElementById('moveMenu');
    if(!m){
      m=document.createElement('div');m.id='moveMenu';
      m.addEventListener('click',function(e){
        var t=e.target.closest?e.target.closest('[data-dst]'):null;
        if(!t)return;
        var dst=t.dataset.dst,mv=window._mvPending;
        m.style.display='none';
        if(!mv)return;
        if(mv.from===dst){toast('已在该星 · 无需移动');return;}
        var call;
        if(dst==='散放界面')call=api?api.moveBetween(mv.from,mv.name,'__scatter'):null;
        else if(dst==='开始菜单')call=api?api.sendStartMenu(mv.from,mv.name):null;
        else call=api?api.moveBetween(mv.from,mv.name,dst):null;
        if(call)call.then(function(r){toast(dst==='散放界面'?'✦ 已散放到界面空白处':(dst==='开始菜单'?'已发送到开始菜单':('已移入「'+dst+'」'+r.moved+' 个')));
          refreshScatter();
          if(curDir)window.deskUI.showFolder(curDir,curDir);});
        else toast('演示模式 · '+mv.name+' → '+dst);});
      document.body.appendChild(m);}
    window._mvPending={from:curDir,name:name};
    m.innerHTML='<div class="mmhead">移动「'+esc(name)+'」到：</div>'
      +MOVE_TARGETS.map(function(t){return '<span data-dst="'+t+'">'+t+'</span>';}).join('');
    var r=anchor.getBoundingClientRect();
    m.style.display='block';
    m.style.left=Math.max(10,Math.min(innerWidth-180,r.left-140))+'px';
    m.style.top=Math.min(innerHeight-220,r.bottom+6)+'px';
  }
  document.addEventListener('click',function(e){
    var m=document.getElementById('moveMenu');
    if(m&&m.style.display==='block'&&!e.target.closest('#moveMenu')&&!e.target.closest('.mv'))m.style.display='none';});
  /* 弹层内拖出：星↔星 / 星→桌面 / 星→八方來財 */
  $('popList').addEventListener('dragstart',function(e){
    var li=e.target.closest?e.target.closest('li[data-name]'):null;
    if(!li||!curDir)return;
    document.body.classList.add('dragging'); // 让 #pop 全屏遮罩放行，星星才能收到 dragover
    e.dataTransfer.setData('text/ziwu-move',JSON.stringify({from:curDir,name:li.dataset.name}));
    e.dataTransfer.effectAllowed='move';});
  document.addEventListener('dragend',function(){document.body.classList.remove('dragging');});
  $('popOpen').addEventListener('click',function(){
    if(api&&curDir)api.openFolder(curDir);});
  var curDir=null;
  var _show=showFolder;
  showFolder=function(name,dirName){curDir=dirName;_show(name,dirName);};

  /* ===== 整理桌面 ===== */
  var scan=null;
  function openPanel(){
    $('organize').classList.add('show');
    $('orgMsg').textContent='';
    $('orgRun').style.display='';
    var ul=$('orgList');
    ul.innerHTML='<div class="pleer" style="text-align:center;color:rgba(236,227,207,.4);padding:20px">扫描桌面中…</div>';
    $('orgEmpty').style.display='none';
    (api?api.scan({includeLnk:$('orgLnk').checked}):Promise.resolve({files:DEMO_SCAN.files.concat($('orgLnk').checked?[DEMO_LNK]:[])})).then(function(r){
      scan=r;
      if(!scan.files.length){ul.innerHTML='';$('orgEmpty').style.display='block';$('orgRun').style.display='none';return;}
      $('orgRun').style.display='';
      ul.innerHTML=scan.files.map(function(f,i){
        return '<div class="orow"><input type="checkbox" checked data-i="'+i+'">'
          +'<span class="oname">'+esc(f.name)+'</span><span class="oarrow">→</span><span class="odst">'+esc(f.dir)+' · '+esc(f.tip)+'</span></div>';
      }).join('');});
  }
  function run(){
    var boxes=$('orgList').querySelectorAll('input[type=checkbox]');
    var sel=[];
    boxes.forEach?boxes.forEach(function(b){if(b.checked)sel.push(scan.files[+b.dataset.i]);})
      :Array.prototype.forEach.call(boxes,function(b){if(b.checked)sel.push(scan.files[+b.dataset.i]);});
    if(!sel.length){$('orgMsg').textContent='未勾选任何文件';return;}
    $('orgRun').disabled=true;
    var p=api?api.organize(sel):new Promise(function(res){setTimeout(function(){res({moved:sel.length});},600);});
    p.then(function(r){
      $('orgRun').disabled=false;
      openPanel();
      $('orgMsg').textContent='✦ 已归档 '+r.moved+' 个文件（可撤销）';});
  }
  function undo(){
    if(!api){$('orgMsg').textContent='演示模式 · 无可撤销操作';return;}
    api.undo().then(function(r){
      openPanel();
      $('orgMsg').textContent='✦ 已还原 '+r.restored+' 个文件';});
  }
  $('orgEntry').addEventListener('click',openPanel);
  $('orgLnk').addEventListener('change',openPanel);
  $('orgClose').addEventListener('click',function(){$('organize').classList.remove('show');});
  $('organize').addEventListener('click',function(e){if(e.target===this)this.classList.remove('show');});
  $('orgRun').addEventListener('click',run);
  $('orgUndo').addEventListener('click',undo);

  /* ===== 系统图标（此电脑/回收站） ===== */
  if(api){
    api.sysIconsState().then(function(r){ if(r&&r.hidden) $('orgSys').checked=true; });
    $('orgSys').addEventListener('change',function(){
      var hide=this.checked;
      $('orgSysNote').textContent=hide?'（执行中·屏幕会闪一下）':'';
      api.sysIcons(hide).then(function(){
        $('orgSysNote').textContent=hide?'（已收纳，见紫微弹层）':'（已恢复桌面显示）';});});
  }else{
    $('orgSys').disabled=true;
    $('orgSysRow').style.opacity=.45;
    $('orgSysRow').title='本机 App 中可用';
  }

  /* ===== 拖入收纳模式 ===== */
  var dragOn=false,dragTimer=null;
  function setDrag(on){
    dragOn=on;
    document.body.classList.toggle('drag-mode',on);
    $('dragBar').style.display=on?'block':'none';
    $('dragToast').textContent='';
    if(api)api.setDragMode(on);
    clearTimeout(dragTimer);
    if(on){
      dragTimer=setTimeout(function(){if(dragOn)toast('收纳 30 秒后自动退出，拖完请按 Esc 留住');},4.5*60*1000);
      dragTimer=setTimeout(function(){if(dragOn)setDrag(false);},5*60*1000);} // 5分钟无操作自动退出
  }
  function toast(t){
    $('dragToast').textContent='✦ '+t;
    clearTimeout(toast.t);
    toast.t=setTimeout(function(){$('dragToast').textContent='';},2600);}
  $('dragEntry').addEventListener('click',function(){setDrag(!dragOn);});
  $('dragBar').addEventListener('click',function(){setDrag(false);});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&dragOn)setDrag(false);});
  window.deskDropMode=setDrag;

  /* 星星拖放绑定（按 data-dir 补绑，避免加载顺序依赖） */
  document.addEventListener('dragover',function(e){if(dragOn)e.preventDefault();});
  document.addEventListener('drop',function(e){if(dragOn)e.preventDefault();}); // 屏蔽 Chromium 默认“打开文件”
  window.bindDrop=function(d,dirName){
    if(d._dropBound)return; d._dropBound=1;
    d.addEventListener('dragover',function(e){e.preventDefault();e.dataTransfer.dropEffect='move';d.classList.add('dragover');});
    d.addEventListener('dragleave',function(){d.classList.remove('dragover');});
    d.addEventListener('drop',function(e){
      e.preventDefault();e.stopPropagation();d.classList.remove('dragover');
      /* 内部拖拽：星↔星移动 */
      var inner=e.dataTransfer.getData('text/ziwu-move');
      if(inner){
        var mv=null; try{mv=JSON.parse(inner);}catch(err){}
        if(!mv||!mv.name)return;
        if(mv.from===dirName)return;
        if(api)api.moveBetween(mv.from,mv.name,dirName).then(function(r){toast('已移入「'+dirName+'」'+r.moved+' 个文件');refreshScatter();if(curDir)window.deskUI.showFolder(curDir,curDir);});
        else toast('演示模式 · '+mv.name+' → '+dirName);
        return;}
      /* 外部文件拖入 */
      var files=Array.prototype.slice.call(e.dataTransfer.files||[]);
      if(!files.length)return;
      if(!api){toast('演示模式 · 拖入收纳请在本机 App 中使用');return;}
      var paths=[];
      for(var i=0;i<files.length;i++){var p=api.pathForFile(files[i]);if(p)paths.push(p);}
      if(!paths.length)return;
      api.dropIn(dirName,paths).then(function(r){toast('已收入「'+dirName+'」'+r.moved+' 个文件');});
    });
  };
  window.rebindDrops=function(){
    var ns=document.querySelectorAll('[data-dir]');
    for(var i=0;i<ns.length;i++)window.bindDrop(ns[i],ns[i].getAttribute('data-dir'));};
  window.rebindDrops();

  /* 收纳模式下拖到空白区 = 散放到界面 */
  var zone=document.getElementById('zone');
  if(zone){
    zone.addEventListener('dragover',function(e){if(dragOn)e.preventDefault();});
    zone.addEventListener('drop',function(e){
      if(!dragOn)return;
      var inner=e.dataTransfer.getData('text/ziwu-move');
      if(!inner)return;
      var mv=null;try{mv=JSON.parse(inner);}catch(err){}
      if(!mv||!mv.name)return;
      e.preventDefault();e.stopPropagation();
      if(mv.from==='__scatter')return; // 本来就在界面上
      if(api)api.moveBetween(mv.from,mv.name,'__scatter').then(function(){
        toast('✦ 已散放到界面空白处');refreshScatter();
        if(curDir)window.deskUI.showFolder(curDir,curDir);});
      else toast('演示模式 · '+mv.name+' → 界面散放');
    });
    /* 收纳模式：空白处拖框 = 框选散件（像 Windows 桌面） */
    zone.addEventListener('pointerdown',function(e){
      if(!dragOn||e.button!==0)return;
      if(e.target.closest&&e.target.closest('.scit'))return;
      var x0=e.clientX,y0=e.clientY;
      var box=document.createElement('div');box.id='selBox';
      box.style.left=x0+'px';box.style.top=y0+'px';
      document.body.appendChild(box);
      var move=function(ev){
        var x1=ev.clientX,y1=ev.clientY;
        box.style.left=Math.min(x0,x1)+'px';box.style.top=Math.min(y0,y1)+'px';
        box.style.width=Math.abs(x1-x0)+'px';box.style.height=Math.abs(y1-y0)+'px';
        var r=box.getBoundingClientRect();
        var its=document.querySelectorAll('.scit');
        for(var i=0;i<its.length;i++){
          var cr=its[i].getBoundingClientRect();
          var hit=!(cr.right<r.left||cr.left>r.right||cr.bottom<r.top||cr.top>r.bottom);
          its[i].classList.toggle('sel',hit);}};
      var up=function(ev){
        document.removeEventListener('pointermove',move);
        document.removeEventListener('pointerup',up);
        box.remove();
        if(!ev||Math.hypot(ev.clientX-x0,ev.clientY-y0)<8){ // 点一下空白=清空选中
          var its=document.querySelectorAll('.scit.sel');
          for(var i=0;i<its.length;i++)its[i].classList.remove('sel');}
        else{var n=document.querySelectorAll('.scit.sel').length;
          if(n)toast('已框选 '+n+' 个文件，拖到星星即可整组收入');}};
      document.addEventListener('pointermove',move);
      document.addEventListener('pointerup',up);
    });
  }

  /* ===== 界面散件层（子午流注界面即桌面） ===== */
  function iconOf(name){
    var e=name.slice(name.lastIndexOf('.')+1).toLowerCase();
    if(['png','jpg','jpeg','gif','bmp','webp'].indexOf(e)>=0)return '🖼';
    if(['mp4','mkv','avi','mov','mp3','wav','flac'].indexOf(e)>=0)return '🎬';
    if(['zip','rar','7z','exe','msi','lnk'].indexOf(e)>=0)return '📦';
    if(['xls','xlsx','csv'].indexOf(e)>=0)return '📊';
    if(['doc','docx','pdf','txt','md'].indexOf(e)>=0)return '📄';
    if(['dwg','dxf'].indexOf(e)>=0)return '📐';
    return '📄';}
  function scatterPos(){
    if(localStorage.getItem('ziwu.scatterVer')!=='3.9'){ // v3.9：清理旧位置数据，散件全部回到新默认区
      try{localStorage.removeItem('ziwu.scatterPos');}catch(e){}
      localStorage.setItem('ziwu.scatterVer','3.9');}
    try{return JSON.parse(localStorage.getItem('ziwu.scatterPos')||'{}');}catch(e){return {};}}
  function saveScatterPos(p){localStorage.setItem('ziwu.scatterPos',JSON.stringify(p));}
  function refreshScatter(){
    var layer=document.getElementById('scatterLayer');
    (api?api.scatterList():Promise.resolve(['安装说明.txt','产品图.png'])).then(function(list){
      layer.innerHTML='';
      var pos=scatterPos();
      var grid=0;
      (list||[]).forEach(function(name){
        var d=document.createElement('div');d.className='scit'; // 拖动统一走 pointer 手势（Windows 习惯：直接拖=挪位置，落在星星=收入）
        d.dataset.name=name;
        var p=pos[name];
        if(!p){ // 默认网格摆放：左下角空白区（避开右下角的待办卡片）
          var col=grid%4,row=Math.floor(grid/4);
          p={x:Math.round(innerWidth*0.05)+col*84,y:innerHeight-170-row*88};grid++;}
        d.style.left=p.x+'px';d.style.top=p.y+'px';
        d.innerHTML='<div class="sic">'+iconOf(name)+'</div><div class="snm">'+esc(name)+'</div><span class="hd" title="拖动">✥</span>';
        /* 统一拖动手势：按下 → 移动（≥4px 视为拖动）→ 松手；落点在星星=收入该星，否则=存位置 */
        d.addEventListener('pointerdown',function(e){
          if(e.button!==0)return;
          if(e.target.closest('.snm')&&e.target.isContentEditable)return; // 改名中不拖
          var sx=e.clientX,sy=e.clientY,moved=false;
          var grp=(d.classList.contains('sel')&&document.querySelectorAll('.scit.sel').length>1)?Array.prototype.slice.call(document.querySelectorAll('.scit.sel')):[d];
          var g0=grp.map(function(g){return {el:g,x:g.offsetLeft,y:g.offsetTop};});
          var underPoint=function(ev){ // 几何判定：遍历星星包围盒（不依赖 elementFromPoint/pointer-events）
            var best=null,bestA=1e18;
            var ns=document.querySelectorAll('[data-dir]');
            for(var i=0;i<ns.length;i++){
              var rr=ns[i].getBoundingClientRect();
              if(ev.clientX>=rr.left&&ev.clientX<=rr.right&&ev.clientY>=rr.top&&ev.clientY<=rr.bottom){
                var a=rr.width*rr.height;
                if(a<bestA){bestA=a;best=ns[i];}}}
            return best;};
          var move=function(ev){
            if(!moved&&Math.hypot(ev.clientX-sx,ev.clientY-sy)<4)return;
            moved=true;
            d.classList.add('dragging');
            var dx=ev.clientX-sx,dy=ev.clientY-sy;
            g0.forEach(function(g){
              g.el.style.left=Math.max(4,Math.min(innerWidth-76,g.x+dx))+'px';
              g.el.style.top=Math.max(4,Math.min(innerHeight-60,g.y+dy))+'px';});
            /* 落点星高亮 */
            var ns=document.querySelectorAll('[data-dir].hover-drop');
            for(var i=0;i<ns.length;i++)ns[i].classList.remove('hover-drop');
            var sEl=underPoint(ev);
            if(sEl)sEl.classList.add('hover-drop');};
          var up=function(ev){
            document.removeEventListener('pointermove',move);
            document.removeEventListener('pointerup',up);
            var ns=document.querySelectorAll('[data-dir].hover-drop');
            for(var i=0;i<ns.length;i++)ns[i].classList.remove('hover-drop');
            if(!moved)return; // 未拖动 → 交给 click 打开
            d.classList.remove('dragging');
            suppressClick=Date.now()+400;
            var sEl=underPoint(ev);
            if(sEl){ // 收入星星（整组）
              var dirName=sEl.getAttribute('data-dir');
              if(api){var jobs=grp.map(function(g){return api.moveBetween('__scatter',g.dataset.name,dirName);});
                Promise.all(jobs).then(function(){
                  toast('已移入「'+dirName+'」'+grp.length+' 个文件');
                  refreshScatter();
                  if(curDir)window.deskUI.showFolder(curDir,curDir);});}
              else toast('演示模式 · '+grp.length+' 个 → '+dirName);
              return;}
            var np=scatterPos(); // 挪位置：整组各自存
            g0.forEach(function(g){np[g.el.dataset.name]={x:g.el.offsetLeft,y:g.el.offsetTop};});
            saveScatterPos(np);};
          document.addEventListener('pointermove',move);
          document.addEventListener('pointerup',up);
        });
        /* 点击打开；双击改名；右键菜单 */
        d.addEventListener('click',function(e){
          if(e.target.classList.contains('hd')||Date.now()<suppressClick)return;
          if(api)api.openFile('__scatter',name);
          else toast('演示模式 · 点开：'+name);});
        d.addEventListener('dblclick',function(e){
          if(e.target.classList.contains('hd'))return;
          var nm=d.querySelector('.snm');
          nm.setAttribute('contenteditable','true');
          nm.focus();
          var r=document.createRange();r.selectNodeContents(nm);
          var sel=window.getSelection();sel.removeAllRanges();sel.addRange(r);});
        d.querySelector('.snm').addEventListener('blur',function(){
          var nm=this;
          nm.setAttribute('contenteditable','false');
          var t=nm.textContent.replace(/\s+/g,'').trim();
          if(!t||t===name){nm.textContent=name;return;}
          if(api)api.rename('__scatter',name,t).then(function(r){
            if(!r.ok){toast(r.err);nm.textContent=name;return;}
            name=r.name;nm.textContent=name;d.dataset.name=name;
            toast('已重命名：'+name);refreshScatter();});
          else {nm.textContent=name;}});
        d.addEventListener('contextmenu',function(e){
          e.preventDefault();e.stopPropagation();
          showScatterCtx(e.clientX,e.clientY,name);});
        layer.appendChild(d);});
    });
  }
  window.refreshScatter=refreshScatter;
  refreshScatter();

  /* 散件右键菜单 */
  function showScatterCtx(x,y,name){
    var m=document.getElementById('ctxMenu');
    if(!m){
      m=document.createElement('div');m.id='ctxMenu';
      document.body.appendChild(m);
      document.addEventListener('click',function(){m.style.display='none';});
      document.addEventListener('contextmenu',function(e){if(!e.target.closest('.scit'))m.style.display='none';});}
    m.innerHTML='<span class="ctx" data-act="open">打开</span>'
      +'<span class="ctx" data-act="move">移动到…</span>'
      +'<span class="ctx" data-act="rename">重命名</span>';
    m.onclick=function(e){
      var t=e.target.closest?e.target.closest('.ctx'):null;
      if(!t)return;
      m.style.display='none';
      if(t.dataset.act==='open'){if(api)api.openFile('__scatter',name);}
      else if(t.dataset.act==='move'){
        var fake=document.createElement('span');
        fake.style.cssText='position:fixed;left:'+x+'px;top:'+y+'px;width:0;height:0;visibility:hidden';
        document.body.appendChild(fake);
        showMoveMenu(fake,name);
        fake.remove();
        m.style.display='none';}
      else if(t.dataset.act==='rename'){
        var its=document.querySelectorAll('.scit');
        for(var i=0;i<its.length;i++)if(its[i].dataset.name===name){
          var nm=its[i].querySelector('.snm');
          nm.setAttribute('contenteditable','true');nm.focus();
          var r=document.createRange();r.selectNodeContents(nm);
          var sel=window.getSelection();sel.removeAllRanges();sel.addRange(r);
          break;}}};
    m.style.display='block';
    m.style.left=Math.min(innerWidth-120,x)+'px';
    m.style.top=Math.min(innerHeight-110,y)+'px';
  }

  window.deskUI={showFolder:showFolder,setDrag:setDrag};
})();

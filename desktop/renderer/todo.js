/* 子午流注 · 桌面助手 待办清单（localStorage 持久化） */
'use strict';
(function(){
  var list=$('todoList'),panel=$('todoPanel'),input=$('todoInput');
  function render(){
    list.innerHTML='';
    var open=0;
    store.todos.forEach(function(t,i){
      if(!t.done)open++;
      var li=document.createElement('li');
      if(t.done)li.className='done';
      li.innerHTML='<span class="tk" data-i="'+i+'"></span><span>'+t.t.replace(/</g,'&lt;')+'</span><span class="tdel" data-i="'+i+'">×</span>';
      list.appendChild(li);});
    $('todoCount').textContent=open||'';
    $('todoEmpty').style.display=store.todos.length?'none':'block';
  }
  list.addEventListener('click',function(e){
    var i=e.target.dataset&&e.target.dataset.i;
    if(i===undefined)return;i=+i;
    if(e.target.classList.contains('tk')){store.todos[i].done=!store.todos[i].done;}
    else if(e.target.classList.contains('tdel')){store.todos.splice(i,1);}
    save();render();});
  function add(){
    var v=input.value.replace(/\s+/g,'');
    if(!v)return;
    store.todos.push({t:v,done:false});
    input.value='';save();render();}
  $('todoAdd').addEventListener('click',add);
  input.addEventListener('keydown',function(e){if(e.key==='Enter')add();});
  $('todoEntry').addEventListener('click',function(){panel.classList.toggle('show');});
  $('todoClose').addEventListener('click',function(){panel.classList.remove('show');});
  render();
})();

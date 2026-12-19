
(function(){
'use strict';
var RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var $ = function(s,r){return (r||document).querySelector(s)}, $$ = function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};

/* ---- 表示モード ---- */
var root=document.documentElement, tbtn=$('.theme');
var ICONS={auto:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 3v18" /><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/></svg>',
light:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
dark:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>'};
var LABEL={auto:'表示：自動',light:'表示：ライト',dark:'表示：ダーク'};
function setTheme(m){ if(m==='auto'){root.removeAttribute('data-theme');} else root.setAttribute('data-theme',m);
  try{localStorage.setItem('theme',m)}catch(e){} if(tbtn){tbtn.innerHTML=ICONS[m];tbtn.setAttribute('aria-label',LABEL[m]);tbtn.title=LABEL[m];} }
var cur='auto'; try{cur=localStorage.getItem('theme')||'auto'}catch(e){}
setTheme(cur);
if(tbtn) tbtn.addEventListener('click',function(){cur={auto:'light',light:'dark',dark:'auto'}[cur];setTheme(cur);});

/* ---- 読了バー・縮むヘッダー・先頭へ・パララックス ---- */
var bar=$('.progress span'), hdr=$('.hdr'), top=$('.totop'), par=$$('[data-parallax]'), ticking=false;
function onScroll(){
  var y=window.scrollY, h=document.documentElement.scrollHeight-innerHeight, p=h>0?Math.min(1,y/h):0;
  if(bar) bar.style.setProperty('--p',p);
  if(hdr) hdr.classList.toggle('scrolled',y>24);
  if(top){top.classList.toggle('show',y>500);top.style.setProperty('--p',p);}
  if(!RM) par.forEach(function(el){el.style.transform='translate3d(0,'+(y*parseFloat(el.dataset.parallax)).toFixed(1)+'px,0)';});
  ticking=false;
}
addEventListener('scroll',function(){if(!ticking){ticking=true;requestAnimationFrame(onScroll);}},{passive:true});
onScroll();
if(top) top.addEventListener('click',function(){scrollTo({top:0,behavior:RM?'auto':'smooth'});});

/* ---- スプリットテキスト ---- */
$$('.split').forEach(function(el){
  if(RM) return;
  el.setAttribute('aria-label',el.textContent.trim());
  var i=0;
  (function walk(node){
    Array.prototype.slice.call(node.childNodes).forEach(function(n){
      if(n.nodeType===3){
        var frag=document.createDocumentFragment();
        Array.from(n.textContent).forEach(function(c){
          if(/\s/.test(c)){frag.appendChild(document.createTextNode(c));return;}
          var s=document.createElement('span');s.className='ch';s.textContent=c;s.style.setProperty('--i',i++);s.setAttribute('aria-hidden','true');frag.appendChild(s);
        });
        n.parentNode.replaceChild(frag,n);
      } else if(n.nodeType===1 && n.tagName!=='BR') walk(n);
    });
  })(el);
  requestAnimationFrame(function(){el.classList.add('go');});
});

/* ---- タイプライター ---- */
$$('[data-type]').forEach(function(el){
  var text=el.getAttribute('data-type'); if(RM){el.textContent=text;return;}
  el.textContent=''; var span=document.createElement('span'), caret=document.createElement('i');
  caret.className='caret'; el.appendChild(span); el.appendChild(caret);
  var i=0, delay=+(el.dataset.delay||500);
  setTimeout(function tick(){ span.textContent=text.slice(0,++i); if(i<text.length) setTimeout(tick, 34+Math.random()*40); else setTimeout(function(){caret.remove()},2400); },delay);
});

/* ---- カウントアップ ---- */
function fmt(v,el){var d=+(el.dataset.dec||0), s=Math.abs(v).toLocaleString('ja-JP',{minimumFractionDigits:d,maximumFractionDigits:d});
  var sign=el.dataset.sign&&v>0?'+':(v<0?'−':''); return sign+s+(el.dataset.unit||'');}
function countUp(el){
  var to=parseFloat(el.dataset.count); if(isNaN(to)) return;
  if(RM){el.textContent=fmt(to,el);return;}
  var t0=null, dur=1400;
  function step(t){ if(!t0)t0=t; var k=Math.min(1,(t-t0)/dur), e=k===1?1:1-Math.pow(2,-10*k); el.textContent=fmt(to*e,el); if(k<1) requestAnimationFrame(step); }
  requestAnimationFrame(step);
}

/* ---- 画面に入ったら（フェードアップ・スタッガー・線・配分バー・カウント） ---- */
$$('.stagger').forEach(function(g){ Array.prototype.forEach.call(g.children,function(c,i){c.style.setProperty('--i',i);}); });
var targets=$$('.reveal,.stagger,.chart,.tl,.alloc,[data-count],.draw-on');
if('IntersectionObserver' in window && !RM){
  var io=new IntersectionObserver(function(es){es.forEach(function(e){ if(!e.isIntersecting) return;
    var el=e.target; el.classList.add('in'); if(el.dataset.count!==undefined) countUp(el); io.unobserve(el); });},{rootMargin:'0px 0px -8% 0px',threshold:.12});
  targets.forEach(function(t){io.observe(t);});
} else targets.forEach(function(el){el.classList.add('in'); if(el.dataset.count!==undefined) countUp(el);});

/* ---- スポットライト ---- */
$$('.spot').forEach(function(c){c.addEventListener('pointermove',function(e){var r=c.getBoundingClientRect();
  c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px');});});

/* ---- アコーディオン（高さをなめらかに） ---- */
$$('details.acc').forEach(function(d){
  var s=d.querySelector('summary'), b=d.querySelector('.acc-body'); if(!s||!b||RM) return;
  s.addEventListener('click',function(e){
    e.preventDefault(); if(d.dataset.busy) return; d.dataset.busy=1;
    if(d.open){ var h=b.offsetHeight; b.animate([{height:h+'px',opacity:1},{height:'0px',opacity:0}],{duration:320,easing:'cubic-bezier(.22,1,.36,1)'}).onfinish=function(){d.open=false;delete d.dataset.busy;}; }
    else { d.open=true; var h2=b.offsetHeight; b.animate([{height:'0px',opacity:0},{height:h2+'px',opacity:1}],{duration:380,easing:'cubic-bezier(.22,1,.36,1)'}).onfinish=function(){delete d.dataset.busy;}; }
  });
});

/* ---- タブ ---- */
$$('[role=tablist]').forEach(function(tl){
  var tabs=$$('[role=tab]',tl), ind=$('.tab-ind',tl);
  function sel(t,focus){ tabs.forEach(function(x){var on=x===t; x.setAttribute('aria-selected',on); x.tabIndex=on?0:-1; var p=document.getElementById(x.getAttribute('aria-controls')); if(p) p.hidden=!on;});
    if(ind){ind.style.width=t.offsetWidth+'px';ind.style.transform='translateX('+t.offsetLeft+'px)';} if(focus)t.focus(); }
  tabs.forEach(function(t,i){ t.addEventListener('click',function(){sel(t);});
    t.addEventListener('keydown',function(e){var k=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0; if(k){sel(tabs[(i+k+tabs.length)%tabs.length],true);}}); });
  sel(tabs.filter(function(t){return t.getAttribute('aria-selected')==='true'})[0]||tabs[0]);
  addEventListener('resize',function(){sel(tabs.filter(function(t){return t.getAttribute('aria-selected')==='true'})[0]);});
});

/* ---- 表：並べ替え・絞り込み ---- */
$$('table.sortable').forEach(function(tb){
  $$('th[data-sort]',tb).forEach(function(th){ th.tabIndex=0;
    function go(){ var idx=Array.prototype.indexOf.call(th.parentNode.children,th), body=tb.tBodies[0], rows=Array.prototype.slice.call(body.rows);
      var dir=th.classList.contains('asc')?-1:1; $$('th',tb).forEach(function(x){x.classList.remove('asc','desc')}); th.classList.add(dir>0?'asc':'desc');
      rows.sort(function(a,b){ var A=a.cells[idx], B=b.cells[idx]; var x=A&&A.dataset.v!==undefined?parseFloat(A.dataset.v):NaN, y=B&&B.dataset.v!==undefined?parseFloat(B.dataset.v):NaN;
        if(!isNaN(x)||!isNaN(y)){ if(isNaN(x)) return 1; if(isNaN(y)) return -1; return (x-y)*dir; }
        return (A?A.textContent:'').localeCompare(B?B.textContent:'','ja')*dir; });
      rows.forEach(function(r){body.appendChild(r)}); }
    th.addEventListener('click',go); th.addEventListener('keydown',function(e){if(e.key==='Enter')go();}); });
});
$$('input[data-filter]').forEach(function(inp){
  function run(){ var q=inp.value.trim().toLowerCase(); $$(inp.dataset.filter).forEach(function(tb){ if(!tb.tBodies[0]) return;
    Array.prototype.forEach.call(tb.tBodies[0].rows,function(r){ r.hidden=!!q&&r.textContent.toLowerCase().indexOf(q)<0; }); }); }
  inp.addEventListener('input',run); $$('[role=tab]').forEach(function(t){t.addEventListener('click',run);});
});
addEventListener('keydown',function(e){ if(e.key==='/'&&!/input|textarea/i.test(document.activeElement.tagName)){var s=$('.search'); if(s){e.preventDefault();s.focus();}} });

/* ---- スライダー ---- */
$$('.slider').forEach(function(sl){
  var track=$('.slides',sl), slides=$$('.slide',sl), dots=$('.dots',sl), prev=$('.prev',sl), next=$('.next',sl), cur=0, timer=null;
  if(!slides.length) return;
  slides.forEach(function(s,i){ var b=document.createElement('button'); b.type='button'; b.setAttribute('aria-label',(i+1)+'枚目へ'); b.addEventListener('click',function(){go(i)}); if(dots) dots.appendChild(b); });
  function go(i){ cur=(i+slides.length)%slides.length; track.scrollTo({left:slides[cur].offsetLeft-track.offsetLeft,behavior:RM?'auto':'smooth'}); }
  function mark(){ var x=track.scrollLeft, best=0; slides.forEach(function(s,i){ if(Math.abs(s.offsetLeft-track.offsetLeft-x)<Math.abs(slides[best].offsetLeft-track.offsetLeft-x)) best=i; }); cur=best;
    if(dots) $$('button',dots).forEach(function(b,i){b.setAttribute('aria-current',i===cur)}); }
  track.addEventListener('scroll',function(){requestAnimationFrame(mark)},{passive:true}); mark();
  if(prev) prev.addEventListener('click',function(){go(cur-1)}); if(next) next.addEventListener('click',function(){go(cur+1)});
  function play(){ if(RM||slides.length<2) return; stop(); timer=setInterval(function(){go(cur+1)},5200); }
  function stop(){ if(timer) clearInterval(timer); timer=null; }
  sl.addEventListener('pointerenter',stop); sl.addEventListener('pointerleave',play); sl.addEventListener('focusin',stop); play();
});

/* ---- グラフのホバー ---- */
$$('.chart[data-series]').forEach(function(box){
  var d=JSON.parse(box.dataset.series), svg=box.querySelector('svg'), tip=box.querySelector('.tip'), cross=svg.querySelector('.cross');
  var W=+svg.getAttribute('data-w'), L=+svg.getAttribute('data-l'), R=+svg.getAttribute('data-r');
  function show(cx){ var r=svg.getBoundingClientRect(), x=(cx-r.left)*W/r.width, n=d.x.length; if(!n) return;
    var i=Math.round((x-L)/((W-L-R)/Math.max(n-1,1))); i=Math.max(0,Math.min(n-1,i)); var px=L+i*(W-L-R)/Math.max(n-1,1);
    cross.setAttribute('x1',px);cross.setAttribute('x2',px);cross.style.display='';
    var h='<b>'+d.x[i]+'</b>'; d.s.forEach(function(s){ if(s.v[i]!=null) h+='<br><span style="color:'+s.c+'">●</span> '+s.n+'：'+s.v[i].toLocaleString('ja-JP')+(d.u||''); });
    tip.innerHTML=h; tip.style.display='block'; var left=(px/W)*r.width+14; if(left>r.width-170) left-=190; tip.style.left=left+'px'; tip.style.top='8px'; }
  svg.addEventListener('pointermove',function(e){show(e.clientX)}); svg.addEventListener('pointerleave',function(){tip.style.display='none';cross.style.display='none';});
});

/* ---- 市場の開閉（日本時間） ---- */
var M=window.__MKT||{closed:[]};
function jst(){ var p={}; new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23',weekday:'short'})
  .formatToParts(new Date()).forEach(function(x){p[x.type]=x.value}); return p; }
function hms(s){s=Math.max(0,Math.floor(s));var h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return h+':'+String(m).padStart(2,'0')+':'+String(x).padStart(2,'0');}
function mkt(){ var p=jst(), d=p.year+'-'+p.month+'-'+p.day, sec=(+p.hour)*3600+(+p.minute)*60+(+p.second);
  var hol=/Sat|Sun/.test(p.weekday)||M.closed.indexOf(d)>=0, st, cls='', nxt=null, nl='';
  if(hol){st='休場日';} else if(sec<9*3600){st='取引開始前';nxt=9*3600-sec;nl='寄り付きまで';}
  else if(sec<11.5*3600){st='取引時間中（前場）';cls='open';nxt=11.5*3600-sec;nl='前引けまで';}
  else if(sec<12.5*3600){st='昼休み';cls='lunch';nxt=12.5*3600-sec;nl='後場まで';}
  else if(sec<15.5*3600){st='取引時間中（後場）';cls='open';nxt=15.5*3600-sec;nl='大引けまで';}
  else st='取引終了';
  return {st:st,cls:cls,cd:nxt!=null?nl+' '+hms(nxt):'',watch:!hol&&sec>=8*3600+55*60&&sec<15*3600+35*60};
}
function paintMkt(){ var m=mkt();
  $$('[data-mkt]').forEach(function(el){ el.className='mkt '+m.cls; el.innerHTML='<span class="dot"></span><span>'+m.st.replace(/（.*）/,'')+'</span>'+(m.cd?'<span class="mkt-t2">· '+m.cd+'</span>':''); });
  $$('[data-mkt-big]').forEach(function(el){el.textContent=m.st;}); $$('[data-mkt-cd]').forEach(function(el){el.textContent=m.cd||'—';});
  $$('[data-watch]').forEach(function(el){el.textContent=m.watch?'監視中（5分ごと）':'監視時間外'; el.className='chip '+(m.watch?'good':'');});
}
paintMkt(); setInterval(paintMkt,1000);

/* ---- 場中の株価（参考値。site/data/quotes.json を読む） ---- */
var ROOT=window.__ROOT||'', QPREV={}, REL_ORDER={'コア保有':0,'サテライト保有':1,'注文中':2,'コア候補':3,'監視':4,'ベンチマーク':5};
function yenf(v){return v==null?'—':Math.round(v).toLocaleString('ja-JP')+'円';}
function pxf(v){return v==null?'—':(v>=1000?Math.round(v).toLocaleString('ja-JP'):(+v).toLocaleString('ja-JP',{maximumFractionDigits:1}));}
function chgf(c){return c==null?'—':(c>0?'+':c<0?'−':'')+Math.abs(c).toFixed(2)+'%';}
function cls(c){return c>0?'pos':c<0?'neg':'';}
function sparkSvg(el,vals,prev){ if(!el||!vals||vals.length<2){ if(el) el.innerHTML=''; return; }
  var ref=prev||vals[0], w=84,h=26,lo=Math.min.apply(null,vals.concat(ref)),hi=Math.max.apply(null,vals.concat(ref)),sp=(hi-lo)||1;
  function Y(v){return (h-3-(v-lo)/sp*(h-6)).toFixed(1);}
  var pts=vals.map(function(v,i){return (i*w/(vals.length-1)).toFixed(1)+','+Y(v)}).join(' ');
  var c=vals[vals.length-1]>=ref?'var(--good)':'var(--bad)';
  var base=prev?'<line x1="0" x2="'+w+'" y1="'+Y(prev)+'" y2="'+Y(prev)+'" stroke="var(--line)" stroke-dasharray="2 2"/>':'';
  el.innerHTML=base+'<polyline points="'+pts+'" fill="none" stroke="'+c+'" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/>'; }
function flash(el,up){ el.classList.remove('flash-up','flash-down'); void el.offsetWidth; el.classList.add(up?'flash-up':'flash-down'); }
function applyQuotes(d){
  var Q=d.quotes||{};
  $$('[data-q]').forEach(function(el){ var q=Q[el.dataset.q]; if(!q) return; var f=el.dataset.qf||'both', c=q.change_pct;
    var txt=f==='price'?pxf(q.price)+'円':f==='chg'?chgf(c):pxf(q.price)+'円 <span class="'+cls(c)+'">'+chgf(c)+'</span>';
    el.innerHTML=txt; if(f==='chg') el.className=cls(c);
    var k=el.dataset.q+f; if(QPREV[k]!=null&&QPREV[k]!==q.price) flash(el,q.price>QPREV[k]); QPREV[k]=q.price; });
  $$('[data-qspark]').forEach(function(el){ var q=Q[el.dataset.qspark]; if(q) sparkSvg(el,q.spark,q.prev_close); });
  $$('[data-qi]').forEach(function(el){ var q=(d.indices||{})[el.dataset.qi]; if(q) el.innerHTML=pxf(q.price)+' <span class="'+cls(q.change_pct)+'">'+chgf(q.change_pct)+'</span>'; });
  var t=d.updated?d.updated.slice(11,16):'';
  $$('[data-qupdated]').forEach(function(el){ el.textContent=' 場中の株価：'+t+' 時点（Yahoo Finance・約20分遅れ・参考値）'; });
  $$('[data-qv=est]').forEach(function(el){ el.textContent=d.est_total==null?'—':yenf(d.est_total); });
  $$('[data-qv=est_sub]').forEach(function(el){ if(d.est_total==null) return; var pl=d.est_total-d.initial;
    el.innerHTML='元手比 <span class="'+cls(pl)+'">'+(pl>=0?'+':'−')+Math.abs(Math.round(pl)).toLocaleString('ja-JP')+'円</span>・'+t+' 時点'; });
  var box=document.getElementById('qboard'); if(!box) return;
  var rows=Object.keys(Q).map(function(k){return Object.assign({code:k},Q[k])}).sort(function(a,b){
    var ra=REL_ORDER[a.relation], rb=REL_ORDER[b.relation]; ra=ra==null?9:ra; rb=rb==null?9:rb; return (ra-rb)||((b.change_pct||0)-(a.change_pct||0)); });
  if(!rows.length){box.innerHTML='<p class="muted">対象銘柄がまだありません。</p>';return;}
  box.innerHTML='<table><thead><tr><th class="l">区分</th><th class="l">銘柄</th><th>現在値</th><th>前日比</th><th>当日</th><th>時刻</th></tr></thead><tbody>'+
    rows.map(function(r){ var rc=/コア/.test(r.relation)?'core':/サテライト/.test(r.relation)?'sat':'';
      return '<tr><td class="l"><span class="chip '+rc+'">'+r.relation+'</span></td><td class="l"><b>'+r.code+'</b> '+(r.name||'')+'</td><td>'+pxf(r.price)+'円</td>'+
      '<td class="'+cls(r.change_pct)+'">'+chgf(r.change_pct)+'</td><td><svg class="spark" viewBox="0 0 84 26" data-sp="'+r.code+'"></svg></td><td>'+(r.time||r.date||'')+'</td></tr>'; }).join('')+'</tbody></table>';
  $$('svg[data-sp]',box).forEach(function(el){ var q=Q[el.dataset.sp]; sparkSvg(el,q.spark,q.prev_close); });
}
function loadQuotes(){ if(!document.querySelector('[data-q],[data-qi],[data-qv],#qboard')) return;
  fetch(ROOT+'data/quotes.json?t='+Date.now(),{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).then(function(d){ if(d) applyQuotes(d); }).catch(function(){}); }
loadQuotes(); setInterval(function(){ if(mkt().watch&&!document.hidden) loadQuotes(); },60000);
document.addEventListener('visibilitychange',function(){ if(!document.hidden) loadQuotes(); });

/* ---- 相対時刻 ---- */
function rel(){ $$('time[data-rel]').forEach(function(t){ var s=(Date.now()-new Date(t.getAttribute('datetime')).getTime())/1000, out;
  if(isNaN(s)) return; if(s<60) out='たった今'; else if(s<3600) out=Math.floor(s/60)+'分前'; else if(s<86400) out=Math.floor(s/3600)+'時間前'; else out=Math.floor(s/86400)+'日前';
  t.textContent=out; t.title=t.getAttribute('datetime').replace('T',' ').slice(0,16); }); }
rel(); setInterval(rel,30000);

/* ---- マーキーの速さを幅に合わせる ---- */
$$('.mq-track').forEach(function(t){ t.style.setProperty('--mq-dur',Math.max(20,t.scrollWidth/2/60)+'s'); });

/* ---- 色の帯でページ遷移 ---- */
var band=$('.band');
document.addEventListener('click',function(e){
  var a=e.target.closest&&e.target.closest('a'); if(!a||RM||!band) return;
  var href=a.getAttribute('href'); if(!href||href[0]==='#'||a.target||a.hasAttribute('download')||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0) return;
  var u=new URL(a.href,location.href); if(u.origin!==location.origin&&location.protocol!=='file:') return; if(location.protocol==='file:'&&u.protocol!=='file:') return;
  if(u.pathname===location.pathname&&u.hash) return;
  e.preventDefault(); try{sessionStorage.setItem('pt','1')}catch(_){}
  band.classList.add('leave'); setTimeout(function(){location.href=a.href},360);
});
addEventListener('pageshow',function(e){ if(e.persisted&&band){band.classList.remove('leave');} });

/* ---- シミュレーター ---- */
var sim=$('#sim'); if(sim){
  var P=JSON.parse(sim.dataset.base), outs={};
  $$('input[type=range]',sim).forEach(function(r){ outs[r.name]=r; r.addEventListener('input',calc); });
  function calc(){ var y=+outs.y.value/100, g=+outs.g.value/100, pg=+outs.pg.value/100, yrs=+outs.n.value, cap=P.cap, tax=P.tax;
    $$('output',sim).forEach(function(o){ var r=document.getElementById(String(o.htmlFor)); if(!r) return; o.textContent=r.name==='n'?r.value+'年':(+r.value).toFixed(1)+'%'; });
    var u=cap, xs=[], vs=[], div=0; for(var t=1;t<=yrs;t++){ var price=Math.pow(1+pg,t), d=y*Math.pow(1+g,t-1); div=u*d*(1-tax); u+=div/price; xs.push(t+'年後'); vs.push(Math.round(u*price)); }
    $('#sim-v').textContent=Math.round(vs[vs.length-1]).toLocaleString('ja-JP')+'円'; $('#sim-d').textContent=Math.round(div).toLocaleString('ja-JP')+'円';
    $('#sim-yoc').textContent=(y*Math.pow(1+g,yrs)*100).toFixed(2)+'%';
    var svg=$('#sim-chart'), W=760,H=240,L=70,R=20,T=14,B=28, lo=Math.min(cap,Math.min.apply(null,vs)), hi=Math.max.apply(null,vs);
    var step=Math.pow(10,Math.floor(Math.log10((hi-lo)/4||1))); [1,2,2.5,5,10].some(function(m){ if(m*step>=(hi-lo)/4){step=m*step;return true;} });
    lo=Math.floor(lo/step)*step; hi=Math.ceil(hi/step)*step; if(hi===lo) hi=lo+step;
    function X(i){return L+i*(W-L-R)/Math.max(vs.length-1,1)} function Y(v){return T+(hi-v)/(hi-lo)*(H-T-B)}
    var s='', k; for(k=lo;k<=hi+1e-6;k+=step){ s+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+Y(k)+'" y2="'+Y(k)+'" stroke="var(--line)"/><text x="'+(L-6)+'" y="'+(Y(k)+4)+'" font-size="11" text-anchor="end" fill="var(--ink2)">'+Math.round(k).toLocaleString('ja-JP')+'</text>'; }
    var d2='M'+vs.map(function(v,i){return X(i).toFixed(1)+','+Y(v).toFixed(1)}).join(' L');
    s+='<path d="'+d2+' L'+X(vs.length-1)+','+(H-B)+' L'+L+','+(H-B)+'Z" fill="url(#simg)" opacity=".35"/>';
    s+='<defs><linearGradient id="simg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="var(--s1)"/><stop offset="1" stop-color="var(--s1)" stop-opacity="0"/></linearGradient></defs>';
    s+='<path d="'+d2+'" fill="none" stroke="var(--s1)" stroke-width="2.5" stroke-linejoin="round"/>';
    [0,Math.floor((vs.length-1)/2),vs.length-1].forEach(function(i){ s+='<text x="'+X(i)+'" y="'+(H-8)+'" font-size="11" text-anchor="middle" fill="var(--ink2)">'+xs[i]+'</text>'; });
    s+='<circle cx="'+X(vs.length-1)+'" cy="'+Y(vs[vs.length-1])+'" r="5" fill="var(--s1)" stroke="var(--surface)" stroke-width="2"/>';
    svg.innerHTML=s; }
  calc();
}
})();

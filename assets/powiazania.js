/* Strona „Powiązania”: dwa pola („co łączy A z B”), nowe powiązania z 7 dni i mapa.
   Dane: powiazania.json z build.py (n – pozycje ze stałym miejscem x, y na pełnej mapie; z – wiadomości i analizy). */
(function(){
'use strict';
var $=function(i){return document.getElementById(i);};
function start(D){
var N=D.n,Z=D.z;
var TYP={o:'Osoba',k:'Kraj lub region',t:'Temat',p:'Pojęcie'},ORG={NATO:1,UE:1,ONZ:1,MFW:1};
var KSZ={o:'<circle cx="7" cy="7" r="6"/>',k:'<rect x="1.5" y="1.5" width="11" height="11" rx="1.5"/>',t:'<path d="M7 0L14 7L7 14L0 7Z"/>',p:'<path d="M7 1L13.6 13H.4Z"/>'};
function zn(t){return '<svg class="zn zn-'+t+'" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">'+KSZ[t]+'</svg>';}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function norm(s){return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ł/g,'l');}
function dk(d){var p=d.split('-');return (+p[2])+'.'+p[1];}
function odm(n,a,b,c){var d=n%10,s=n%100;return n+'\u00a0'+(n===1?a:(d>=2&&d<=4&&(s<12||s>14))?b:c);}
function wiad(n){return odm(n,'wiadomość','wiadomości','wiadomości');}
function typ(i){return ORG[N[i].l]?'Organizacja':TYP[N[i].t];}
function od(dni){var g=new Date(D.dzis+'T12:00:00Z');g.setUTCDate(g.getUTCDate()-dni+1);return g.toISOString().slice(0,10);}
function okres(o){return o?Z.filter(function(z){return z.d>=od(o);}):Z;}
function ma(z,i){return z.n.indexOf(i)>=0;}
function licz(l,bez){var c={};l.forEach(function(z){z.n.forEach(function(i){if(!bez||bez.indexOf(i)<0)c[i]=(c[i]||0)+1;});});return c;}
function wg(c){return Object.keys(c).map(Number).sort(function(a,b){return c[b]-c[a]||N[a].l.localeCompare(N[b].l,'pl');});}
var ILE=licz(Z);

/* ---- wspólny wybór: dwa pola, mapa i lista zmieniają to samo ---- */
var W=[null,null];
function ustaw(a,b,zrodlo){
  if(a===null&&b!==null){a=b;b=null;} if(a===b)b=null;
  W=[a,b];pola();odpowiedz();pod();mala();if(P.on)rysPelna();
  try{history.replaceState(null,'',a===null?location.pathname+location.search:'#a='+encodeURIComponent(N[a].l)+(b!==null?'&b='+encodeURIComponent(N[b].l):''));}catch(e){}
  if(zrodlo==='pole'||zrodlo==='lista')doOdp();
}
function doOdp(){if(W[0]===null)return;var h=$('odp').querySelector('h2');
  if(h){h.focus({preventScroll:true});var y=(innerHeight>560?$('pola'):$('odp')).getBoundingClientRect().top+scrollY-12;scrollTo({top:y,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});}}
function dotkniety(i){ // pierwsze dotknięcie: A, drugie: B, ponowne odznacza
  if(i===null)return;
  if(i===W[0])ustaw(W[1],null,'mapa');else if(i===W[1])ustaw(W[0],null,'mapa');
  else if(W[0]===null)ustaw(i,null,'mapa');else ustaw(W[0],i,'mapa');
}

/* ---- pola z podpowiedziami ---- */
function pola(){[0,1].forEach(function(k){var t=$('in'+k);t.value=W[k]===null?'':N[W[k]].l;$('x'+k).hidden=W[k]===null;});}
[0,1].forEach(function(k){
  var t=$('in'+k),l=$('li'+k),akt=-1,poz=[];
  function pokaz(){
    var s=norm(t.value.trim()),c=ILE;
    if(W[k]!==null&&t.value===N[W[k]].l)s='';
    if(!s&&W[1-k]!==null)c=licz(Z.filter(function(z){return ma(z,W[1-k]);}),[W[1-k]]);
    poz=wg(ILE).filter(function(i){return i!==W[1-k];});
    if(s){poz=poz.map(function(i){var n=norm(N[i].l),q=norm((N[i].q||'')+' '+(N[i].al||[]).join(' '));
        var p=n.indexOf(s)===0?0:(' '+n).indexOf(' '+s)>=0?1:(' '+q).indexOf(' '+s)>=0?2:n.indexOf(s)>=0?3:9;return [p,i];})
      .filter(function(x){return x[0]<9;}).sort(function(a,b){return Math.min(a[0],2)-Math.min(b[0],2)||ILE[b[1]]-ILE[a[1]];}).map(function(x){return x[1];});}
    else if(c!==ILE)poz=wg(c);
    poz=poz.slice(0,5);akt=s&&poz.length?0:-1;
    l.innerHTML=poz.length?poz.map(function(i,j){return '<li role="option" id="op'+k+'-'+j+'" data-i="'+i+'" aria-selected="'+(j===akt)+'">'+zn(N[i].t)+'<span>'+esc(N[i].l)+'</span><small>'+(c===ILE||s?typ(i):c[i]+' razem')+'</small></li>';}).join(''):'<li class="pusto">Nie ma takiej osoby, kraju ani sprawy.</li>';
    l.hidden=false;t.setAttribute('aria-expanded','true');zazn();
  }
  function zazn(){[].forEach.call(l.children,function(x,j){if(x.dataset.i)x.setAttribute('aria-selected',j===akt);});
    if(akt>=0)t.setAttribute('aria-activedescendant','op'+k+'-'+akt);else t.removeAttribute('aria-activedescendant');}
  function zamknij(){l.hidden=true;t.setAttribute('aria-expanded','false');t.removeAttribute('aria-activedescendant');}
  function wez(i){zamknij();var w=W.slice();w[k]=i;t.blur();ustaw(w[0],w[1],'pole');}
  t.addEventListener('focus',function(){t.select();pokaz();});
  t.addEventListener('input',pokaz);
  t.addEventListener('blur',function(){setTimeout(function(){zamknij();pola();},120);});
  t.addEventListener('keydown',function(e){
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(l.hidden)pokaz();if(poz.length)akt=(akt+(e.key==='ArrowDown'?1:akt<0?0:-1)+poz.length)%poz.length;zazn();}
    else if(e.key==='Enter'){e.preventDefault();if(!l.hidden&&akt>=0)wez(poz[akt]);}
    else if(e.key==='Escape')zamknij();});
  l.addEventListener('pointerdown',function(e){e.preventDefault();});
  l.addEventListener('click',function(e){var x=e.target.closest('[data-i]');if(x)wez(+x.dataset.i);});
  $('x'+k).addEventListener('click',function(){var w=W.slice();w[k]=null;ustaw(w[0],w[1],'czysc');$('in'+(W[0]===null?0:1)).focus({preventScroll:true});});
});

/* ---- odpowiedź ---- */
function wiersz(z){
  var t=z.k,x=z.x,an=z.a;
  if(!t){var c=x.split(/(?<=[a-ząćęłńóśźż0-9)”]{2}\.) (?=[A-ZŁŚŻŹĆ])/)[0];t=c.length>110?c.slice(0,c.lastIndexOf(' ',105))+'…':c.replace(/\.$/,'');}
  return '<li><details><summary><span><span class="t">'+esc(t)+'</span><span class="m">'+dk(z.d)+(an?', analiza':'')+'</span></span><i class="st"></i></summary><div class="r"><p>'+esc(x)+'</p><a href="'+z.u+'">Czytaj w wydaniu '+(z.w?'nr '+z.w:'z '+dk(z.u.slice(8,18)))+'</a></div></details></li>';
}
function lista(l){
  return '<ul class="px-w">'+l.slice(0,5).map(wiersz).join('')+'</ul>'+(l.length>5?'<button type="button" class="px-lk" data-wiecej>Pokaż wszystkie ('+l.length+')</button>':'');
}
var OST=[];
function odpowiedz(){
  var o=$('odp'),a=W[0],b=W[1];
  if(a===null){o.innerHTML='';return;}
  var A=N[a],moje=Z.filter(function(z){return ma(z,a);}),h;
  if(b===null){
    var c=licz(moje,[a]),s=wg(c),chip=function(i){return '<button type="button" data-b="'+i+'">'+zn(N[i].t)+esc(N[i].l)+' <span>'+c[i]+'</span></button>';};
    OST=moje;
    h='<h2 tabindex="-1">'+esc(A.l)+'</h2><p class="m">'+typ(a)+', '+wiad(moje.length)+' od '+dk(moje[moje.length-1].d)+'</p><p class="px-opis">'+esc(A.s)+'</p>'
      +(A.u?'<a class="px-lk" href="'+A.u+'">'+(A.t==='o'?'Karta osoby':A.t==='p'?'Definicja':'Strona wątku')+'</a>':'')
      +'<h3>Najczęściej razem z</h3><div class="px-raz">'+s.slice(0,8).map(chip).join('')+'</div>'
      +(s.length>8?'<details class="px-wj"><summary>Pozostałe ('+(s.length-8)+') <i class="st"></i></summary><div class="px-raz">'+s.slice(8).map(chip).join('')+'</div></details>':'')
      +'<h3>Najnowsze wiadomości</h3>'+lista(moje);
  } else {
    var B=N[b],w=moje.filter(function(z){return ma(z,b);});OST=w;
    h='<h2 tabindex="-1">'+esc(A.l)+' i '+esc(B.l)+'</h2>';
    if(w.length){
      var cw=licz(w,[a,b]),sp=wg(cw).filter(function(i){return (N[i].t==='t'||N[i].t==='p')&&cw[i]>=Math.min(2,w.length);}).slice(0,5);
      h+='<p class="m">'+odm(w.length,'wspólna wiadomość','wspólne wiadomości','wspólnych wiadomości')+(w.length>1?', ostatnia ':' z ')+dk(w[0].d)+'</p>'
        +(sp.length?'<p class="px-opis"><b>Najczęstsze wątki:</b> '+sp.map(function(i){return esc(N[i].l);}).join(', ')+'</p>':'')+'<div style="height:6px"></div>'+lista(w);
    } else {
      var ca=licz(moje,[a]),cb=licz(Z.filter(function(z){return ma(z,b);}),[b]),m={};
      Object.keys(ca).forEach(function(i){if(cb[i])m[i]=Math.min(ca[i],cb[i]);});var pm=wg(m).slice(0,4);
      h+='<p class="px-opis">Żadna wiadomość nie dotyczyła jeszcze obu naraz.'+(pm.length?' Każda z tych pozycji pojawia się za to razem z:':'')+'</p>'+(pm.length?'<div class="px-raz">'+pm.map(function(i){return '<button type="button" data-b="'+i+'">'+zn(N[i].t)+esc(N[i].l)+'</button>';}).join('')+'</div>':'');
    }
  }
  o.innerHTML=h;
}
$('odp').addEventListener('click',function(e){var x=e.target.closest('[data-b]');if(x){ustaw(W[0],+x.dataset.b,'lista');return;}
  x=e.target.closest('[data-wiecej]');if(x){var u=x.previousElementSibling,n=u.children.length;u.innerHTML=OST.map(wiersz).join('');x.remove();u.children[n].querySelector('summary').focus({preventScroll:true});}});

/* ---- nowe powiązania z 7 dni ---- */
(function(){
  var g=od(7),c={},st={};
  Z.forEach(function(z,nr){var n=z.n;for(var i=0;i<n.length;i++)for(var j=i+1;j<n.length;j++){var k=n[i]+'-'+n[j];if(z.d>=g)(c[k]=c[k]||[]).push(nr);else st[k]=1;}});
  var gr={};
  Object.keys(c).forEach(function(k){if(st[k]||c[k].length<2)return;var p=k.split('-').map(Number),q=c[k].join(',');(gr[q]=gr[q]||{z:c[k],p:[]}).p.push(p);});
  // jedna sprawa = jeden wiersz: para najbardziej konkretnych pozycji z tych samych wiadomości
  var l=Object.keys(gr).map(function(q){var x=gr[q];x.p.sort(function(a,b){return ILE[a[0]]+ILE[a[1]]-ILE[b[0]]-ILE[b[1]];});
    var r=x.p.slice().sort(function(a,b){return Math.max(ILE[b[0]],ILE[b[1]])-Math.max(ILE[a[0]],ILE[a[1]]);})[0];return {z:x.z,p:r};});
  l.sort(function(a,b){return a.z[0]-b.z[0];});
  var uz={},w1=[],w2=[];l.forEach(function(x){var pow=uz[x.p[0]]||uz[x.p[1]]||0;uz[x.p[0]]=uz[x.p[1]]=1;(w1.length<4&&!pow?w1:w2).push(x);});
  function wi(x){var z=Z[x.z[0]],t=z.k||z.x.split('. ')[0];return '<li><button type="button" data-p="'+x.p.join('-')+'"><span><b>'+esc(N[x.p[0]].l)+' <span class="pl">+</span> '+esc(N[x.p[1]].l)+'</b><span class="m">'+esc(t)+', '+dk(z.d)+'</span></span><i class="st"></i></button></li>';}
  if(!l.length){$('nowe').hidden=true;return;}
  $('nowe-l').innerHTML='<ul class="px-now">'+w1.map(wi).join('')+'</ul>'+(w2.length?'<details class="px-wj"><summary>Pozostałe ('+w2.length+') <i class="st"></i></summary><ul class="px-now" style="margin-top:0!important">'+w2.map(wi).join('')+'</ul></details>':'');
  $('nowe-l').addEventListener('click',function(e){var x=e.target.closest('[data-p]');if(!x)return;var p=x.dataset.p.split('-');ustaw(+p[0],+p[1],'lista');});
})();

/* ---- mapa ---- */
var KOL={};
function kolory(){var s=getComputedStyle(document.documentElement),v=function(n){return s.getPropertyValue(n).trim();};
  KOL={o:v('--k5'),k:v('--morze'),t:v('--k4'),p:v('--k3'),bg:v('--papier'),tx:v('--tekst'),li:v('--szary'),hl:v('--sygnal')};}
var MAX={0:30,30:30,7:30};
function nazwa(i){var w=N[i];if(w.t!=='o')return w.l;var p=w.l.split(' ');if(p.length<2||/^(Kim|Xi|Leon|Lee|Szejk|Guo|Chiang)$/.test(p[0]))return w.l;return p.slice(1).join(' ');}
function linie(zd,zb,ileNa){ // najmocniejsze linie każdego punktu; reszta po dotknięciu
  var c=licz(zd),p={},s={};
  zd.forEach(function(z){var n=z.n.filter(function(i){return zb[i];});for(var a=0;a<n.length;a++)for(var b=a+1;b<n.length;b++){var k=n[a]+'-'+n[b];p[k]=(p[k]||0)+1;}});
  var all=Object.keys(p).map(function(k){var q=k.split('-').map(Number);return {a:q[0],b:q[1],w:p[k],s:p[k]*Math.log2(1+p[k]*zd.length/(c[q[0]]*c[q[1]]))};});
  all.sort(function(x,y){return y.s-x.s||x.a-y.a||x.b-y.b;});
  all.forEach(function(e){s[e.a]=s[e.a]||0;s[e.b]=s[e.b]||0;if(e.w>1&&(s[e.a]<ileNa||s[e.b]<ileNa)){e.g=1;s[e.a]++;s[e.b]++;}});
  return {c:c,l:all};
}
function figura(X,t,x,y,r){X.beginPath();
  if(t==='o')X.arc(x,y,r,0,6.2832);
  else if(t==='k')X.rect(x-r*.88,y-r*.88,r*1.76,r*1.76);
  else if(t==='t'){var d=r*1.22;X.moveTo(x,y-d);X.lineTo(x+d,y);X.lineTo(x,y+d);X.lineTo(x-d,y);X.closePath();}
  else {X.moveTo(x,y-r*1.15);X.lineTo(x+r*1.15,y+r*.9);X.lineTo(x-r*1.15,y+r*.9);X.closePath();}}
function plotno(C){var r=C.getBoundingClientRect(),d=window.devicePixelRatio||1;C.width=Math.round(r.width*d);C.height=Math.round(r.height*d);var X=C.getContext('2d');X.setTransform(d,0,0,d,0,0);return {X:X,w:r.width,h:r.height};}
function rysuj(X,pk,li,w,h,wszystkiePodpisy){
  // pk: [{i,x,y,r}], li: linie; wybrane i ich sąsiedzi wyróżnieni
  var ix={};pk.forEach(function(p){ix[p.i]=p;});var a=W[0],b=W[1],hi=a!==null&&ix[a],sas={};
  if(hi)li.forEach(function(e){if(b!==null&&ix[b]){return;}if(e.a===a)sas[e.b]=1;if(e.b===a)sas[e.a]=1;});
  if(hi&&b!==null&&ix[b]){var na={},nb={};li.forEach(function(e){[[e.a,e.b],[e.b,e.a]].forEach(function(q){if(q[0]===a)na[q[1]]=1;if(q[0]===b)nb[q[1]]=1;});});Object.keys(na).forEach(function(i){if(nb[i])sas[i]=1;});}
  X.clearRect(0,0,w,h);X.lineCap='round';
  function on(e){return hi&&(e.a===a||e.b===a||(b!==null&&(e.a===b||e.b===b)))&&(e.a===a||e.a===b||sas[e.a])&&(e.b===a||e.b===b||sas[e.b]);}
  var mxw=1;li.forEach(function(e){if(e.w>mxw)mxw=e.w;});
  li.forEach(function(e){var o=on(e);if(!e.g&&!o)return;if(hi&&!o)X.globalAlpha=.10;else X.globalAlpha=o?.8:.42;
    var p=ix[e.a],q=ix[e.b];X.strokeStyle=o?KOL.morze||KOL.k:KOL.li;X.lineWidth=1+4*Math.sqrt(e.w/mxw)*(e.w/mxw);X.beginPath();X.moveTo(p.x,p.y);X.lineTo(q.x,q.y);X.stroke();});
  pk.forEach(function(p){var s=p.i===a||p.i===b;X.globalAlpha=!hi||s||sas[p.i]?1:.22;figura(X,N[p.i].t,p.x,p.y,p.r);X.fillStyle=KOL[N[p.i].t];X.strokeStyle=KOL.bg;X.lineWidth=2;X.stroke();X.fill();
    if(s){figura(X,N[p.i].t,p.x,p.y,p.r+4);X.strokeStyle=KOL.tx;X.lineWidth=2.5;X.stroke();}});
  // podpisy: nie zakrywają punktów ani siebie
  var zaj=[];X.textAlign='center';X.textBaseline='top';X.lineJoin='round';
  function kol(b,duzy){for(var j=0;j<zaj.length;j++){var o=zaj[j];if(b[0]<o[2]&&b[2]>o[0]&&b[1]<o[3]&&b[3]>o[1])return true;}
    if(duzy)return false;for(j=0;j<pk.length;j++){var p=pk[j],r=p.r;if(p!==b.p&&b[0]<p.x+r&&b[2]>p.x-r&&b[1]<p.y+r&&b[3]>p.y-r)return true;}return false;}
  pk.slice().sort(function(p,q){function v(x){return x.i===a||x.i===b?2e6:sas[x.i]?1e6+x.r:x.r;}return v(q)-v(p)||p.i-q.i;}).forEach(function(p,nr){
    if(p.x<0||p.x>w||p.y<0||p.y>h)return;var s=p.i===a||p.i===b,t=nazwa(p.i);if(hi&&!s&&!sas[p.i]&&!wszystkiePodpisy)return;
    X.font=(s?'700 ':'600 ')+'13px "Inter Tight",system-ui,sans-serif';if(t.length>24)t=t.slice(0,23)+'…';var tw=X.measureText(t).width;
    var cx=Math.max(tw/2+2,Math.min(w-tw/2-2,p.x)),d=p.r*(N[p.i].t==='t'?1.22:1)+3+(s?4:0),B=null,k;
    var pr=[[cx,p.y+d],[cx,p.y-d-15],[p.x+d+tw/2+1,p.y-8],[p.x-d-tw/2-1,p.y-8]];
    for(k=0;k<4&&!B;k++){var q=[pr[k][0]-tw/2-1,pr[k][1]-1,pr[k][0]+tw/2+1,pr[k][1]+15];q.p=p;if(q[0]<0||q[2]>w||q[1]<0||q[3]>h)continue;if(!kol(q,!hi&&pk.length>40&&nr<14)){B=pr[k];zaj.push(q);}}
    if(!B){if(!s)return;B=pr[0];}
    X.globalAlpha=hi&&!s&&!sas[p.i]?.35:1;X.strokeStyle=KOL.bg;X.lineWidth=3.5;X.strokeText(t,B[0],B[1]);X.fillStyle=KOL.tx;X.fillText(t,B[0],B[1]);});
  X.globalAlpha=1;
}
function traf(pk,x,y,zap){var b=null,m=1e9;pk.forEach(function(p){var d=Math.hypot(p.x-x,p.y-y)-p.r;if(d<zap&&d<m){m=d;b=p.i;}});return b;}

/* mała mapa: najczęstsze pozycje, układ zawsze taki sam */
var M={o:7,pk:[],li:[],w:0};
function ulozMala(){
  var C=$('cv'),r=C.getBoundingClientRect(),w=r.width,h=r.height;if(!w)return;
  var zd=okres(M.o),c=licz(zd),zb={},s=wg(c).slice(0,MAX[M.o]);s.forEach(function(i){zb[i]=1;});
  var L=linie(zd,zb,2);M.li=L.l;M.w=w;
  var mx=c[s[0]],X=C.getContext('2d');X.font='600 13px "Inter Tight",system-ui,sans-serif';
  var pk=s.map(function(i,k){var a=k*2.39996,q=Math.sqrt((k+.3)/s.length);return {i:i,r:5+11*Math.sqrt(c[i]/mx),x:w/2+Math.cos(a)*q*w*.36,y:h/2+Math.sin(a)*q*h*.4,b:X.measureText(nazwa(i)).width/2+5};}),ix={};
  pk.forEach(function(p){ix[p.i]=p;});var T=500;
  for(var t=0;t<T;t++){var al=1-t/T;
    M.li.forEach(function(e){if(!e.g)return;var p=ix[e.a],q=ix[e.b],dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy)||1,f=(d-60)/d*.035*al;p.x+=dx*f;p.y+=dy*f;q.x-=dx*f;q.y-=dy*f;});
    for(var i=0;i<pk.length;i++)for(var j=i+1;j<pk.length;j++){var p=pk[i],q=pk[j],dx=q.x-p.x,dy=q.y-p.y,d2=dx*dx+dy*dy+1,d=Math.sqrt(d2),f=Math.min(3,90/d2*8)*al/6/d*6;p.x-=dx*f/2;p.y-=dy*f;q.x+=dx*f/2;q.y+=dy*f;
      // pole punktu z podpisem jako prostokąt
      var ox=Math.max(p.b,p.r+4)+Math.max(q.b,q.r+4)-Math.abs(dx),yy=dy+(q.r?0:0),wy=(p.r+q.r)+22,oy=wy-Math.abs(yy);
      if(ox>0&&oy>0){if(ox/1.4<oy){var sx=(dx<0?-1:1)*ox*.27;p.x-=sx;q.x+=sx;}else{var sy=(dy<0?-1:1)*oy*.27;p.y-=sy;q.y+=sy;}}}
    pk.forEach(function(p){p.x+=(w/2-p.x)*.010*al;p.y+=(h/2-p.y)*.006*al;var bx=Math.max(p.b,p.r+5);p.x=Math.max(bx,Math.min(w-bx,p.x));p.y=Math.max(p.r+6,Math.min(h-p.r-20,p.y));});
  }
  // rozciągnięcie na całe pole (powiększanie odstępów nie tworzy nowych nałożeń)
  var g=[1e9,-1e9,1e9,-1e9];pk.forEach(function(p){var bx=Math.max(p.b,p.r+5);g[0]=Math.min(g[0],p.x-bx);g[1]=Math.max(g[1],p.x+bx);g[2]=Math.min(g[2],p.y-p.r-6);g[3]=Math.max(g[3],p.y+p.r+20);});
  var ky=Math.max(1,h/(g[3]-g[2])),kx=Math.max(1,Math.min(1.9,w/(g[1]-g[0]))),mx0=(g[0]+g[1])/2,my0=(g[2]+g[3])/2;
  pk.forEach(function(p){var bx=Math.max(p.b,p.r+5);p.x=Math.max(bx,Math.min(w-bx,w/2+(p.x-mx0)*kx));p.y=Math.max(p.r+6,Math.min(h-p.r-20,h/2+(p.y-my0)*ky));});
  M.pk=pk;$('cv-o').textContent='Najczęstsze pozycje: '+s.slice(0,12).map(function(i){return N[i].l;}).join(', ')+'.';mala();
}
function mala(){if(!M.pk.length)return;var c=plotno($('cv'));rysuj(c.X,M.pk,M.li,c.w,c.h,false);}
$('cv').addEventListener('click',function(e){var r=this.getBoundingClientRect();dotkniety(traf(M.pk,e.clientX-r.left,e.clientY-r.top,18));});
[].forEach.call(document.querySelectorAll('[data-o]'),function(b){b.addEventListener('click',function(){M.o=+b.dataset.o;guziki();ulozMala();if(P.on){ulozPelna();dopasuj();}});});
function guziki(){[].forEach.call(document.querySelectorAll('[data-o]'),function(b){b.setAttribute('aria-pressed',+b.dataset.o===M.o);});
  [].forEach.call(document.querySelectorAll('[data-t]'),function(b){b.setAttribute('aria-pressed',!!P.t[b.dataset.t]);});
  $('ile').textContent='Pokaż wszystkie ('+Object.keys(licz(okres(M.o))).length+')';}

/* pasek pod mapą */
function pod(){var a=W[0],b=W[1],h;
  if(a===null)h='<span>Dotknij punktu, a potem drugiego.</span>';
  else if(b===null)h='<span><b>'+esc(N[a].l)+'</b><br>Dotknij drugiego punktu.</span><button type="button" class="px-lk" data-pokaz>Pokaż</button>';
  else{var n=Z.filter(function(z){return ma(z,a)&&ma(z,b);}).length;h='<span><b>'+esc(N[a].l)+' + '+esc(N[b].l)+'</b><br>'+(n?odm(n,'wspólna wiadomość','wspólne wiadomości','wspólnych wiadomości'):'Brak wspólnych wiadomości')+'</span><button type="button" class="px-lk" data-pokaz>Pokaż</button>';}
  $('pod').innerHTML=h;$('pod2').innerHTML=h;}
document.addEventListener('click',function(e){if(e.target.closest('[data-pokaz]')){if(P.on)$('pelna').close();doOdp();}});

/* pełna mapa: stałe miejsca wszystkich pozycji, przesuwanie i przybliżanie */
var P={on:false,t:{o:1,k:1,t:1,p:1},k:1,x:0,y:0,pk:[],li:[],w:0,h:0};
function ulozPelna(){var zd=okres(M.o),c=licz(zd),zb={};Object.keys(c).forEach(function(i){if(P.t[N[i].t])zb[i]=1;});
  P.li=linie(zd,zb,2).l;P.b=Object.keys(zb).map(function(i){return {i:+i,X:N[i].x,Y:N[i].y,r:Math.min(17,3.6+1.5*Math.sqrt(c[i]))};});}
function dopasuj(){var C=$('cv2').getBoundingClientRect(),b=P.b;P.w=C.width;P.h=C.height;if(!b.length||!P.w)return rysPelna();
  var x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;b.forEach(function(p){x0=Math.min(x0,p.X);x1=Math.max(x1,p.X);y0=Math.min(y0,p.Y);y1=Math.max(y1,p.Y);});P.gr=[x0,x1,y0,y1];
  P.k=Math.min(1.6,(P.w-50)/(x1-x0+1),(P.h-60)/(y1-y0+1));P.k0=P.k;P.x=P.w/2-(x0+x1)/2*P.k;P.y=P.h/2-(y0+y1)/2*P.k;rysPelna();}
function trzymaj(){var g=P.gr;if(!g)return;var m=70;P.x=Math.min(P.w-m-g[0]*P.k,Math.max(m-g[1]*P.k,P.x));P.y=Math.min(P.h-m-g[2]*P.k,Math.max(m-g[3]*P.k,P.y));}
function rysPelna(){var c=plotno($('cv2'));P.w=c.w;P.h=c.h;var s=Math.max(.55,Math.min(1.35,Math.sqrt(P.k)));
  P.pk=P.b.map(function(p){return {i:p.i,x:p.X*P.k+P.x,y:p.Y*P.k+P.y,r:p.r*s};});rysuj(c.X,P.pk,P.li,c.w,c.h,false);}
$('ile').addEventListener('click',function(){P.on=true;$('pelna').showModal();document.documentElement.style.overflow='hidden';ulozPelna();dopasuj();});
$('zamknij').addEventListener('click',function(){$('pelna').close();});
$('pelna').addEventListener('close',function(){P.on=false;document.documentElement.style.overflow='';});
[].forEach.call(document.querySelectorAll('[data-t]'),function(b){b.addEventListener('click',function(){P.t[b.dataset.t]=P.t[b.dataset.t]?0:1;if(!P.t.o&&!P.t.k&&!P.t.t&&!P.t.p)P.t[b.dataset.t]=1;guziki();ulozPelna();rysPelna();});});
(function(){var C=$('cv2'),ps={},ruch=0,st=null;
  function xy(e){var r=C.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top];}
  function zoom(k,x,y){k=Math.max(P.k0*.8,Math.min(5,k));P.x=x-(x-P.x)*k/P.k;P.y=y-(y-P.y)*k/P.k;P.k=k;}
  C.addEventListener('pointerdown',function(e){try{C.setPointerCapture(e.pointerId);}catch(x){}ps[e.pointerId]=xy(e);if(Object.keys(ps).length===1){ruch=0;st=xy(e);}else ruch=99;});
  C.addEventListener('pointermove',function(e){if(!ps[e.pointerId])return;var id=Object.keys(ps),p=xy(e),s=ps[e.pointerId];
    if(id.length===1){ruch=Math.max(ruch,Math.hypot(p[0]-st[0],p[1]-st[1]));if(ruch>6){P.x+=p[0]-s[0];P.y+=p[1]-s[1];}}
    else{var o=ps[id[0]==e.pointerId?id[1]:id[0]],d0=Math.hypot(s[0]-o[0],s[1]-o[1])||1,d1=Math.hypot(p[0]-o[0],p[1]-o[1])||1;P.x+=(p[0]-s[0])/2;P.y+=(p[1]-s[1])/2;zoom(P.k*d1/d0,(p[0]+o[0])/2,(p[1]+o[1])/2);}
    ps[e.pointerId]=p;trzymaj();kl();});
  function koniec(e){if(!ps[e.pointerId])return;delete ps[e.pointerId];if(e.type==='pointerup'&&ruch<=6){var p=xy(e);dotkniety(traf(P.pk,p[0],p[1],16));}}
  C.addEventListener('pointerup',koniec);C.addEventListener('pointercancel',koniec);
  C.addEventListener('wheel',function(e){e.preventDefault();var p=xy(e);zoom(P.k*Math.exp(-e.deltaY*.0015),p[0],p[1]);trzymaj();kl();},{passive:false});
  var r=0;function kl(){if(!r)r=requestAnimationFrame(function(){r=0;rysPelna();});}
})();

/* ---- start ---- */
kolory();guziki();pod();
(function(){var p=new URLSearchParams(location.hash.slice(1)),f=function(x){for(var i=0;i<N.length;i++)if(N[i].l===x||(N[i].al||[]).indexOf(x)>=0)return i;return null;},a=f(p.get('a')||p.get('n')),b=f(p.get('b'));if(a!==null)ustaw(a,b,'start');})();
function motyw(){kolory();mala();if(P.on)rysPelna();}
document.addEventListener('motyw',motyw);matchMedia('(prefers-color-scheme: dark)').addEventListener('change',motyw);
new ResizeObserver(function(){var w=$('cv').getBoundingClientRect().width;if(Math.abs(w-M.w)>1)ulozMala();else mala();}).observe($('cv'));
new ResizeObserver(function(){if(P.on&&P.w){var c=$('cv2').getBoundingClientRect();if(Math.abs(c.width-P.w)>1||Math.abs(c.height-P.h)>1){P.x+=(c.width-P.w)/2;P.y+=(c.height-P.h)/2;rysPelna();}}}).observe($('cv2'));
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){ulozMala();});
window.Powiazania={mapa:M,pelna:P,wybor:function(){return W;},dane:D};
$('tresc-p').hidden=false;$('blad').hidden=true;ulozMala();
}
function pobierz(){
  $('blad').hidden=true;
  fetch('powiazania.json').then(function(r){if(!r.ok)throw 0;return r.json();}).then(start).catch(function(e){if(!window.Powiazania)$('blad').hidden=false;if(e)console.error(e);});
}
$('ponow').addEventListener('click',pobierz);
pobierz();
})();

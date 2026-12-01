/* ---- v30: サーフェス／シングルスの最初のサーバー／コートの回転 ----
   落下点・打った位置は「A側（自チーム）が手前」の向きで記録する。入力中に回転しても記録の向きは変わらない。
   db.ev[].surf = サーフェス ／ 試合の vf=1 は「試合開始時にA側が奥」 */
var SURF=["オムニコート","ハードコート","クレーコート","インドアコート"],nvSurf="";
function surfSel(v,fn){return'<select onchange="'+fn+'(this.value)"><option value="">サーフェス（任意）</option>'+SURF.map(function(s){return'<option value="'+s+'"'+(v==s?" selected":"")+">"+s+"</option>"}).join("")+"</select>"}
var sfEv0=vEv;vEv=function(){var t=document.createElement("div");t.innerHTML=sfEv0.apply(this,arguments);
 var ep=t.querySelector("#ep");if(ep)ep.insertAdjacentHTML("afterend",'<div data-surf="new">'+surfSel(nvSurf,"sfNew")+"</div>");
 [].forEach.call(t.querySelectorAll('div.card[onclick^="oe("]'),function(c){var id=c.getAttribute("onclick").split("'")[1],e=db.ev.find(function(x){return x.id==id}),s=c.querySelector(".small");if(e&&e.surf&&s)s.insertAdjacentHTML("beforeend"," ／ 🎾 "+esc(e.surf))});
 return t.innerHTML};
function sfNew(v){nvSurf=v}
var sfNev0=nev;nev=function(){var s=nvSurf,n=db.ev.length;sfNev0.apply(this,arguments);if(db.ev.length>n){nvSurf="";if(s){db.ev[0].surf=s;sv();render()}}};
function sfSet(v){var e=EVX();if(!e||(window.CTX&&CTX.ro))return;if(v)e.surf=v;else delete e.surf;sv();render()}
var sfWx0=wxCard;wxCard=function(){var e=EVX(),h=sfWx0.apply(this,arguments);if(!e)return h;
 var ro=(typeof SHARE!="undefined"&&SHARE)||(window.CTX&&CTX.ro);
 if(ro)return h+(e.surf?'<div class="card small" data-surf="ev">🎾 サーフェス: '+esc(e.surf)+"</div>":"");
 return h+'<div class="card" data-surf="ev"><b>🎾 サーフェス</b>'+surfSel(e.surf,"sfSet")+"</div>"};

/* ---- シングルス: 最初のサーバーを選手名で選ぶ ---- */
function sgNames(){if(tzs!=null){var S=tzState(tzv),sl=S&&!S.F.wn&&S.T.sl[tzs];return sl&&sl.k=="s"?[fm.a0,fm.b0]:null}
 return nc!=null&&fm.mode=="シングルス"?[fm.a0,fm.b0]:null}
function sgLab(n,i){return(String(n||"").trim()||(i?"選手B":"選手A"))+" 選手"}
var sgCh0=chips;chips=function(k,l){var h=sgCh0.apply(this,arguments);if(k!="sf")return h;var n=sgNames();if(!n)return h;
 var t=document.createElement("div");t.innerHTML=h;[].forEach.call(t.querySelectorAll("button"),function(b,i){b.setAttribute("data-sgn",i);b.textContent=sgLab(n[i],i)});return t.innerHTML};
/* 名前を手入力している間もボタンの名前を更新 */
["input","change"].forEach(function(ev){document.addEventListener(ev,function(){setTimeout(function(){var b=document.querySelectorAll("button[data-sgn]");if(!b.length)return;var n=sgNames();if(n)[].forEach.call(b,function(x){var i=+x.getAttribute("data-sgn");x.textContent=sgLab(n[i],i)})},0)})});
/* 試合画面（1ポイント目の前）でも選び直せる */
function sgFirst(i){var m=cm();if(!m||m.log.length)return;m.sf=i;sv();render()}
var sgFs0=fsCard;fsCard=function(m,c){if(!m.sg||m.log.length)return sgFs0.apply(this,arguments);
 return'<div class="card" data-sgf="1"><b>🎾 最初のサーバー</b><div class="ch" style="margin-top:6px">'+[m.a[0],m.b[0]].map(function(n,i){return'<button class="'+((m.sf||0)==i?"on":"")+'" onclick="sgFirst('+i+')">'+esc(sgLab(n,i))+"</button>"}).join("")+"</div></div>"};

/* ---- コートの回転 ---- */
function ctRot(z){var m;if(m=/^r(\d)c(\d)$/.exec(z))return"r"+(3-m[1])+"c"+(2-m[2]);if(m=/^ob(\d)c(\d)$/.exec(z))return"ob"+(1-m[1])+"c"+(2-m[2]);if(m=/^os(\d)([LR])$/.exec(z))return"os"+(3-m[1])+(m[2]=="L"?"R":"L");return z}
/* 手前なら1、奥なら0 */
function ctHalf(z){return/^ob/.test(z)?+z.charAt(2):+(/\d/.exec(z)[0])>=2?1:0}
/* 打った側（pl<2＝手前、2以上＝奥）に合わせて向きをそろえる。以前の記録が逆向きでも正しく表示する */
function ctNorm(x){if(!x||x.pl==null)return x;var near=x.pl<2?1:0,o=null;
 if(LZM[x.hp]){if(ctHalf(x.hp)!=near){o=Object.assign({},x,{hp:ctRot(x.hp)});if(LZM[x.lp])o.lp=ctRot(x.lp)}}
 else if(LZM[x.lp]&&(x.k=="w"||/アウト/.test(x.m||""))&&ctHalf(x.lp)==near)o=Object.assign({},x,{lp:ctRot(x.lp)});
 return o||x}
/* SVGを180度回す（文字は読める向きのまま） */
function ctFlip(svg){var g=svg.querySelector("g[data-rot]"),T=function(){return[].slice.call(svg.querySelectorAll("text"))};
 if(g){T().forEach(function(t){t.removeAttribute("transform")});while(g.firstChild)svg.insertBefore(g.firstChild,g);svg.removeChild(g);return}
 g=document.createElementNS("http://www.w3.org/2000/svg","g");g.setAttribute("data-rot","1");g.setAttribute("transform","rotate(180 160 230)");
 while(svg.firstChild)g.appendChild(svg.firstChild);svg.appendChild(g);
 T().forEach(function(t){t.setAttribute("transform","rotate(180 "+t.getAttribute("x")+" "+(t.getAttribute("y")-3)+")")})}
/* 結果の図: 図ごとに手前から／奥からを切り替え */
function ctView(b){var s=b.nextElementSibling;while(s&&s.tagName.toLowerCase()!="svg")s=s.nextElementSibling;if(!s)return;ctFlip(s);
 var far=b.getAttribute("data-far")!="1";b.setAttribute("data-far",far?"1":"0");b.textContent=far?"🔄 手前から見る（今: 奥から）":"🔄 奥から見る（今: 手前から）"}
function ctDeco(h){if(!h)return h;var t=document.createElement("div");t.innerHTML=h;[].forEach.call(t.querySelectorAll("svg"),function(s){if(!/ 496$/.test(s.getAttribute("viewBox")||"")&&!s.querySelector("line"))return;
  s.insertAdjacentHTML("beforebegin",'<button data-ctv="1" data-far="0" style="display:block;margin:4px auto;padding:7px 12px;font-size:12px" onclick="event.stopPropagation();ctView(this)">🔄 奥から見る（今: 手前から）</button>')});return t.innerHTML}
var ctCo0=court;court=function(F,t){var h=ctCo0.apply(this,arguments);if(!h)return h;
 if(F.length&&F.every(function(x){return x.pl>=2})){var d=document.createElement("div");d.innerHTML=h;[].forEach.call(d.querySelectorAll("svg"),ctFlip);h=d.innerHTML}
 return ctDeco(h)};
var ctLm0=landMap;landMap=function(F){return ctDeco(ctLm0.call(this,F.map(ctNorm)))};
var ctTx0=evTxt;evTxt=function(m,e){return ctTx0.call(this,m,ctNorm(e))};
/* 入力: チェンジサイズに合わせて自動で回転（1・3・5ゲーム目の後、ファイナルは2ポイント後とその後4ポイントごと） */
function ctSide(m){var c=calc(m),f=Math.floor((c.gl.length+1)/2);if(c.fin)f+=Math.floor((c.p[0]+c.p[1]+2)/4);return(f+(m.vf||0))%2}
function ctMatch(fn){if(fn=="sd")return cm();return pe?db.ms.find(function(q){return q.id==pe.id}):null}
function ctTurn(fn){var m=ctMatch(fn);if(!m)return;m.vf=m.vf?0:1;sv();render()}
var ctLs0=landSel;landSel=function(cur,fn){var h=ctLs0.apply(this,arguments),m=ctMatch(fn);if(!m)return h;
 var far=ctSide(fn=="sd"?m:Object.assign({},m,{log:m.log.slice(0,pe.i)})),who=m.sg?(m.a[0]||"A"):(MN(m)?"自ペア":"Aペア"),t=document.createElement("div");t.innerHTML=h;
 var s=t.querySelector("svg");if(!s)return h;if(far)ctFlip(s);
 s.insertAdjacentHTML("beforebegin",'<div data-ctin="'+far+'" style="display:flex;align-items:center;gap:8px;justify-content:center;flex-wrap:wrap"><span class="small">今の向き: <b>'+esc(who)+"が"+(far?"奥":"手前")+'</b>（チェンジサイズで自動回転）</span><button style="padding:7px 12px;font-size:12px" onclick="ctTurn(\''+fn+'\')">🔄 コートを回転</button></div>');
 return t.innerHTML};

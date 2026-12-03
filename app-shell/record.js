/* ---- OB・OGの区分／大会記録タブ ----
   ・自チームの選手として扱う記録のうち、所属が自チームでない（出身が自チーム）選手と、卒業・社会人の選手をOB・OGとして扱う。
     選手ごとに db.pf[キー].ob = 1(OB・OG) / 0(現役) で手動の上書きもできる。
   ・公式戦＝イベント名に「練習」を含まないイベント。db.ev[].off = true(公式戦) / false(練習試合) で上書きできる。 */
var OG_C={g:"rgba(63,138,69,.22)",ob:"rgba(224,160,32,.34)"},OG_M={g:"rgba(63,138,69,.5)",ob:"rgba(240,150,20,.6)"};
/* マーカーで線を引いたように見せる（名前の下半分に色） */
function ogMark(h,c){return c?'<span style="background:linear-gradient(transparent 55%,'+OG_M[c]+' 55%);padding:0 2px">'+h+"</span>":h}
function ogKC(k){return obOwnKey(k)?(ogIs(k)?"ob":"g"):""}
function ogPf(k){return(db.pf&&db.pf[AL(k)])||{}}
function ogIs(k){var a=AL(k);if(!obOwnKey(a))return false;var o=ogPf(a);if(o.ob===1||o.ob==="1")return true;if(o.ob===0||o.ob==="0")return false;if(a.indexOf(OUR+"|")!=0)return true;return/卒業/.test(pfGr(o)||"")||o.lv=="社会人"}
/* 試合の区分: "g"=現役の出た試合 / "ob"=OB・OGだけの試合 / ""=自チームなし */
function ogMk(m){var own=false,cur=false;[0,1].forEach(function(t){if(!obOwnSide(m,t))return;own=true;var ks=((t?m.b:m.a)||[]).map(function(n,i){return String(n||"").trim()&&!/未入力/.test(n)?PSc(m,t*2+i)+"|"+n:null}).filter(Boolean).filter(obOwnKey);
  if(!ks.length||ks.some(function(k){return!ogIs(k)}))cur=true});return!own?"":cur?"g":"ob"}
function ogSide(m){return obOwnSide(m,0)?0:1}

/* ---- 試合結果: 自チームの試合の下に OB・OG の試合 ---- */
var ogVr0=vRes;vRes=function(){var t=document.createElement("div");t.innerHTML=ogVr0.apply(this,arguments);
 var l=db.ms.filter(function(m){return m.ev==eid&&GF(m)}),G=[],B=[];
 l.forEach(function(m){var k=ogMk(m);if(!k)return;var b=t.querySelector('button[onclick="shrOpen(\'m\',\''+m.id+'\')"]'),c=b&&b.closest(".card");if(!c||c.parentNode!=t)return;(k=="ob"?B:G).push(c)});
 if(B.length){var hs=[].filter.call(t.querySelectorAll("h3[data-sp]"),function(h){return/自チームの試合/.test(h.textContent)})[0],last=G.length?G[G.length-1]:hs,ref=last?last.nextSibling:null,h=document.createElement("div");
  if(hs){var sp=hs.querySelector("span.small");if(sp)sp.textContent="（"+G.length+"試合）"}
  h.innerHTML=spHead("🎓 OB・OGの試合",B.length+"試合");t.insertBefore(h.firstChild,ref);B.forEach(function(c){c.style.background=OG_C.ob;t.insertBefore(c,ref)})}
 return t.innerHTML};

/* ---- 選手一覧・スタッツ: 現役の下にOB・OG ---- */
function ogBlock(t,sel,isOb,label,det){var all=[].slice.call(t.querySelectorAll(sel));if(!all.length)return;var ob=all.filter(isOb);if(!ob.length)return;
 function ext(e){var r=[e],n=e.nextElementSibling;if(det)while(n&&!n.hasAttribute("data-k")&&!n.hasAttribute("data-p")&&!n.hasAttribute("data-og")){r.push(n);n=n.nextElementSibling}return r}
 var cur=all.filter(function(e){return ob.indexOf(e)<0&&isCur(e)}),last=cur.length?cur[cur.length-1]:null;
 function isCur(e){return e.getAttribute("data-k")?e.getAttribute("data-k").indexOf(OUR+"|")==0:true}
 var ref=last?(function(x){return x[x.length-1].nextSibling})(ext(last)):ob[0],h=document.createElement("div");h.innerHTML='<div data-og="1" style="font-weight:700;margin:12px 0 6px">'+label+' <span class="small">（'+ob.length+"）</span></div>";
 var par=(last||ob[0]).parentNode;if(ref&&ref.parentNode!=par)ref=null;var mv=[];ob.forEach(function(e){ext(e).forEach(function(x){mv.push(x)})});mv.forEach(function(e){if(e===ref)ref=e.nextSibling});
 par.insertBefore(h.firstChild,ref);ob.forEach(function(e){e.style.background=OG_C.ob});mv.forEach(function(e){par.insertBefore(e,ref)})}
var ogPl0=plHtml;plHtml=function(){var t=document.createElement("div");t.innerHTML=ogPl0.apply(this,arguments);
 ogBlock(t,"div.card[data-k]",function(e){return ogIs(e.getAttribute("data-k"))},"🎓 OB・OG",true);return t.innerHTML};
function ogNames(){var o={};var all=plist(db.ms);Object.keys(all).forEach(function(k){if(!obOwnKey(k))return;var n=all[k].n;if(!ogIs(k))o[n]=0;else if(o[n]!==0)o[n]=1});return o}
var ogVs0=vStat;vStat=function(){var t=document.createElement("div");t.innerHTML=ogVs0.apply(this,arguments);var N=ogNames();
 var ob=function(e){var n=e.getAttribute("data-n");if(!n)return false;var p=n.split("・");return p.every(function(x){return N[x]===1})};
 var all=[].slice.call(t.querySelectorAll("div.card[data-n]")),o=all.filter(ob);
 if(o.length){var cur=all.filter(function(e){return o.indexOf(e)<0}),last=cur.length?cur[cur.length-1]:null,par=all[0].parentNode,ref=last?last.nextSibling:o[0];o.forEach(function(e){if(e===ref)ref=e.nextSibling});
  var h=document.createElement("div");h.innerHTML='<div data-og="1" style="font-weight:700;margin:12px 0 6px">🎓 OB・OG <span class="small">（'+o.length+"）</span></div>";par.insertBefore(h.firstChild,ref);o.forEach(function(e){e.style.background=OG_C.ob;par.insertBefore(e,ref)})}
 return t.innerHTML};

/* ---- 大会記録 ---- */
var rcAsc=false,rcOpen={},rcF={t:"",c:"",g:"",q:"",s:"新しい順"};
function rcTy(m){return m.tz?"t":m.sg?"s":"d"}
function rcOkE(x){return(!rcF.t||rcF.t==x.type)&&(!rcF.g||rcF.g==x.g)}
function rcOkM(m){return(!rcF.t||rcF.t==rcTy(m))&&(!rcF.g||rcF.g==(m.g||"男子"))}
function rcNorm(t){return String(t||"").normalize("NFKC").toLowerCase().replace(/\s+/g,"")}
/* 試合の並び: リーグ → 1回戦 → … → 準々決勝 → 準決勝 → 3位決定戦 → 決勝（勝ち進んだ順） */
function rcOrd(m){var s0=String(m.st||""),r=String(m.rd||"").normalize("NFKC").replace(/\s/g,""),st=/リーグ/.test(s0+r)?0:/決勝T/.test(s0)?2:/位T/.test(s0)?3+(parseInt(s0)||0)/100:1,x,rr=0;
 if(/準々決勝|準準決勝/.test(r))rr=50;else if(/準決勝/.test(r))rr=60;else if(/(3|三)位決定/.test(r))rr=65;else if(/^決勝/.test(r))rr=70;else if(x=r.match(/(\d+)回戦/))rr=+x[1];else if(x=r.match(/第(\d+)/))rr=+x[1];
 return[st,rr,(m.tz&&m.tz.i)||0,m.d||0]}
function rcCmp(a,b){var x=rcOrd(a),y=rcOrd(b),i;for(i=0;i<4;i++)if(x[i]!=y[i])return x[i]-y[i];return 0}
function rcOff(e){return e.off===true?true:e.off===false?false:evCat(e.id)!="練習"}
function rcCore(n){return rsSplit(n).base.replace(/(令和|平成)?\d+年度?/g,"").replace(/第\d+回/g,"").replace(/\d+/g,"")}
function rcCls(x){if(x.type=="t")return x.school==OUR?"g":"";var own=(x.players||[]).filter(obOwnKey);if(!own.length)return x.school==OUR?"g":"";return own.some(function(k){return!ogIs(k)})?"g":"ob"}
function rcList(){var G=rsGroups(),K=spEvKinds(),T={};db.ev.forEach(function(e){var g=G[e.id]||{ids:[e.id],name:e.name},id=g.ids[g.ids.length-1];if(T[id])return;
  var ev=g.ids.map(function(i){return db.ev.find(function(x){return x.id==i})}).filter(Boolean);
  if(!ev.some(rcOff)||!g.ids.some(function(i){return K[i]=="own"}))return;
  var f=ev.slice().sort(function(a,b){return evDate(a.id)-evDate(b.id)})[0];T[id]={id:id,ids:g.ids,name:g.name||e.name,d:evDate(f.id),date:f.date,core:rcCore(g.name||e.name)}});
 var l=Object.keys(T).map(function(k){return T[k]});
 return l.sort(function(a,b){return rcF.s=="大会名順"?(a.name.localeCompare(b.name,"ja")||b.d-a.d):rcF.s=="古い順"?a.d-b.d:b.d-a.d})}
/* 絞り込み（種目・性別・現役/OB・OG・検索） */
function rcFilter(L,R){var q=rcNorm(rcF.q),act=rcF.t||rcF.g||rcF.c;return L.filter(function(T){var es=R.filter(function(x){return x.ev==T.id}),ms=db.ms.filter(function(m){return T.ids.indexOf(m.ev)>=0});
  if(act&&!(es.some(function(x){return rcOkE(x)&&(!rcF.c||rcCls(x)==rcF.c)})||ms.some(function(m){var k=ogMk(m);return k&&rcOkM(m)&&(!rcF.c||k==rcF.c)})))return false;
  if(q){var t=rcNorm(T.name+" "+T.date)+es.map(function(x){return rcNorm(x.name+" "+x.school)}).join(" ")+ms.map(function(m){return rcNorm((m.a||[]).concat(m.b||[],[m.sa,m.sb]).join(" "))}).join(" ");if(t.indexOf(q)<0)return false}
  return true})}
function rcDiv(x){return x.g+RS_TY[x.type]+(x.tr?"（"+x.tr+"）":"")}
function rcNm(x){return esc(x.name)+(x.type=="t"?"":' <span class="small">'+esc(x.school)+"</span>")}
function rcSpan(x){var c;if(x.type=="t")c=rcCls(x);
 var nm=x.type=="t"?ogMark(esc(x.name),c):String(x.name).split("・").map(function(n){var k=(x.players||[]).filter(function(q){return q.slice(q.indexOf("|")+1)==n})[0];return ogMark(esc(n),k?ogKC(k):(x.school==OUR?"g":""))}).join("・");
 return nm+(x.type=="t"?"":' <span class="small">'+esc(x.school)+"</span>")}
function rcTop(R,T){var l=R.filter(function(x){return x.ev==T.id&&x.rank<=3&&rcOkE(x)});if(!l.length)return'<div class="small">ベスト4までの結果は未入力です</div>';var G={};
 l.forEach(function(x){var k=RS_ORD[x.type]+"|"+(x.g=="男子"?0:1)+"|"+x.tr;(G[k]||(G[k]=[])).push(x)});
 return Object.keys(G).sort().map(function(k){var a=G[k].sort(function(p,q){return p.rank-q.rank||rsCmp(p.ord,q.ord)});return'<div style="margin-top:4px"><span class="small">'+esc(rcDiv(a[0]))+"</span>"+a.map(function(x){return'<div style="font-size:13px">'+rsIcon(x.rank)+" <b>"+rsTitle(x.rank)+"</b> "+rcSpan(x)+"</div>"}).join("")+"</div>"}).join("")}
function rcMatch(m){var t=ogSide(m),c=calc(m),w=c.over,nm=function(s){return esc(((s?m.b:m.a)||[]).filter(Boolean).join("・"))},nmo=function(s){return((s?m.b:m.a)||[]).map(function(n,i){return String(n||"").trim()&&!/未入力/.test(n)?ogMark(esc(n),ogKC(PSc(m,s*2+i)+"|"+n)||(obOwnSide(m,s)&&PSc(m,s*2+i)==OUR?"g":"")):""}).filter(Boolean).join("・")||"選手未入力"};
 return'<div style="border-top:1px solid var(--bd);padding:5px 0;font-size:13px"><span class="small">'+esc([m.g||"男子",m.tz?"団体":m.sg?"シングルス":"ダブルス",RL(m)].filter(Boolean).join(" ／ "))+"</span><div>"+(w?(w==t+1?"〇 ":"✕ "):"▫ ")+"<b>"+nmo(t)+"</b> "+GS(m,c,t)+" - "+GS(m,c,1-t)+" "+nmo(1-t)+' <span class="small">'+esc(t?SA(m):m.sb)+"</span></div></div>"}
function rcPlace(R,T,cls){var l=R.filter(function(x){return x.ev==T.id&&rcCls(x)==cls&&rcOkE(x)}).sort(function(a,b){return(RS_ORD[a.type]-RS_ORD[b.type])||(a.g==b.g?0:a.g=="男子"?-1:1)||a.rank-b.rank||rsCmp(a.ord,b.ord)});
 return l.map(function(x){return'<div style="font-size:13px">'+rsIcon(x.rank)+" <b>"+rsTitle(x.rank)+'</b> <span class="small">'+esc(rcDiv(x))+"</span> "+rcSpan(x)+"</div>"}).join("")}
function rcSec(R,T,cls,title){var p=rcPlace(R,T,cls),ms=db.ms.filter(function(m){return T.ids.indexOf(m.ev)>=0&&ogMk(m)==cls&&rcOkM(m)}).sort(rcCmp);if(!p&&!ms.length)return"";var last=null,rows=ms.map(function(m){var lb=[m.st,m.rd].filter(Boolean).join(" "),hd="";if(lb!==last&&(lb||last)){hd='<div class="small" style="margin-top:6px;font-weight:700">▸ '+esc(lb||"その他")+"</div>"}last=lb;return hd+rcMatch(m)});
 return'<div style="margin-top:8px;padding:2px 0 2px 8px;border-left:4px solid '+OG_M[cls]+'"><b>'+title+"</b>"+(p?'<div style="margin:4px 0">'+p+"</div>":"")+(ms.length?'<div class="small" style="margin-top:4px">試合成績（'+ms.length+"試合・リーグ→回戦→決勝の順）</div>"+rows.join(""):"")+"</div>"}
function rcPast(R,T,L){var o=L.filter(function(x){return x.id!=T.id&&x.d<=T.d&&T.core.length>=2&&x.core.length>=2&&(x.core.indexOf(T.core)>=0||T.core.indexOf(x.core)>=0)});if(!o.length)return"";
 return'<div style="margin-top:10px"><b>🕘 過去の同じ大会</b> <span class="small">（イベント名が同じ大会・日付順）</span>'+o.map(function(x){var g=rcPlace(R,x,"g"),b=rcPlace(R,x,"ob");
  return'<div style="border-top:1px solid var(--bd);margin-top:6px;padding-top:6px"><div><b>'+esc(x.date)+"</b> "+esc(x.name)+"</div>"+(g?'<div style="margin:3px 0;padding-left:6px;border-left:4px solid '+OG_M.g+'"><span class="small">自チーム</span>'+g+"</div>":"")+(b?'<div style="margin:3px 0;padding-left:6px;border-left:4px solid '+OG_M.ob+'"><span class="small">OB・OG</span>'+b+"</div>":"")+(!g&&!b?'<div class="small">自チーム・OB・OGの順位の記録なし</div>':"")+"</div>"}).join("")+"</div>"}
function rcTog(id){rcOpen[id]=!rcOpen[id];render()}
function rcSetOff(id,v){var e=db.ev.find(function(x){return x.id==id});if(!e)return;if(v==="1")e.off=true;else if(v==="0")e.off=false;else delete e.off;sv();render()}
function rcSetOb(k,v){var o=pfRaw(k);if(v==="1")o.ob=1;else if(v==="0")o.ob=0;else delete o.ob;sv();render()}
function rcEdit(){var opt=function(v,a,b){return'<option value="">自動</option><option value="1"'+(v==1?" selected":"")+">"+a+'</option><option value="0"'+(v===0||v===false||v==="0"?" selected":"")+">"+b+"</option>"};
 var ev=db.ev.slice().sort(evCmp).map(function(e){return'<div class="br" style="align-items:center;gap:6px"><span style="flex:1;min-width:0;font-size:13px">'+esc(e.date+" "+e.name)+(rcOff(e)?"":' <span class="small">（練習試合）</span>')+'</span><select style="margin:0;width:auto" onchange="rcSetOff(\''+e.id+"',this.value)\">"+opt(e.off===true?1:e.off,"公式戦","練習試合")+"</select></div>"}).join(""),
 all=plist(db.ms),ks=Object.keys(all).filter(obOwnKey).sort(function(a,b){return ogIs(a)-ogIs(b)||all[a].n.localeCompare(all[b].n,"ja")}),
 pl=ks.map(function(k){var o=ogPf(k);return'<div class="br" style="align-items:center;gap:6px"><span style="flex:1;min-width:0;font-size:13px">'+esc(all[k].n)+' <span class="small">'+esc(all[k].s)+"・"+(ogIs(k)?"OB・OG":"現役")+'</span></span><select style="margin:0;width:auto" data-k="'+esc(k)+'" onchange="rcSetOb(this.dataset.k,this.value)">'+opt(o.ob,"OB・OG","現役")+"</select></div>"}).join("");
 return'<details class="card" style="margin-top:10px"><summary><b>🛠 区分の編集</b> <span class="small">（公式戦／練習試合・OB・OG／現役）</span></summary><div class="small" style="margin:6px 0">公式戦は、イベント名に「練習」を含まないものを自動で公式戦にしています。</div><b>イベント</b>'+ev+'<div style="margin-top:8px"><b>選手（自チーム扱い）</b></div>'+(pl||'<div class="small">該当なし</div>')+"</details>"}
function rcSet(k,v){rcF[k]=(rcF[k]==v&&k!="s")?"":v;rcAsc=rcF.s=="古い順";render()}
function rcBar(){var B=function(k,v,l){return'<button class="'+(rcF[k]==v?"on":"")+'" style="padding:6px 10px;margin:2px 3px 2px 0" onclick="rcSet(\''+k+"','"+v+"')\">"+(l||v)+"</button>"},G=function(t,k,a){return'<div style="margin-top:4px"><span class="small">'+t+"</span> "+a.map(function(x){return B(k,x[0],x[1])}).join("")+"</div>"};
 return'<div class="card"><input id="rcq" placeholder="🔍 大会名・選手名・学校名で検索" value="'+esc(rcF.q)+'" onchange="rcF.q=this.value.trim();render()" onkeydown="if(event.key==\'Enter\')this.blur()" style="margin:0 0 4px">'+
  G("種目","t",[["d","ダブルス"],["s","シングルス"],["t","団体"]])+G("区分","c",[["g","現役"],["ob","OB・OG"]])+G("性別","g",[["男子","男子"],["女子","女子"]])+G("並び","s",[["新しい順","新しい順"],["古い順","古い順"],["大会名順","大会名順"]])+
  (rcF.t||rcF.c||rcF.g||rcF.q?'<div style="margin-top:6px"><button onclick="rcF.t=rcF.c=rcF.g=rcF.q=\'\';render()">✕ 絞り込みを解除</button></div>':"")+"</div>"}
function vRecord(){var A=rcList(),R=rsData(),L=rcFilter(A,R);
 var h='<div class="card"><b>🏅 大会記録</b> <span class="small">公式戦のみ・'+L.length+"／"+A.length+'大会</span><div class="small" style="margin-top:4px"><span>'+ogMark("現役","g")+" "+ogMark("OB・OG","ob")+"</span> のマーカーで表示（同じチーム・OB・OGと対戦した相手にも付きます）。ベスト4まで。タップで詳細と過去の同じ大会。</div></div>"+rcBar();
 if(!L.length)h+='<div class="card small">'+(A.length?"条件に合う大会がありません。":"公式戦の記録がまだありません。イベント名に「練習」を含まないイベントが対象です。")+"</div>";
 L.forEach(function(T){var op=!!rcOpen[T.id];
  h+='<div class="card" style="padding:10px"><div style="cursor:pointer" onclick="rcTog(\''+T.id+'\')"><div style="display:flex;justify-content:space-between;gap:8px"><b>'+esc(T.date)+" "+esc(T.name)+'</b><span class="small">'+(op?"▲":"▼")+"</span></div>"+rcTop(R,T)+"</div>"+(op?rcSec(R,T,"g","🟩 自チームの試合成績")+rcSec(R,T,"ob","🎓 OB・OGの試合成績")+rcPast(R,T,A):"")+"</div>"});
 return h+rcEdit()}
var rcTB0=TABL;TABL=function(e){var l=rcTB0.apply(this,arguments);l.push(["🏅 大会記録",vRecord,"rc"]);return l};
var rcGb0=gbar;gbar=function(){return TBK()=="rc"?"":rcGb0.apply(this,arguments)};

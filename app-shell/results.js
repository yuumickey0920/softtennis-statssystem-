/* ---- v24: 主な戦績（優勝・準優勝・ベスト4/8/16/32） ----
   勝敗が決まった試合の「回戦」から毎回自動で判定する（保存はしない）。
   大会×種目(ダブルス/シングルス/団体)×性別×トーナメント(決勝T・〇位T)ごとに区切り、リーグ戦は対象外。
   ベスト16・32は、準々決勝以降が入力されている区切りで、一番大きい「N回戦」の敗者=ベスト16、その1つ前=ベスト32。
   それより前の回戦の敗者と、準々決勝以降がまだ入力されていない間の敗者は「○回戦敗退」(順位の数値は 100-回戦)。
   「○○ 1日目」「○○ 2日目」のように同じ大会名で日程が近いイベントは、1つの大会として通算する。 */
var RS_DAY=/[（(【\[]?\s*(第?\s*([0-9]+|[一二三四五六七])\s*日目|初日|最終日|day\s*[0-9]+)\s*[）)】\]]?/i,RS_GAP=7*864e5;
function rsSplit(n){var s=String(n||"").normalize("NFKC"),x=s.match(RS_DAY),t=x?s.replace(RS_DAY," "):s;return{day:x?x[1]:"",label:t.replace(/\s+/g," ").trim(),base:t.replace(/[\s・\-_~〜:()【】\[\]「」]/g,"").toLowerCase()}}
function rsDayNo(d){var k="一二三四五六七".indexOf((d.match(/[一二三四五六七]/)||[""])[0]),x=d.match(/\d+/);return d=="初日"?1:d=="最終日"?99:x?+x[0]:k>=0&&d?k+1:0}
/* イベントID → {ids:[日程順], name} */
function rsGroups(){var B={},G={};db.ev.forEach(function(e){var x=rsSplit(e.name);G[e.id]={ids:[e.id],name:e.name};if(x.base)(B[x.base]||(B[x.base]=[])).push({id:e.id,d:evDate(e.id),no:rsDayNo(x.day),x:x})});
 Object.keys(B).forEach(function(k){var l=B[k].sort(function(a,b){return a.d-b.d||a.no-b.no}),c=[];
  function close(){if(c.length>1&&c.some(function(z){return z.x.day})){var g={ids:c.map(function(z){return z.id}),name:c[0].x.label};c.forEach(function(z){G[z.id]=g})}c=[]}
  l.forEach(function(z){var p=c[c.length-1];if(p&&(!z.d||!p.d||z.d-p.d>RS_GAP))close();c.push(z)});close()});
 return G}
var RS_N=["","優勝","準優勝","ベスト4","ベスト8","ベスト16","ベスト32"],RS_IC=["","🥇","🥈","🥉","🎖","🎖","🎖"];
function rsRound(rd){var s=String(rd||"").normalize("NFKC").replace(/\s/g,""),x;
 if(/準々決勝|準準決勝/.test(s))return{k:"qf"};if(/準決勝/.test(s))return{k:"sf"};if(/(3|三)位決定/.test(s))return{k:"3rd"};if(/^決勝(戦)?$/.test(s))return{k:"f"};
 if(x=s.match(/^(\d+)回戦/))return{k:"n",n:+x[1]};return null}
function rsName(n){return String(n||"").trim()&&!/未入力|^(後衛|前衛|選手)[AB]$/.test(n)}
function rsPlayers(m,t){return((t?m.b:m.a)||[]).map(function(n,i){return rsName(n)?AL(PSc(m,t*2+i)+"|"+n):null}).filter(Boolean)}
/* 同じ順位内の並び順: 「負かした相手の順位 → その相手を負かした相手の順位 → …」で比べる */
function rsKey(d,s){var k=[],seen={};while(s&&d.side[s]&&!seen[s]){seen[s]=1;k.push(d.side[s].rank);s=d.side[s].by}return k}
function rsCmp(a,b){for(var i=0;i<Math.max(a.length,b.length);i++){var x=i<a.length?a[i]:1e4,y=i<b.length?b[i]:1e4;if(x!=y)return x-y}return 0}
/* 戻り値: [{ev,type,g,tr,rank,ord,name,school,players:[選手キー],pair:ペアキー|null}] */
function rsData(){var D={},M=pbMap(),ties={},GR=rsGroups();
 function div(ev,type,g,st){st=String(st||"").normalize("NFKC").replace(/\s/g,"");if(/リーグ/.test(st))return null;var gr=GR[ev]||{ids:[ev],name:""};ev=gr.ids[gr.ids.length-1];var tr=/位T$/.test(st)?st:"",k=[ev,type,g||"男子",tr].join("|");return D[k]||(D[k]={ev:ev,ids:gr.ids,name:gr.name,type:type,g:g||"男子",tr:tr,list:[],side:{}})}
 function side(d,key,name,school,players,pair){var s=d.side[key]||(d.side[key]={name:name,school:school,players:{},pair:pair,rank:999});players.forEach(function(p){s.players[p]=1});return key}
 db.ms.forEach(function(m){
  if(m.tz){(ties[m.tz.id]||(ties[m.tz.id]=[])).push(m);return}
  var r=rsRound(m.rd),o=calc(m).over,d=r&&!/リーグ/.test(m.rd)&&div(m.ev,m.sg?"s":"d",m.g,m.st);if(!d)return;
  var ks=[0,1].map(function(t){var pl=rsPlayers(m,t),sch=t?m.sb:SA(m);if(!pl.length)return null;
   var nm=pl.map(function(p){return p.slice(p.indexOf("|")+1)}),pair=null;if(!m.sg&&pl.length==2){var x=anPairKey(m,t);if(x)pair=x.k;nm=pbOrder(M,nm)}
   return side(d,pl.slice().sort().join("+"),nm.join("・"),sch,pl,pair)});
  d.list.push({r:r,w:o?ks[o-1]:null,l:o?ks[2-o]:null})});
 Object.keys(ties).forEach(function(id){var S=tzState(id);if(!S)return;var T=S.T,m0=S.ms[0],r=rsRound(T.rd),d=r&&!/リーグ/.test(T.rd||"")&&div(m0.ev,"t",T.g,T.st);if(!d)return;
  var ks=[T.sa,T.sb].map(function(sch,j){var pl=[];S.ms.forEach(function(m){var t=tzLeft(m,T)?j:1-j;pl=pl.concat(rsPlayers(m,t))});return side(d,"team:"+sch,sch,sch,pl,null)});
  d.list.push({r:r,w:S.winner?ks[S.winner-1]:null,l:S.winner?ks[2-S.winner]:null})});
 var out=[];
 Object.keys(D).forEach(function(k){var d=D[k],late=false,N=0;
  d.list.forEach(function(c){if(c.r.k=="n")N=Math.max(N,c.r.n);else late=true});
  function put(s,v,by){var x=s&&d.side[s];if(!x||v>x.rank)return;x.rank=v;if(by)x.by=by}
  d.list.forEach(function(c){if(!c.w)return;var k2=c.r.k;
   if(k2=="f"){put(c.w,1);put(c.l,2,c.w)}else if(k2=="sf")put(c.l,3,c.w);else if(k2=="3rd"){put(c.w,3);put(c.l,3)}else if(k2=="qf")put(c.l,4,c.w);
   else put(c.l,late&&c.r.n>=N-1?(c.r.n==N?5:6):100-c.r.n,c.w)});
  Object.keys(d.side).forEach(function(s){var x=d.side[s];if(x.rank<999)out.push({ev:d.ev,ids:d.ids,evName:d.name,type:d.type,g:d.g,tr:d.tr,rank:x.rank,ord:rsKey(d,s),name:x.name,school:x.school,players:Object.keys(x.players),pair:x.pair})})});
 return out}
var RS_TY={d:"ダブルス",s:"シングルス",t:"団体"},RS_ORD={t:0,d:1,s:2};
function rsEvName(id){var e=db.ev.find(function(x){return x.id==id});return e?e.name:"(不明な大会)"}
function rsSort(l){return l.slice().sort(function(a,b){return a.rank-b.rank||(a.tr?1:0)-(b.tr?1:0)||evDate(b.ev)-evDate(a.ev)})}
function rsTitle(r){return r<7?RS_N[r]:(100-r)+"回戦敗退"}
function rsIcon(r){return r<7?RS_IC[r]:"▫️"}
function rsLabel(x){return rsIcon(x.rank)+" <b>"+(x.tr?esc(x.tr)+" ":"")+rsTitle(x.rank)+"</b>"}
/* 選手・ペアの戦績の行（max件まで） */
function rsLines(l,max){var s=rsSort(l);if(!s.length)return"";var h=s.slice(0,max||s.length).map(function(x){return'<div>'+rsLabel(x)+' <span class="small">'+esc(x.evName||rsEvName(x.ev))+"（"+RS_TY[x.type]+"）</span></div>"}).join("");
 return h+(max&&s.length>max?'<div class="small">ほか'+(s.length-max)+"件（タップで全部表示）</div>":"")}
/* 試合結果画面: その大会（複数日なら通算）の戦績。他チームの回戦敗退は折りたたむ */
function rsRow(x){var our=obOwnRes(x);return'<div class="br" style="align-items:baseline;gap:8px'+(our?";background:rgba(63,138,69,.14);border-radius:6px":"")+'"><span style="width:104px;flex:none;white-space:nowrap">'+rsIcon(x.rank)+" <b>"+rsTitle(x.rank)+'</b></span><span style="flex:1;min-width:0">'+esc(x.name)+(x.type=="t"?"":' <span class="small">'+esc(x.school)+"</span>")+"</span></div>"}
function rsEvCard(){var l=rsData().filter(function(x){return x.ids.indexOf(eid)>=0&&(!gd||x.g==gd)});if(!l.length)return"";
 var G={};l.forEach(function(x){var k=RS_ORD[x.type]+"|"+(x.g=="男子"?0:1)+"|"+x.tr;(G[k]||(G[k]=[])).push(x)});
 return'<div class="card" data-rs="ev"><b>🏆 主な戦績</b>'+(l[0].ids.length>1?' <span class="small">'+esc(l[0].evName)+"（"+l[0].ids.length+"日間の通算）</span>":"")+Object.keys(G).sort().map(function(k){var a=G[k].sort(function(p,q){return rsCmp(p.ord,q.ord)||(obOwnRes(p)?0:1)-(obOwnRes(q)?0:1)}),f=a[0],
   hide=a.filter(function(x){return x.rank>6&&!obOwnRes(x)}),show=a.filter(function(x){return hide.indexOf(x)<0});
  return'<div class="small" style="margin-top:8px"><b>'+f.g+RS_TY[f.type]+(f.tr?"（"+esc(f.tr)+"）":"")+"</b></div>"+show.map(rsRow).join("")+(hide.length?'<details><summary class="small">他チームの回戦敗退（'+hide.length+"）</summary>"+hide.map(rsRow).join("")+"</details>":"")}).join("")+"</div>"}
/* 2日目以降の試合結果画面には、前の日の試合結果を引き続き表示する */
function rsPrevCard(){var g=rsGroups()[eid];if(!g)return"";return g.ids.slice(0,g.ids.indexOf(eid)).map(function(id){var l=db.ms.filter(function(m){return m.ev==id&&GF(m)}).sort(cmpM);if(!l.length)return"";
 return'<details class="card" data-rs="prev" open><summary><b>📅 '+esc(rsEvName(id))+'の試合結果</b> <span class="small">（'+l.length+"試合）</span></summary>"+l.slice().sort(function(a,b){return(spOwnM(a)?0:1)-(spOwnM(b)?0:1)}).map(function(m,i,s){var c=calc(m),hd=!i||spOwnM(s[i-1])!=spOwnM(m)?'<div data-sp="1" style="font-weight:700;margin:8px 0 2px">'+SP_M[spOwnM(m)?0:1]+"</div>":"",w=c.over,nm=function(t){var a=((t?m.b:m.a)||[]).filter(Boolean).join("・"),sch=t?m.sb:SA(m);return'<span style="'+(w==t+1?"font-weight:800":"")+'">'+esc(a)+'</span> <span class="small">'+esc(sch)+"</span>"};
  return hd+'<div style="border-top:1px solid var(--bd);padding:6px 0;font-size:13px'+(obOwnMatch(m)?";background:rgba(63,138,69,.08)":"")+'"><div class="small">'+esc([m.g||"男子",m.tz?"団体":m.sg?"シングルス":"ダブルス",RL(m)].filter(Boolean).join(" ／ "))+"</div><div>"+nm(0)+' <b style="white-space:nowrap">'+GS(m,c,0)+" - "+GS(m,c,1)+"</b> "+nm(1)+"</div>"+(fgPt(m)?fgDiv(fgPt(m)):"")+"</div>"}).join("")+"</details>"}).join("")}
var rsVr0=vRes;vRes=function(){var h=rsVr0.apply(this,arguments),c=rsEvCard()+rsPrevCard(),i=h.indexOf('<div class="row" style="margin-bottom:9px">');return!c?h:i<0?c+h:h.slice(0,i)+c+h.slice(i)};
/* 選手一覧（個人・ペア）と選手詳細 */
var rsPl0=plHtml;plHtml=function(){var h=rsPl0.apply(this,arguments),R=rsData();if(!R.length)return h;var t=document.createElement("div");t.innerHTML=h;
 [].forEach.call(t.querySelectorAll("div.card[data-k],div.card[data-p]"),function(e){var rk=e.querySelector(":scope>.rk");if(!rk)return;var p=e.getAttribute("data-p"),k=e.getAttribute("data-k"),
  x=rsLines(R.filter(function(r){return p?r.pair==p:r.players.indexOf(k)>=0}),3);if(x)rk.insertAdjacentHTML("afterend",'<div data-rs="card" style="margin-top:5px;font-size:13px">'+x+"</div>")});
 return t.innerHTML};
var rsPd0=plDetail;plDetail=function(k){var h=rsPd0.apply(this,arguments);if(typeof SHARE!="undefined"&&SHARE)return h;
 var x=rsLines(rsData().filter(function(r){return r.players.indexOf(k)>=0}));if(!x)return h;
 var box='<div class="card" data-rs="detail" onclick="event.stopPropagation()" style="margin:8px 0;padding:8px;cursor:auto;font-size:13px"><b>🏆 主な戦績</b>'+x+"</div>",i=h.indexOf('<div class="card" data-pi="1"');return i<0?h:h.slice(0,i)+box+h.slice(i)};

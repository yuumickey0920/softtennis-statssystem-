/* ---- v24: 主な戦績（優勝・準優勝・ベスト4/8/16/32） ----
   勝敗が決まった試合の「回戦」から毎回自動で判定する（保存はしない）。
   大会×種目(ダブルス/シングルス/団体)×性別×トーナメント(決勝T・〇位T)ごとに区切り、リーグ戦は対象外。
   ベスト16・32は、準々決勝以降が入力されている区切りで、一番大きい「N回戦」の敗者=ベスト16、その1つ前=ベスト32。 */
var RS_N=["","優勝","準優勝","ベスト4","ベスト8","ベスト16","ベスト32"],RS_IC=["","🥇","🥈","🥉","🎖","🎖","🎖"];
function rsRound(rd){var s=String(rd||"").normalize("NFKC").replace(/\s/g,""),x;
 if(/準々決勝|準準決勝/.test(s))return{k:"qf"};if(/準決勝/.test(s))return{k:"sf"};if(/(3|三)位決定/.test(s))return{k:"3rd"};if(/^決勝(戦)?$/.test(s))return{k:"f"};
 if(x=s.match(/^(\d+)回戦/))return{k:"n",n:+x[1]};return null}
function rsName(n){return String(n||"").trim()&&!/未入力|^(後衛|前衛|選手)[AB]$/.test(n)}
function rsPlayers(m,t){return((t?m.b:m.a)||[]).map(function(n,i){return rsName(n)?AL(PSc(m,t*2+i)+"|"+n):null}).filter(Boolean)}
/* 戻り値: [{ev,type,g,tr,rank,name,school,players:[選手キー],pair:ペアキー|null}] */
function rsData(){var D={},M=pbMap(),ties={};
 function div(ev,type,g,st){st=String(st||"").normalize("NFKC").replace(/\s/g,"");if(/リーグ/.test(st))return null;var tr=/位T$/.test(st)?st:"",k=[ev,type,g||"男子",tr].join("|");return D[k]||(D[k]={ev:ev,type:type,g:g||"男子",tr:tr,list:[],side:{}})}
 function side(d,key,name,school,players,pair){var s=d.side[key]||(d.side[key]={name:name,school:school,players:{},pair:pair,rank:9});players.forEach(function(p){s.players[p]=1});return key}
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
  function put(s,v){if(s&&d.side[s])d.side[s].rank=Math.min(d.side[s].rank,v)}
  d.list.forEach(function(c){if(!c.w)return;var k2=c.r.k;
   if(k2=="f"){put(c.w,1);put(c.l,2)}else if(k2=="sf")put(c.l,3);else if(k2=="3rd"){put(c.w,3);put(c.l,3)}else if(k2=="qf")put(c.l,4);
   else if(late&&c.r.n==N)put(c.l,5);else if(late&&c.r.n==N-1)put(c.l,6)});
  Object.keys(d.side).forEach(function(s){var x=d.side[s];if(x.rank<9)out.push({ev:d.ev,type:d.type,g:d.g,tr:d.tr,rank:x.rank,name:x.name,school:x.school,players:Object.keys(x.players),pair:x.pair})})});
 return out}
var RS_TY={d:"ダブルス",s:"シングルス",t:"団体"},RS_ORD={t:0,d:1,s:2};
function rsEvName(id){var e=db.ev.find(function(x){return x.id==id});return e?e.name:"(不明な大会)"}
function rsSort(l){return l.slice().sort(function(a,b){return a.rank-b.rank||(a.tr?1:0)-(b.tr?1:0)||evDate(b.ev)-evDate(a.ev)})}
function rsLabel(x){return RS_IC[x.rank]+" <b>"+(x.tr?esc(x.tr)+" ":"")+RS_N[x.rank]+"</b>"}
/* 選手・ペアの戦績の行（max件まで） */
function rsLines(l,max){var s=rsSort(l);if(!s.length)return"";var h=s.slice(0,max||s.length).map(function(x){return'<div>'+rsLabel(x)+' <span class="small">'+esc(rsEvName(x.ev))+"（"+RS_TY[x.type]+"）</span></div>"}).join("");
 return h+(max&&s.length>max?'<div class="small">ほか'+(s.length-max)+"件（タップで全部表示）</div>":"")}
/* 試合結果画面: その大会の戦績 */
function rsEvCard(){var l=rsData().filter(function(x){return x.ev==eid&&(!gd||x.g==gd)});if(!l.length)return"";
 var G={};l.forEach(function(x){var k=RS_ORD[x.type]+"|"+(x.g=="男子"?0:1)+"|"+x.tr;(G[k]||(G[k]=[])).push(x)});
 return'<div class="card" data-rs="ev"><b>🏆 主な戦績</b>'+Object.keys(G).sort().map(function(k){var a=G[k].sort(function(p,q){return p.rank-q.rank||(p.school==OUR?0:1)-(q.school==OUR?0:1)}),f=a[0];
  return'<div class="small" style="margin-top:8px"><b>'+f.g+RS_TY[f.type]+(f.tr?"（"+esc(f.tr)+"）":"")+"</b></div>"+a.map(function(x){var our=x.school==OUR;
   return'<div class="br" style="align-items:baseline;gap:8px'+(our?";background:rgba(63,138,69,.14);border-radius:6px":"")+'"><span style="width:92px;flex:none;white-space:nowrap">'+RS_IC[x.rank]+" <b>"+RS_N[x.rank]+'</b></span><span style="flex:1;min-width:0">'+esc(x.name)+(x.type=="t"?"":' <span class="small">'+esc(x.school)+"</span>")+"</span></div>"}).join("")}).join("")+"</div>"}
var rsVr0=vRes;vRes=function(){var h=rsVr0.apply(this,arguments),c=rsEvCard(),i=h.indexOf('<div class="row" style="margin-bottom:9px">');return!c?h:i<0?c+h:h.slice(0,i)+c+h.slice(i)};
/* 選手一覧（個人・ペア）と選手詳細 */
var rsPl0=plHtml;plHtml=function(){var h=rsPl0.apply(this,arguments),R=rsData();if(!R.length)return h;var t=document.createElement("div");t.innerHTML=h;
 [].forEach.call(t.querySelectorAll("div.card[data-k],div.card[data-p]"),function(e){var rk=e.querySelector(":scope>.rk");if(!rk)return;var p=e.getAttribute("data-p"),k=e.getAttribute("data-k"),
  x=rsLines(R.filter(function(r){return p?r.pair==p:r.players.indexOf(k)>=0}),3);if(x)rk.insertAdjacentHTML("afterend",'<div data-rs="card" style="margin-top:5px;font-size:13px">'+x+"</div>")});
 return t.innerHTML};
var rsPd0=plDetail;plDetail=function(k){var h=rsPd0.apply(this,arguments);if(typeof SHARE!="undefined"&&SHARE)return h;
 var x=rsLines(rsData().filter(function(r){return r.players.indexOf(k)>=0}));if(!x)return h;
 var box='<div class="card" data-rs="detail" onclick="event.stopPropagation()" style="margin:8px 0;padding:8px;cursor:auto;font-size:13px"><b>🏆 主な戦績</b>'+x+"</div>",i=h.indexOf('<div class="card" data-pi="1"');return i<0?h:h.slice(0,i)+box+h.slice(i)};

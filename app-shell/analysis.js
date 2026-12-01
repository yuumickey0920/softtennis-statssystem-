/* ---- v20: 選手ランク（S〜D）／対戦チームの区分・検索／相性分析 ----
   db.tc[チーム名] = 区分（手動で選んだときだけ保存。未設定はチーム名から自動判定）
   ランクは保存せず、毎回すべての試合データから計算する。 */
var anTC=["中学校","高校","大学","クラブチーム","実業団","未分類"],
 AN_IT=[{k:"sv",n:"サーブ",s:"サ",min:20,u:"本",d:"サーブしたポイントの得点率"},
  {k:"rv",n:"レシーブ",s:"レ",min:8,u:"打",sh:["レシーブ"]},
  {k:"st",n:"ストローク",s:"ス",min:8,u:"打",sh:["ストローク","トップ","ロブ"]},
  {k:"vo",n:"ボレー",s:"ボ",min:8,u:"打",sh:["ボレー"]},
  {k:"sm",n:"スマッシュ",s:"スマ",min:8,u:"打",sh:["スマッシュ"]},
  {k:"all",n:"総合",s:"総",min:30,u:"打"}],
 AN_AB=[{k:"atk",n:"攻撃",s:"攻",min:30,u:"本"},{k:"def",n:"守り",s:"守",min:30,u:"本"},{k:"tac",n:"駆け引き",s:"駆",min:20,u:"本"}],
 AN_ALL=AN_IT.concat(AN_AB),AN_VMIN=8,
 AN_MINP=5,AN_K=5,AN_MINM=3,AN_COL={S:"#c99700",A:"#d9534f",B:"#3f8a45",C:"#3b73b9",D:"#777"},
 anC={},anQ="",anCat="",anWho="",anDirty=false,anKind="d",anKF="",anPM=false,anPK=null;

/* ---- ダブルス／シングルスは成績を別に集計する（選手データは共通） ---- */
function anIsKind(m,k){return!!m.sg==(k=="s")}
var anGF0=GF;GF=function(m){return anGF0.apply(this,arguments)&&(!anKF||anIsKind(m,anKF))};
function anWith(k,fn){var o=anKF;anKF=k;try{return fn()}finally{anKF=o}}

/* 名前が空の枠（シングルスの2人目）は選手として数えない */
var anPl0=plist;plist=function(l){var o=anPl0(l);Object.keys(o).forEach(function(k){if(!String(o[k].n||"").trim())delete o[k]});return o};

/* ---- ランク（個人・ペア／ダブルス・シングルス別） ---- */
function anPairKey(m,t){var n=(t?m.b:m.a).filter(function(x){return String(x||"").trim()&&!/未入力/.test(x)});if(m.sg||n.length<2)return null;
 var sch=AL(PSc(m,t*2)+"|"+(t?m.b:m.a)[0]),school=sch.slice(0,sch.indexOf("|")),names=[0,1].map(function(i){var k=AL(PSc(m,t*2+i)+"|"+(t?m.b:m.a)[i]);return k.slice(k.indexOf("|")+1)}).sort();
 return{k:school+"|"+names.join("・"),s:school,n:names.join("・"),m:names}}
function anPairs(l){var o={},M=pbMap();l.forEach(function(m){[0,1].forEach(function(t){var x=anPairKey(m,t);if(!x)return;var p=o[x.k]=o[x.k]||{k:x.k,s:x.s,n:pbOrder(M,x.m).join("・"),r:[]};p.r.push({m:m,t:t,i:-1})})});return o}
function anEnt(nmOf){var c={};AN_IT.forEach(function(it){c[it.k]={w:0,n:0}});c.atk={w:0,n:0};c.def={w:0,n:0};c.clu={w:0,n:0};return{c:c,sh:{},co:{},vn:0,boys:0,girls:0}}
function anCount(E,m,P,nm){var c=E.c,pair=nm===null;(m.g||"男子")=="女子"?E.girls++:E.boys++;
 P.forEach(function(x){
  var mine=pair?x.pl<2:(x.pl<2&&x.pn==nm),part=pair||(x.nm&&x.nm.slice(0,2).indexOf(nm)>=0);
  if(x.st==0&&part&&(pair||x.nm[x.sp]==nm)){c.sv.n++;if(x.wt==0)c.sv.w++}
  if(part){c.atk.n++;c.def.n++;var g=x.fin||(x.bp&&(x.bp[0]>=3||x.bp[1]>=3));if(g){c.clu.n++;if(x.wt==0)c.clu.w++}if(!(mine&&x.k=="e"))c.def.w++}
  if(mine&&(x.k=="w"||x.k=="e")){AN_IT.forEach(function(it){if(it.k=="sv"||(it.sh&&it.sh.indexOf(x.s)<0))return;c[it.k].n++;if(x.k=="w")c[it.k].w++});
   if(x.k=="w"){c.atk.w++;if(x.c){E.vn++;E.co[x.c]=(E.co[x.c]||0)+1;if(x.s)E.sh[x.s]=(E.sh[x.s]||0)+1}}}})}
/* 打ち分け度: コースとショットの散らばり（5種類を均等に使えば最大の1） */
function anSpread(o){var n=0,h=0;Object.keys(o).forEach(function(k){n+=o[k]});if(!n)return 0;Object.keys(o).forEach(function(k){var p=o[k]/n;h-=p*Math.log(p)});return Math.min(1,h/Math.log(5))}
function anPct(V,v){var b=0,e=0;V.forEach(function(x){if(Math.abs(x-v)<1e-12)e++;else if(x<v)b++});return(b+e/2)/V.length}
function anLetter(q){return q>=0.9-1e-9?"S":q>=0.7-1e-9?"A":q>=0.3-1e-9?"B":q>0.1+1e-9?"C":"D"}
function anRanks(kind,pair){kind=pair?"d":(kind||anKF||anKind);var key=kind+(pair?"p":"");if(anC[key])return anC[key];
 var R={},memo={};
 anWith("",function(){var l=db.ms.filter(function(m){return anIsKind(m,kind)}),all=pair?anPairs(l):plist(l);
  Object.keys(all).forEach(function(k){var p=all[k],E=anEnt();
   p.r.forEach(function(q){var id=q.m.id+"/"+q.t,P=memo[id]||(memo[id]=persp(calc(q.m).pts,q.t));anCount(E,q.m,P,pair?null:(q.t?q.m.b:q.m.a)[q.i])});
   R[k]={g:E.girls>E.boys?"女子":"男子",c:E.c,vn:E.vn,var_:(anSpread(E.co)+anSpread(E.sh))/2,r:{},kind:kind,pair:!!pair}})});
 ["男子","女子"].forEach(function(g){var ks=Object.keys(R).filter(function(k){return R[k].g==g});
  var rank=function(itk,el,val){var V=el.map(val);el.forEach(function(k){R[k].r[itk].rank=anLetter(anPct(V,val(k)))})},
  smooth=function(ck){var tw=0,tn=0;ks.forEach(function(k){tw+=R[k].c[ck].w;tn+=R[k].c[ck].n});var base=tn?tw/tn:0;return function(k){var c=R[k].c[ck];return(c.w+AN_K*base)/(c.n+AN_K)}};
  AN_ALL.forEach(function(it){if(it.k=="tac")return;var el=[];
   ks.forEach(function(k){var c=R[k].c[it.k],o=R[k].r[it.k]={w:c.w,n:c.n,rank:null,why:""};if(c.n<it.min)o.why="データ不足（"+c.n+"/"+it.min+it.u+"）";else el.push(k)});
   if(el.length<AN_MINP)el.forEach(function(k){R[k].r[it.k].why="比較できる"+(pair?"ペア":"選手")+"が"+AN_MINP+(pair?"組":"人")+"未満"});else rank(it.k,el,smooth(it.k))});
  var el=[];ks.forEach(function(k){var x=R[k],c=x.c.clu,o=x.r.tac={w:c.w,n:c.n,vn:x.vn,spread:x.var_,rank:null,why:""};
   if(c.n<20)o.why="勝負どころ不足（"+c.n+"/20本）";else if(x.vn<AN_VMIN)o.why="コース入力した決定打が不足（"+x.vn+"/"+AN_VMIN+"本）";else el.push(k)});
  if(el.length<AN_MINP)el.forEach(function(k){R[k].r.tac.why="比較できる"+(pair?"ペア":"選手")+"が"+AN_MINP+(pair?"組":"人")+"未満"});
  else{var cl=smooth("clu"),A=el.map(cl),B=el.map(function(k){return R[k].var_}),mix={};el.forEach(function(k){mix[k]=(anPct(A,cl(k))+anPct(B,R[k].var_))/2});rank("tac",el,function(k){return mix[k]})}});
 return anC[key]=R}
function anTag(r){return r?'<b style="display:inline-block;min-width:20px;text-align:center;border-radius:5px;padding:0 4px;color:#fff;background:'+AN_COL[r]+'">'+r+"</b>":'<span style="display:inline-block;min-width:20px;text-align:center;border-radius:5px;border:1px solid var(--bd);color:var(--sub)">－</span>'}
function anBadges(k,pair){var R=anRanks(null,pair)[k];if(!R)return"";var row=function(L){return'<div class="small" style="display:flex;flex-wrap:wrap;gap:4px 8px;margin-top:5px">'+L.map(function(it){return'<span style="white-space:nowrap">'+it.s+" "+anTag(R.r[it.k].rank)+"</span>"}).join("")+"</div>"};return'<div data-anr="1">'+row(AN_IT)+row(AN_AB)+"</div>"}
function anBox(k,pair,kind){var R=anRanks(kind,pair)[k];if(!R)return"";
 var line=function(it){var o=R.r[it.k],v="";if(!o.rank)v=esc(o.why);else if(it.k=="sv")v="得点 "+pc(o.w,o.n);else if(it.k=="atk")v="決定 "+pc(o.w,o.n);else if(it.k=="def")v="ミスなし "+pc(o.w,o.n);else if(it.k=="tac")v="勝負どころ "+pc(o.w,o.n)+"・打ち分け "+Math.round(o.spread*100);else v="決定 "+pc(o.w,o.n);
  if(o.rank&&it.k!="tac")v+="（"+o.w+"/"+o.n+"）";return'<div class="br"><span style="flex:1">'+it.n+'</span><span class="small" style="margin-right:8px;text-align:right">'+v+"</span>"+anTag(o.rank)+"</div>"};
 return'<div class="card" style="margin:8px 0;padding:8px"><b>🏅 '+(R.pair?"ペアの":"")+'ランク</b> <span class="small">'+(R.kind=="s"?"シングルス":"ダブルス")+"・"+R.g+'の中で比較・S が最上位</span><div class="small" style="margin-top:6px"><b>攻撃・守り・駆け引き</b></div>'+AN_AB.map(line).join("")+'<div class="small" style="margin-top:6px"><b>プレー項目</b></div>'+AN_IT.map(line).join("")+
 '<details class="small" onclick="event.stopPropagation()"><summary>ランクの決め方</summary><div>全試合のデータから自動計算します。<br>攻撃＝出場したポイントのうち、自分（ペア）が決めた割合。守り＝出場したポイントのうち、自分（ペア）のミスで終わらなかった割合。駆け引き＝勝負どころ（どちらかが3ポイント以上の場面とファイナルゲーム）の得点率と、決定打のコース・ショットの打ち分けを半分ずつ。<br>サーブ＝サーブしたポイントの得点率。レシーブなど＝そのショットで終わったポイントのうち決めた割合（ストロークはトップ・ロブを含む）。<br>同じ性別・同じ種目で必要な本数に達した選手（ペア）を比べ、上位10%がS、次の20%がA、中央40%がB、次の20%がC、下位10%がDです。必要な本数: 攻撃・守り・総合30本、サーブ20本、駆け引きは勝負どころ20本とコース入力した決定打8本、そのほか8本。</div></details></div>'}
function anDeco(html){var t=document.createElement("div"),pl=null;t.innerHTML=html;[].forEach.call(t.querySelectorAll("div.card[data-k]"),function(e){e.insertAdjacentHTML("beforeend",anBadges(e.getAttribute("data-k")))});return t.innerHTML}
function anKindBar(){return'<div class="row" style="margin:0 0 8px">'+[["d","ダブルス成績"],["s","シングルス成績"]].map(function(x){return'<button class="'+(anKind==x[0]?"blk":"")+'" style="padding:10px" onclick="anKind=\''+x[0]+'\';anWho=\'\';spl=null;render()">'+x[1]+"</button>"}).join("")+"</div>"}

/* 選手一覧: 選手は種目に関係なく並べ、勝敗はダブルスのみ、詳しい成績は選んだ種目で表示 */
function anRec(p,k){var w=0,l=0;p.r.forEach(function(q){if(!anIsKind(q.m,k))return;var o=calc(q.m).over;if(o)o==q.t+1?w++:l++});return w+"勝"+l+"敗"}
var anPSO0=PSO;PSO=function(){return anPSO0.apply(this,arguments).map(function(o){if(!o.f)return o;var f=o.f,n={};Object.keys(o).forEach(function(k){n[k]=o[k]});n.f=function(p){var r=p.r.filter(function(q){return anIsKind(q.m,anKind)});if(!r.length)return null;return f({k:p.k,n:p.n,s:p.s,r:r})};return n})};
var anPP0=pallPts;pallPts=function(p){return anPP0({k:p.k,n:p.n,s:p.s,r:p.r.filter(function(q){return anIsKind(q.m,anKind)})})};
function anModeBar(){return'<div class="ch" style="margin:0 0 6px"><button class="'+(anPM?"":"on")+'" style="padding:8px 14px" onclick="anPM=false;render()">👤 個人</button><button class="'+(anPM?"on":"")+'" style="padding:8px 14px" onclick="anPM=true;render()">👥 ペア（ダブルス）</button></div>'}
function anPairHtml(){var l=anWith("d",function(){return L()}),o=anPairs(l),q=pq,ks=Object.keys(o).filter(function(k){var p=o[k];return(!psc||p.s==psc)&&(!q||(p.n+p.s).indexOf(q)>=0)}).sort(function(a,b){var A=o[a],B=o[b];return(A.s==OUR?0:1)-(B.s==OUR?0:1)||B.r.length-A.r.length||A.s.localeCompare(B.s,"ja")||A.n.localeCompare(B.n,"ja")});
 if(!ks.length)return'<div class="card small">該当するペアがいません。</div>';
 return ks.map(function(k){var p=o[k],on=anPK==k;return'<div class="card" style="cursor:pointer;margin-bottom:6px" data-p="'+esc(k)+'" onclick="anPK=anPK==this.dataset.p?null:this.dataset.p;fl()"><div class="rk"><div><b>'+esc(p.n)+'</b><div class="small">🏫 '+esc(p.s)+" ・ "+p.r.length+'試合</div></div><span class="big" style="font-size:18px">'+anRec(p,"d")+"</span></div>"+anBadges(k,true)+(on?piPairHtml(k)+anBox(k,true)+anWith("d",function(){var P=[];p.r.forEach(function(q){P=P.concat(persp(calc(q.m).pts,q.t))});return P.length?'<div onclick="event.stopPropagation()">'+detail(P,P.filter(function(x){return x.pl<2}))+"</div>":""}):"")+"</div>"}).join("")}
var anH0=plHtml;plHtml=function(){anC={};if(anPM)return anPairHtml();var self=this,args=arguments,all=plist(L()),t=document.createElement("div");t.innerHTML=anH0.apply(self,args);
 [].forEach.call(t.querySelectorAll("div.card[data-k]"),function(e){if(!e.querySelector(".rk"))return;var k=e.getAttribute("data-k"),p=all[k],big=e.querySelector(".rk .big");if(p&&big){var sub=big.querySelector("div");big.innerHTML='<div style="font-size:16px;white-space:nowrap">'+(anKind=="s"?"複 ":"")+anRec(p,"d")+"</div>";if(sub)big.appendChild(sub);var info=e.querySelector(".rk .small");if(info)info.textContent=info.textContent.replace(/\d+試合/,(anKind=="s"?"複":"")+p.r.filter(function(q){return anIsKind(q.m,"d")}).length+"試合")}e.insertAdjacentHTML("beforeend",anBadges(k))});return t.innerHTML};
var anVP0=vPl;vPl=function(){var h=anVP0.apply(this,arguments);return anModeBar()+h};
var anS0=schPl;schPl=function(){anC={};return anDeco(anS0.apply(this,arguments))};
var anD0=plDetail;plDetail=function(k,l){var self=this;if(typeof SHARE!="undefined"&&SHARE)return anD0.call(self,k,l);
 var kind=anKF||anKind;return anWith(kind,function(){var src=(l||anWith("",function(){return L()})).filter(function(m){return anIsKind(m,kind)}),h=anD0.call(self,k,src),lab=kind=="s"?"シングルス":"ダブルス";
  if(!h)return'<div class="card small" style="margin:0 0 9px;border-color:var(--ac)">'+lab+"の試合はまだありません。上の「ダブルス成績／シングルス成績」で切り替えられます。</div>";
  var pairs="";if(kind=="d"){var o=anPairs(db.ms.filter(function(m){return!m.sg})),nm=k.slice(k.indexOf("|")+1),sch=k.slice(0,k.indexOf("|")),ks=Object.keys(o).filter(function(x){return o[x].s==sch&&o[x].n.split("・").indexOf(nm)>=0}).sort(function(a,b){return o[b].r.length-o[a].r.length});
   if(ks.length)pairs='<details class="card" style="margin:8px 0;padding:8px" onclick="event.stopPropagation()"><summary><b>👥 組んだペアのランク（'+ks.length+"組）</b></summary>"+ks.map(function(x){return'<div style="border-top:1px solid var(--bd);padding:6px 0"><b>'+esc(o[x].n)+'</b> <span class="small">'+anRec(o[x],"d")+"</span>"+anBadges(x,true)+'<details style="margin-top:4px"><summary class="small">🧾 どんなペア？</summary>'+piPairHtml(x)+"</details></div>"}).join("")+"</details>"}
  return h.replace("</span>",'</span>'+piHtml(k,kind)+'<div class="small"><b>'+lab+"の成績</b></div>"+anBox(k,false,kind)+pairs)})};
if(typeof drawPlayer=="function"){var anDP0=drawPlayer;drawPlayer=function(){var s=this,a=arguments;return anWith(anKind,function(){return anDP0.apply(s,a)})}}

/* 成績の画面には種目の切り替えを出し、選んだ種目だけで集計する */
var anGB0=gbar;gbar=function(){var k=TBK(),h=anGB0.apply(this,arguments);if(k=="al")return"";return(["rk","st","pl","sc","as"].indexOf(k)>=0?anKindBar():"")+h};
var anVR0=vRank;vRank=function(){var s=this,a=arguments;return anWith(anKind,function(){return anVR0.apply(s,a)})};
var anVS0=vStat;vStat=function(){var s=this,a=arguments;return anWith(anKind,function(){return anVS0.apply(s,a)})};

/* ---- チーム区分 ---- */
function anGuess(n){n=String(n||"");
 if(/高専|高等専門/.test(n))return"高校";
 if(/大学|大$/.test(n))return"大学";
 if(/中学|中等|中$/.test(n))return"中学校";
 if(/高校|高等学校|高$/.test(n))return"高校";
 if(/クラブ|倶楽部|club|クラ$|ジュニア|STC|協会|連盟/i.test(n))return"クラブチーム";
 if(/株式会社|（株）|\(株\)|㈱|実業団|製作所|銀行|NTT/i.test(n))return"実業団";
 return"未分類"}
function anCatOf(n){return(db.tc&&db.tc[n])||anGuess(n)}
function anSendTc(){if(!anDirty||!DB||ready<2)return;anDirty=false;DB.collection("cfg").doc("tc").set({j:JSON.stringify(db.tc||{})}).catch(function(){anDirty=true;txt("⚠ 同期エラー")})}
function anSetCat(el){if(window.CTX&&CTX.ro)return;var n=el.getAttribute("data-n");db.tc=db.tc||{};if(el.value)db.tc[n]=el.value;else delete db.tc[n];anDirty=true;sv();anSendTc();render()}
var anF0=flush;flush=function(){anF0.apply(this,arguments);anSendTc()};
if(typeof cloudDB=="function"){var anCD0=cloudDB;cloudDB=function(){var d=anCD0.apply(this,arguments);d.collection("cfg").onSnapshot(function(sn){sn.docChanges().forEach(function(c){if(c.doc.id!="tc"||anDirty)return;var j=(c.doc.data()||{}).j;if(!j||j==JSON.stringify(db.tc||{}))return;try{db.tc=JSON.parse(j);lsv();render()}catch(e){}})},function(){});return d}}

/* ---- 成績の集計 ---- */
function anAdd(o,key,q){var c=calc(q.m);if(!c.over)return;var x=o[key]=o[key]||{n:0,w:0,pw:0,pt:0};x.n++;if(c.over==q.t+1)x.w++;c.pts.forEach(function(p){x.pt++;if(p.wt==q.t)x.pw++})}
function anOpp(q){var m=q.m;return{school:q.t?SA(m):m.sb,names:(q.t?m.a:m.b).map(function(n,i){return{n:n,k:AL(PSc(m,(q.t?0:2)+i)+"|"+n)}}).filter(function(x){return String(x.n||"").trim()&&!/未入力/.test(x.n)})}}
function anJudge(x){if(x.n<AN_MINM)return['データ少',"var(--sub)"];var r=x.w/x.n;return r>=0.6-1e-9?["◎ 得意","var(--a)"]:r<=0.4+1e-9?["▲ 苦手","var(--b)"]:["○ 互角","var(--tx)"]}
function anRows(o,lab){var ks=Object.keys(o).sort(function(a,b){return o[b].n-o[a].n||o[b].w/o[b].n-o[a].w/o[a].n});
 if(!ks.length)return'<div class="small">該当する試合がありません。</div>';
 return ks.map(function(k){var x=o[k],j=anJudge(x);return'<div class="br" style="align-items:center;gap:8px"><span style="flex:1;min-width:0">'+esc(lab?lab(k):k)+'<div class="small">'+x.w+"勝"+(x.n-x.w)+"敗（勝率"+pc(x.w,x.n)+"）"+(x.pt?"・ポイント取得"+pc(x.pw,x.pt):"")+'</div></span><b style="white-space:nowrap;color:'+j[1]+'">'+j[0]+"</b></div>"}).join("")}
function anPick(o,good){return Object.keys(o).filter(function(k){var x=o[k];if(x.n<AN_MINM)return false;var r=x.w/x.n;return good?r>=0.6-1e-9:r<=0.4+1e-9}).sort(function(a,b){var d=o[b].w/o[b].n-o[a].w/o[a].n;return(good?d:-d)||o[b].n-o[a].n}).slice(0,5)}
function anTop(o,title){var f=function(good,head,col){var ks=anPick(o,good);return'<div style="margin-top:6px"><b style="color:var(--'+col+')">'+head+"</b>"+(ks.length?ks.map(function(k){var x=o[k];return'<div class="small" style="font-size:13px">・'+esc(k)+"　"+x.w+"勝"+(x.n-x.w)+"敗</div>"}).join(""):'<div class="small">まだありません</div>')+"</div>"};
 return'<div class="card"><b>'+title+'</b> <span class="small">（'+AN_MINM+"試合以上で判定）</span>"+f(true,"◎ 相性が良い・得意","a")+f(false,"▲ 相性が悪い・苦手","b")+"</div>"}

/* ---- 相性タブ ---- */
function anOwn(){var o=plist(db.ms.filter(GF));return Object.keys(o).filter(function(k){return o[k].s==OUR}).sort(function(a,b){return fkey(o[a].s,o[a].n).localeCompare(fkey(o[b].s,o[b].n),"ja")}).map(function(k){return o[k]})}
function vAisho(){return anWith(anKind,anAisho)}
function anAisho(){anC={};var PM=pbMap(),own=anOwn(),me=own.filter(function(p){return p.k==anWho})[0],
 list=me?me.r:db.ms.filter(function(m){return GF(m)&&MN(m)}).map(function(m){return{m:m,t:0}}),
 mine=me?me.s:OUR,T={},C={},P={},PR={},Y={},H={},R=anRanks(anKind),total=0;
 list.forEach(function(q){var op=anOpp(q);if(!op.school||op.school==mine||op.school==OUR||!calc(q.m).over)return;total++;
  anAdd(T,op.school,q);anAdd(C,anCatOf(op.school),q);
  op.names.forEach(function(x){anAdd(P,x.n+"（"+op.school+"）",q)});
  if(op.names.length>1)anAdd(PR,pbOrder(PM,op.names.map(function(x){return x.n})).join("・")+"（"+op.school+"）",q);
  var hs={},ys={};op.names.forEach(function(x){var i=x.k.indexOf("|"),hand=PF(x.k.slice(0,i),x.k.slice(i+1)).h;if(hand)hs[hand+"利きの選手がいる相手"]=1;
   var r=R[x.k];if(r)AN_ALL.forEach(function(it){var g=r.r[it.k].rank;if(g=="S"||g=="A")ys[it.n+"が強い（S・A）選手がいる相手"]=1})});
  Object.keys(hs).forEach(function(k){anAdd(H,k,q)});Object.keys(ys).forEach(function(k){anAdd(Y,k,q)});
 });
 var h='<div class="card"><b>🤝 相性・対戦成績</b><div class="small">全大会の勝敗が決まった試合から集計します。勝率60%以上＝◎得意、40%以下＝▲苦手。</div><select style="width:100%;margin-top:6px" onchange="anWho=this.value;render()"><option value="">チーム全体（'+esc(OUR)+"）</option>"+own.map(function(p){return'<option value="'+esc(p.k)+'"'+(me&&me.k==p.k?" selected":"")+">"+esc(p.n)+"</option>"}).join("")+'</select><div class="small" style="margin-top:4px">対象: '+total+"試合</div></div>";
 if(me)h+=anBox(me.k,false,anKind);
 if(!total)return h+'<div class="card small">他チームとの対戦データがまだありません。</div>';
 var sec=function(t,o,open){return'<details class="card"'+(open?" open":"")+'><summary><b>'+t+"</b></summary>"+anRows(o)+"</details>"};
 return h+anTop(T,"🏟 チームとの相性")+anTop(P,"🧑 相手選手との相性")+sec("🏟 チーム別の対戦成績",T,true)+sec("🏷 相手の区分別（中学校・高校など）",C,true)+sec("💪 相手の強みタイプ別",Y)+(Object.keys(H).length?sec("✋ 相手の利き手別",H):"")+sec("🧑 相手選手別",P)+(Object.keys(PR).length?sec("👥 相手ペア別",PR):"")}
var anTB0=TABL;TABL=function(e){var l=anTB0.apply(this,arguments);l.push(["🤝 相性",vAisho,"as"]);return l};

/* ---- 対戦チーム（区分の絞り込み・名前検索つき） ---- */
function anSchData(){var S={};db.ms.filter(function(m){return MN(m)&&GF(m)&&(!tf||m.ev==tf)}).forEach(function(m){var s=S[m.sb]=S[m.sb]||{n:0,w:0,l:[],last:0},o=calc(m).over;if(o){s.n++;if(o==1)s.w++}s.l.push(m);s.last=Math.max(s.last,m.d)});return S}
function anNorm(s){return String(s||"").replace(/[\s　]/g,"").toLowerCase()}
function anSchList(){return anWith(anKind,anSchBody)}
function anSchBody(){anC={};var S=anSchData(),q=anNorm(anQ),hit={},
 ks=Object.keys(S).filter(function(k){if(anCat&&anCatOf(k)!=anCat)return false;if(!q||anNorm(k).indexOf(q)>=0)return true;var f={};S[k].l.forEach(function(m){m.b.forEach(function(n){if(n&&anNorm(n).indexOf(q)>=0)f[n]=1})});hit[k]=Object.keys(f);return hit[k].length>0}).sort(function(a,b){var x=S[a],y=S[b];return ts=="w"?(y.n?y.w/y.n:-1)-(x.n?x.w/x.n:-1)||y.n-x.n:ts=="nm"?a.localeCompare(b,"ja"):ts=="new"?y.last-x.last:y.n-x.n});
 if(!ks.length)return'<div class="card small">該当する対戦チームがありません。</div>';
 return'<div class="small" style="margin-bottom:4px">'+ks.length+"チーム</div>"+ks.map(function(k){var s=S[k],r=s.n?s.w/s.n:0,j=anJudge(s),man=db.tc&&db.tc[k],ro=window.CTX&&CTX.ro,
  x='<div class="card" style="cursor:pointer" onclick="sch=sch==this.dataset.n?null:this.dataset.n;anSchFl()" data-n="'+esc(k)+'"><div class="rk"><div style="min-width:0"><b>🏟 '+esc(k)+'</b><div class="small">'+s.n+"試合 "+s.w+"勝"+(s.n-s.w)+'敗　<b style="color:'+j[1]+'">'+(s.n<AN_MINM?"データ少":r>=0.6-1e-9?"◎ 相性が良い":r<=0.4+1e-9?"▲ 相性が悪い":"○ 互角")+"</b></div>"+(hit[k]&&hit[k].length?'<div class="small">🔍 '+esc(hit[k].join("、"))+"</div>":"")+'</div><span class="big" style="color:var(--'+(r>=.5?"a":"b")+')">'+pc(s.w,s.n)+"</span></div>"+
  '<div onclick="event.stopPropagation()" style="margin-top:6px">'+(ro?'<span class="small">区分: '+esc(anCatOf(k))+"</span>":'<select style="margin:0;width:auto;max-width:100%" data-n="'+esc(k)+'" onchange="anSetCat(this)"><option value="">区分: 自動（'+anGuess(k)+"）</option>"+anTC.map(function(c){return'<option value="'+c+'"'+(man==c?" selected":"")+">区分: "+c+"</option>"}).join("")+"</select>")+"</div>";
  if(sch==k){var P=allP(s.l),ow=P.filter(function(p){return p.pl>=2&&p.k=="w"}),oe=P.filter(function(p){return p.pl>=2&&p.k=="e"}),o=[],t,by={},mp={};
   if(t=tp(ow,"s"))o.push("相手の決め球は「"+t[0]+"」("+t[1]+"回)");if(t=tp(ow,"c"))o.push("決めコースは「"+t[0]+"」が最多");if(t=tp(oe,"s"))o.push("ミスしやすいのは「"+t[0]+"」("+t[1]+"回)→攻めどころ");if(t=tp(oe,"m"))o.push("ミスの型は「"+t[0]+"」が多い");
   s.l.forEach(function(m){var b=by[m.ev]=by[m.ev]||{w:0,l:0,r:[]},c=calc(m);if(c.over)c.over==1?b.w++:b.l++;b.r.push(m);m.a.forEach(function(n,i){if(String(n||"").trim()&&!/未入力/.test(n)&&PSc(m,i)!=k)anAdd(mp,n,{m:m,t:0})})});
   x+='<ul style="margin:8px 0 0;padding-left:18px">'+(o.length?o:["詳細入力した試合がまだありません"]).map(function(z){return"<li>"+esc(z)+"</li>"}).join("")+"</ul>"+'<div onclick="event.stopPropagation()"><h3>🤝 自チーム選手ごとの相性</h3>'+anRows(mp)+"</div>"+dimB(ow.concat(oe),"s","相手ペア ショット別")+
   teamPlus(s.l)+resTable(s.l)+"<h3>🏆 大会ごとの対戦</h3>"+Object.keys(by).sort(function(a,b){return evDate(b)-evDate(a)}).map(function(id){var e=db.ev.find(function(z){return z.id==id}),b=by[id];return'<div class="card" style="margin:4px 0;padding:8px"><b>'+esc(e?e.name:"(不明)")+'</b> <span class="small">'+b.w+"勝"+b.l+"敗</span>"+b.r.map(function(m){var c=calc(m);return'<div class="small">'+esc(RL(m))+" "+GS(m,c,0)+"-"+GS(m,c,1)+" "+(c.over==1?"○":c.over?"●":"…")+" ／ "+esc(m.a.filter(Boolean).join("・"))+" vs "+esc(m.b.filter(Boolean).join("・"))+"</div>"}).join("")+"</div>"}).join("")+schPl(k,s.l)}
  return x+"</div>"}).join("")}
function anSchFl(){var e=document.getElementById("anlist");if(e)e.innerHTML=anSchList();else render()}
vSch=function(){return anWith(anKind,anSchView)};
function anSchView(){var cnt={},S=anSchData();Object.keys(S).forEach(function(k){var c=anCatOf(k);cnt[c]=(cnt[c]||0)+1});
 return'<input placeholder="🔍 チーム名・相手選手名で検索" value="'+esc(anQ)+'" oninput="anQ=this.value;anSchFl()" style="width:100%"><div class="ch" style="margin-bottom:6px">'+[""].concat(anTC).map(function(c){return'<button class="'+(anCat==c?"on":"")+'" style="padding:8px 10px" onclick="anCat=\''+c+'\';render()">'+(c?c+" "+(cnt[c]||0):"すべて "+Object.keys(S).length)+"</button>"}).join("")+'</div><div class="row" style="margin-bottom:8px">'+evSel(tf,"setTf")+'</div><div class="ch">'+[["n","試合数順"],["w","勝率順"],["new","最近対戦順"],["nm","名前順"]].map(function(x){return'<button class="'+(ts==x[0]?"on":"")+'" style="padding:8px 10px" onclick="ts=\''+x[0]+'\';render()">'+x[1]+"</button>"}).join("")+'</div><div id="anlist">'+anSchList()+"</div>"}

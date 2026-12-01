/* ---- v20: 選手ランク（S〜D）／対戦チームの区分・検索／相性分析 ----
   db.tc[チーム名] = 区分（手動で選んだときだけ保存。未設定はチーム名から自動判定）
   ランクは保存せず、毎回すべての試合データから計算する。 */
var anTC=["中学校","高校","大学","クラブチーム","実業団","未分類"],
 AN_IT=[{k:"sv",n:"サーブ",s:"サ",min:20,u:"本"},
  {k:"rv",n:"レシーブ",s:"レ",min:20,u:"本"},
  {k:"st",n:"ストローク",s:"ス",min:8,u:"打",sh:["ストローク","トップ","ロブ"]},
  {k:"vo",n:"ボレー",s:"ボ",min:8,u:"打",sh:["ボレー"]},
  {k:"sm",n:"スマッシュ",s:"スマ",min:8,u:"打",sh:["スマッシュ"]},
  {k:"all",n:"総合",s:"総",min:30,u:"打"}],
 AN_AB=[{k:"atk",n:"攻撃",s:"攻",min:30,u:"本"},{k:"def",n:"守り",s:"守",min:30,u:"本"},{k:"tac",n:"駆け引き",s:"駆",min:20,u:"本"},{k:"exp",n:"爆発力",s:"爆",min:20,u:"本"}],
 AN_ALL=AN_IT.concat(AN_AB),AN_VMIN=8,AN_EMIN=8,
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
/* 各項目の評価の中身: [数える欄, 重み, 基準の下限, 基準の上限, 表示名]
   下限以下=0点・上限以上=100点（基準評価）。ペアの評価では「本人」の欄もペアの値になる。 */
function anParts(itk,pair){var own=pair?[.15,.5]:[.03,.3],d=function(k,w,r,l){return{k:k,w:w,lo:r[0],hi:r[1],l:l}},who=pair?"ペア":"本人";
 if(itk=="sv")return[d("sv1",.5,[.45,.85],"1st入"),d("svo",.25,own,who+"決定"),d("svp",.25,[.15,.5],"ペア決定")].filter(function(p){return!(pair&&p.k=="svo")}).map(function(p){if(pair&&p.k=="svp")p.w=.5;return p});
 if(itk=="rv")return pair?[d("rvp",1,[.15,.5],"ペア決定")]:[d("rvo",.5,own,"本人決定"),d("rvp",.5,[.15,.5],"ペア決定")];
 if(itk=="atk")return[d("atk",1,pair?[.15,.5]:[.05,.3],"決定")];
 if(itk=="def")return[d("def",1,pair?[.45,.85]:[.65,.95],"ミスなし")];
 if(itk=="st")return[d("st",1,[.25,.7],"決定")];
 if(itk=="vo")return[d("vo",1,[.35,.85],"決定")];
 if(itk=="sm")return[d("sm",1,[.45,.9],"決定")];
 if(itk=="all")return[d("all",1,[.3,.7],"決定")];
 if(itk=="tac")return[d("clu",.5,[.35,.65],"勝負どころ"),d("spr",.5,[.3,.85],"打ち分け")];
 var o=[];[["cb","逆転"],["bg","大一番"],["up","格上"]].forEach(function(x){o.push(d(x[0]+"w",1,[.3,.65],x[1]+"得点"),d(x[0]+"o",1,pair?[.15,.5]:[.05,.3],x[1]+"決定"))});return o}
function anEnt(){var c={};["sv1","svo","svp","rvo","rvp","st","vo","sm","all","atk","def","clu","cbw","cbo","bgw","bgo","upw","upo"].forEach(function(k){c[k]={w:0,n:0}});return{c:c,sh:{},co:{},vn:0,boys:0,girls:0}}
/* レシーブする人: ペアの2人が1本ずつ交互。通常は後衛（左側に入力した選手）が1本目。
   「レシーブ」で終わった記録があれば、その順番に合わせる。戻り値は1本目を受ける枠(0/1) */
function anRecvFirst(P){var v=0;P.forEach(function(x){if(x.st==1&&x.s=="レシーブ"&&x.pl<2&&x.bp)v+=x.pl==(x.bp[0]+x.bp[1])%2?1:-1});return v<0?1:0}
/* 大一番: 準々決勝から先の試合と、ファイナルゲーム */
function anBig(m,x){return!!x.fin||/準々|準決|決勝/.test(String(m.rd||""))}
function anCount(E,m,P,nm,upset){var c=E.c,pair=nm===null,first=anRecvFirst(P),add=function(k,w){c[k].n++;if(w)c[k].w++};(m.g||"男子")=="女子"?E.girls++:E.boys++;
 P.forEach(function(x){
  var mine=pair?x.pl<2:(x.pl<2&&x.pn==nm),part=pair||(x.nm&&x.nm.slice(0,2).indexOf(nm)>=0),own=mine&&x.k=="w",both=x.pl<2&&x.k=="w";
  if(x.st==0&&part&&(pair||x.nm[x.sp]==nm)){add("sv1",x.f!=0);add("svo",own);add("svp",both)}
  if(x.st==1&&part&&x.bp){var slot=m.sg?0:(x.bp[0]+x.bp[1]+first)%2;if(pair||x.nm[slot]==nm){add("rvo",own);add("rvp",both)}}
  if(part){add("atk",false);add("def",!(mine&&x.k=="e"));if(x.fin||(x.bp&&(x.bp[0]>=3||x.bp[1]>=3)))add("clu",x.wt==0);
   [["cb",!!(x.bg&&x.bg[0]<x.bg[1])],["bg",anBig(m,x)],["up",!!upset]].forEach(function(s){if(s[1]){add(s[0]+"w",x.wt==0);add(s[0]+"o",own)}})}
  if(mine&&(x.k=="w"||x.k=="e")){AN_IT.forEach(function(it){if(it.k=="sv"||it.k=="rv"||(it.sh&&it.sh.indexOf(x.s)<0))return;add(it.k,x.k=="w")});
   if(x.k=="w"){c.atk.w++;if(x.c){E.vn++;E.co[x.c]=(E.co[x.c]||0)+1;if(x.s)E.sh[x.s]=(E.sh[x.s]||0)+1}}}})}
/* 打ち分け度: コースとショットの散らばり（5種類を均等に使えば最大の1） */
function anSpread(o){var n=0,h=0;Object.keys(o).forEach(function(k){n+=o[k]});if(!n)return 0;Object.keys(o).forEach(function(k){var p=o[k]/n;h-=p*Math.log(p)});return Math.min(1,h/Math.log(5))}
function anPct(V,v){var b=0,e=0;V.forEach(function(x){if(Math.abs(x-v)<1e-12)e++;else if(x<v)b++});return(b+e/2)/V.length}
function anLetter(q){return q>=0.85-1e-9?"S":q>=0.65-1e-9?"A":q>=0.35-1e-9?"B":q>=0.15-1e-9?"C":"D"}
/* 格上の判定用: 選手ごとの勝敗。その試合を除いた勝率で比べ、相手の平均が15ポイント以上高ければ格上 */
function anSideKeys(m,t){return((t?m.b:m.a)||[]).map(function(n,i){return String(n||"").trim()&&!/未入力/.test(n)?AL(PSc(m,t*2+i)+"|"+n):null}).filter(Boolean)}
function anRecords(l){var o={};l.forEach(function(m){var w=calc(m).over;if(!w)return;[0,1].forEach(function(t){anSideKeys(m,t).forEach(function(k){var x=o[k]=o[k]||[0,0];x[0]++;if(w==t+1)x[1]++})})});return o}
function anIsUpset(rec,m,t){var w=calc(m).over;
 var side=function(s){var a=anSideKeys(m,s).map(function(k){var x=rec[k]||[0,0],n=x[0]-(w?1:0),won=x[1]-(w==s+1?1:0);return{n:n,v:(won+1)/(n+2)}});if(!a.length)return null;return{n:Math.min.apply(0,a.map(function(q){return q.n})),v:a.reduce(function(p,q){return p+q.v},0)/a.length}};
 var me=side(t),op=side(1-t);return!!(me&&op&&op.n>=2&&op.v-me.v>=0.15-1e-9)}
function anRanks(kind,pair){kind=pair?"d":(kind||anKF||anKind);var key=kind+(pair?"p":"");if(anC[key])return anC[key];
 var R={},memo={};
 anWith("",function(){var l=db.ms.filter(function(m){return anIsKind(m,kind)}),all=pair?anPairs(l):plist(l),rec=anRecords(l);
  Object.keys(all).forEach(function(k){var p=all[k],E=anEnt();
   p.r.forEach(function(q){var id=q.m.id+"/"+q.t,P=memo[id]||(memo[id]=persp(calc(q.m).pts,q.t));anCount(E,q.m,P,pair?null:(q.t?q.m.b:q.m.a)[q.i],anIsUpset(rec,q.m,q.t))});
   E.c.spr={w:(anSpread(E.co)+anSpread(E.sh))/2,n:1};
   R[k]={g:E.girls>E.boys?"女子":"男子",c:E.c,vn:E.vn,r:{},kind:kind,pair:!!pair}})});
 ["男子","女子"].forEach(function(g){var ks=Object.keys(R).filter(function(k){return R[k].g==g});
  AN_ALL.forEach(function(it){var parts=anParts(it.k,pair),el=[];
   /* その項目で使える欄 */
   var use=function(k){var c=R[k].c;return parts.filter(function(p){return it.k=="exp"?c[p.k].n>=AN_EMIN:c[p.k].n>0})};
   ks.forEach(function(k){var c=R[k].c,o=R[k].r[it.k]={rank:null,why:"",abs:null,rel:null,peers:0},n=c[parts[0].k].n;
    if(it.k=="exp"){n=["cbw","bgw","upw"].reduce(function(a,q){return a+(c[q].n>=AN_EMIN?c[q].n:0)},0);if(n<it.min)o.why="大事な場面のデータ不足（"+n+"/"+it.min+it.u+"）"}
    else if(it.k=="tac"){if(n<it.min)o.why="勝負どころ不足（"+n+"/"+it.min+"本）";else if(R[k].vn<AN_VMIN)o.why="コース入力した決定打が不足（"+R[k].vn+"/"+AN_VMIN+"本）"}
    else if(n<it.min)o.why="データ不足（"+n+"/"+it.min+it.u+"）";
    o.n=n;if(!o.why)el.push(k)});
   /* 比較用: 欄ごとの平均に少し寄せた値（本数が少ないほど平均に近づく） */
   var sm={};parts.forEach(function(p){var tw=0,tn=0;ks.forEach(function(k){tw+=R[k].c[p.k].w;tn+=R[k].c[p.k].n});var base=tn?tw/tn:0;sm[p.k]=function(k){var c=R[k].c[p.k];return p.k=="spr"?c.w:(c.w+AN_K*base)/(c.n+AN_K)}});
   el.forEach(function(k){var o=R[k].r[it.k],c=R[k].c,aw=0,a=0,rw=0,r=0;
    o.parts=use(k).map(function(p){var q=c[p.k],v=q.w/q.n;a+=p.w*Math.max(0,Math.min(1,(v-p.lo)/(p.hi-p.lo)));aw+=p.w;
     if(el.length>=AN_MINP){var V=el.filter(function(z){return use(z).some(function(y){return y.k==p.k})}).map(sm[p.k]);if(V.length>=AN_MINP){r+=p.w*anPct(V,sm[p.k](k));rw+=p.w}}
     return{k:p.k,l:p.l,w:q.w,n:q.n}});
    if(!aw){o.why="データ不足";return}
    var abs=a/aw,rel=rw?r/rw:null;o.peers=el.length;o.abs=anLetter(abs);if(rel!=null)o.rel=anLetter(rel);o.rank=anLetter(rel!=null?(abs+rel)/2:abs)})})});
 return anC[key]=R}
function anTag(r){return r?'<b style="display:inline-block;min-width:20px;text-align:center;border-radius:5px;padding:0 4px;color:#fff;background:'+AN_COL[r]+'">'+r+"</b>":'<span style="display:inline-block;min-width:20px;text-align:center;border-radius:5px;border:1px solid var(--bd);color:var(--sub)">－</span>'}
function anBadges(k,pair){var R=anRanks(null,pair)[k];if(!R)return"";var row=function(L){return'<div class="small" style="display:flex;flex-wrap:wrap;gap:4px 8px;margin-top:5px">'+L.map(function(it){return'<span style="white-space:nowrap">'+it.s+" "+anTag(R.r[it.k].rank)+"</span>"}).join("")+"</div>"};return'<div data-anr="1">'+row(AN_IT)+row(AN_AB)+"</div>"}
function anBox(k,pair,kind){var R=anRanks(kind,pair)[k];if(!R)return"";
 var line=function(it){var o=R.r[it.k],v="",s="";
  if(!o.rank)v=esc(o.why);else{v=o.parts.map(function(p){return p.l+" "+(p.k=="spr"?Math.round(p.w*100):pc(p.w,p.n))}).join("・")+(it.k=="exp"?"":"（"+o.n+"本）");
   s="基準 "+o.abs+(o.rel?" ／ 他の"+(R.pair?"ペア":"選手")+"と比較 "+o.rel+"（"+o.peers+(R.pair?"組":"人")+"中）":" ／ 比較は"+AN_MINP+(R.pair?"組":"人")+"そろうと追加（現在"+o.peers+"）")}
  return'<div class="br" data-it="'+it.k+'" style="align-items:flex-start"><span style="flex:1;min-width:0">'+it.n+'<div class="small">'+v+(s?"<br>"+s:"")+"</div></span>"+anTag(o.rank)+"</div>"};
 return'<div class="card" style="margin:8px 0;padding:8px"><b>🏅 '+(R.pair?"ペアの":"")+'ランク</b> <span class="small">'+(R.kind=="s"?"シングルス":"ダブルス")+"・"+R.g+'・S が最上位</span><div class="small" style="margin-top:6px"><b>攻撃・守り・駆け引き・爆発力</b></div>'+AN_AB.map(line).join("")+'<div class="small" style="margin-top:6px"><b>プレー項目</b></div>'+AN_IT.map(line).join("")+
 '<details class="small" onclick="event.stopPropagation()"><summary>ランクの決め方</summary><div>全試合のデータから自動計算します。<br>'+
 '<b>サーブ</b>＝1stサーブの入る確率（半分）と、サーブした時の本人の決定率・ペアの決定率（4分の1ずつ）。<br>'+
 '<b>レシーブ</b>＝レシーブした時の本人の決定率とペアの決定率（半分ずつ）。レシーブする人は2人が1本ずつ交互で、通常は後衛が1本目として数えます（「レシーブ」で終わった記録があれば、その順番に合わせます）。<br>'+
 '<b>爆発力</b>＝逆転が必要な場面（ゲームカウントで負けている）・大一番（準々決勝から先とファイナルゲーム）・格上相手（ほかの試合の勝率が15ポイント以上高い相手）の、ペアの得点率と本人の決定率。'+AN_EMIN+'本以上ある場面を使います。<br>'+
 '<b>攻撃</b>＝出場したポイントのうち決めた割合。<b>守り</b>＝自分のミスで終わらなかった割合。<b>駆け引き</b>＝勝負どころの得点率と、決定打の打ち分け（半分ずつ）。ストロークなど＝そのショットで終わったポイントのうち決めた割合。<br>'+
 'ペアの評価では「本人」の値もペアの値で計算します。<br>'+
 '<b>評価のしかた</b>: 本数がそろうと、まず目安の値と比べた「基準」評価が付きます。同じ性別・種目で'+AN_MINP+(R.pair?"組":"人")+'以上そろうと、入力されている他の'+(R.pair?"ペア":"選手")+'との「比較」評価を半分加えて決めます。<br>必要な本数: 攻撃・守り・総合30本、サーブ・レシーブ・爆発力20本、駆け引きは勝負どころ20本とコース入力した決定打8本、そのほか8本。</div></details></div>'}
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

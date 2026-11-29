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
 AN_MINP=5,AN_K=5,AN_MINM=3,AN_COL={S:"#c99700",A:"#d9534f",B:"#3f8a45",C:"#3b73b9",D:"#777"},
 anC=null,anQ="",anCat="",anWho="",anDirty=false;

/* 名前が空の枠（シングルスの2人目）は選手として数えない */
var anPl0=plist;plist=function(l){var o=anPl0(l);Object.keys(o).forEach(function(k){if(!String(o[k].n||"").trim())delete o[k]});return o};

/* ---- ランク ---- */
function anRanks(){if(anC)return anC;var all=plist(db.ms),R={},memo={};
 Object.keys(all).forEach(function(k){var p=all[k],c={},boys=0,girls=0;AN_IT.forEach(function(it){c[it.k]={w:0,n:0}});
  p.r.forEach(function(q){var m=q.m,id=m.id+"/"+q.t,P=memo[id]||(memo[id]=persp(calc(m).pts,q.t)),nm=(q.t?m.b:m.a)[q.i];
   (m.g||"男子")=="女子"?girls++:boys++;
   P.forEach(function(x){
    if(x.st==0&&x.nm&&x.nm.slice(0,2).indexOf(nm)>=0&&x.nm[x.sp]==nm){c.sv.n++;if(x.wt==0)c.sv.w++}
    if(x.pl<2&&x.pn==nm&&(x.k=="w"||x.k=="e"))AN_IT.forEach(function(it){if(it.k=="sv"||(it.sh&&it.sh.indexOf(x.s)<0))return;c[it.k].n++;if(x.k=="w")c[it.k].w++})})});
  R[k]={g:girls>boys?"女子":"男子",c:c,r:{}}});
 ["男子","女子"].forEach(function(g){var ks=Object.keys(R).filter(function(k){return R[k].g==g});
  AN_IT.forEach(function(it){var tw=0,tn=0;ks.forEach(function(k){tw+=R[k].c[it.k].w;tn+=R[k].c[it.k].n});var base=tn?tw/tn:0,
   el=ks.filter(function(k){return R[k].c[it.k].n>=it.min}),
   sc=function(k){var c=R[k].c[it.k];return(c.w+AN_K*base)/(c.n+AN_K)},V=el.map(sc);
   ks.forEach(function(k){var c=R[k].c[it.k],o={w:c.w,n:c.n,rank:null,why:""};
    if(c.n<it.min)o.why="データ不足（"+c.n+"/"+it.min+it.u+"）";
    else if(el.length<AN_MINP)o.why="比較できる選手が"+AN_MINP+"人未満";
    else{var v=sc(k),b=0,e=0;V.forEach(function(x){if(Math.abs(x-v)<1e-12)e++;else if(x<v)b++});var q=(b+e/2)/V.length;
     o.rank=q>=0.9-1e-9?"S":q>=0.7-1e-9?"A":q>=0.3-1e-9?"B":q>0.1+1e-9?"C":"D"}
    R[k].r[it.k]=o})})});
 return anC=R}
function anTag(r){return r?'<b style="display:inline-block;min-width:20px;text-align:center;border-radius:5px;padding:0 4px;color:#fff;background:'+AN_COL[r]+'">'+r+"</b>":'<span style="display:inline-block;min-width:20px;text-align:center;border-radius:5px;border:1px solid var(--bd);color:var(--sub)">－</span>'}
function anBadges(k){var R=anRanks()[k];if(!R)return"";return'<div class="small" data-anr="1" style="display:flex;flex-wrap:wrap;gap:4px 8px;margin-top:5px">'+AN_IT.map(function(it){return'<span style="white-space:nowrap">'+it.s+" "+anTag(R.r[it.k].rank)+"</span>"}).join("")+"</div>"}
function anBox(k){var R=anRanks()[k];if(!R)return"";return'<div class="card" style="margin:8px 0;padding:8px"><b>🏅 項目別ランク</b> <span class="small">S が最上位・'+R.g+"の中で比較</span>"+AN_IT.map(function(it){var o=R.r[it.k];return'<div class="br"><span style="flex:1">'+it.n+"</span>"+'<span class="small" style="margin-right:8px">'+(o.rank?(it.k=="sv"?"得点 ":"決定 ")+pc(o.w,o.n)+"（"+o.w+"/"+o.n+"）":esc(o.why))+"</span>"+anTag(o.rank)+"</div>"}).join("")+
 '<details class="small" onclick="event.stopPropagation()"><summary>ランクの決め方</summary><div>全試合のデータから自動計算します。サーブ＝サーブしたポイントの得点率。ほかの項目＝そのショットで終わったポイントのうち「決めた」割合（ストロークはトップ・ロブを含む）。同じ性別で必要な本数に達した選手を比べ、上位10%がS、次の20%がA、中央40%がB、次の20%がC、下位10%がDです。本数が少ない選手の数値は平均に近づけて判定します。必要な本数: サーブ20本、総合30打、そのほか8打。</div></details></div>'}
function anDeco(html){var t=document.createElement("div");t.innerHTML=html;[].forEach.call(t.querySelectorAll("div.card[data-k]"),function(e){e.insertAdjacentHTML("beforeend",anBadges(e.getAttribute("data-k")))});return t.innerHTML}
var anH0=plHtml;plHtml=function(){anC=null;return anDeco(anH0.apply(this,arguments))};
var anS0=schPl;schPl=function(){return anDeco(anS0.apply(this,arguments))};
var anD0=plDetail;plDetail=function(k,l){var h=anD0.apply(this,arguments);if(!h||(typeof SHARE!="undefined"&&SHARE))return h;return h.replace("</span>","</span>"+anBox(k))};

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
function vAisho(){anC=null;var own=anOwn(),me=own.filter(function(p){return p.k==anWho})[0],
 list=me?me.r:db.ms.filter(function(m){return GF(m)&&MN(m)}).map(function(m){return{m:m,t:0}}),
 mine=me?me.s:OUR,T={},C={},P={},PR={},Y={},H={},F={},R=anRanks(),total=0;
 list.forEach(function(q){var op=anOpp(q);if(!op.school||op.school==mine||op.school==OUR||!calc(q.m).over)return;total++;
  anAdd(T,op.school,q);anAdd(C,anCatOf(op.school),q);
  op.names.forEach(function(x){anAdd(P,x.n+"（"+op.school+"）",q)});
  if(op.names.length>1)anAdd(PR,op.names.map(function(x){return x.n}).join("・")+"（"+op.school+"）",q);
  var hs={},ys={};op.names.forEach(function(x){var i=x.k.indexOf("|"),hand=PF(x.k.slice(0,i),x.k.slice(i+1)).h;if(hand)hs[hand+"利きの選手がいる相手"]=1;
   var r=R[x.k];if(r)AN_IT.forEach(function(it){var g=r.r[it.k].rank;if(g=="S"||g=="A")ys[it.n+"が強い（S・A）選手がいる相手"]=1})});
  Object.keys(hs).forEach(function(k){anAdd(H,k,q)});Object.keys(ys).forEach(function(k){anAdd(Y,k,q)});
  anAdd(F,q.m.sg?"シングルス":"ダブルス",q)});
 var h='<div class="card"><b>🤝 相性・対戦成績</b><div class="small">全大会の勝敗が決まった試合から集計します。勝率60%以上＝◎得意、40%以下＝▲苦手。</div><select style="width:100%;margin-top:6px" onchange="anWho=this.value;render()"><option value="">チーム全体（'+esc(OUR)+"）</option>"+own.map(function(p){return'<option value="'+esc(p.k)+'"'+(me&&me.k==p.k?" selected":"")+">"+esc(p.n)+"</option>"}).join("")+'</select><div class="small" style="margin-top:4px">対象: '+total+"試合</div></div>";
 if(me)h+=anBox(me.k);
 if(!total)return h+'<div class="card small">他チームとの対戦データがまだありません。</div>';
 var sec=function(t,o,open){return'<details class="card"'+(open?" open":"")+'><summary><b>'+t+"</b></summary>"+anRows(o)+"</details>"};
 return h+anTop(T,"🏟 チームとの相性")+anTop(P,"🧑 相手選手との相性")+sec("🏟 チーム別の対戦成績",T,true)+sec("🏷 相手の区分別（中学校・高校など）",C,true)+sec("💪 相手の強みタイプ別",Y)+(Object.keys(H).length?sec("✋ 相手の利き手別",H):"")+sec("🧑 相手選手別",P)+(Object.keys(PR).length?sec("👥 相手ペア別",PR):"")+sec("🎾 ダブルス／シングルス別",F)}
var anTB0=TABL;TABL=function(e){var l=anTB0.apply(this,arguments);l.push(["🤝 相性",vAisho,"as"]);return l};

/* ---- 対戦チーム（区分の絞り込み・名前検索つき） ---- */
function anSchData(){var S={};db.ms.filter(function(m){return MN(m)&&GF(m)&&(!tf||m.ev==tf)}).forEach(function(m){var s=S[m.sb]=S[m.sb]||{n:0,w:0,l:[],last:0},o=calc(m).over;if(o){s.n++;if(o==1)s.w++}s.l.push(m);s.last=Math.max(s.last,m.d)});return S}
function anNorm(s){return String(s||"").replace(/[\s　]/g,"").toLowerCase()}
function anSchList(){anC=null;var S=anSchData(),q=anNorm(anQ),hit={},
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
vSch=function(){var cnt={},S=anSchData();Object.keys(S).forEach(function(k){var c=anCatOf(k);cnt[c]=(cnt[c]||0)+1});
 return'<input placeholder="🔍 チーム名・相手選手名で検索" value="'+esc(anQ)+'" oninput="anQ=this.value;anSchFl()" style="width:100%"><div class="ch" style="margin-bottom:6px">'+[""].concat(anTC).map(function(c){return'<button class="'+(anCat==c?"on":"")+'" style="padding:8px 10px" onclick="anCat=\''+c+'\';render()">'+(c?c+" "+(cnt[c]||0):"すべて "+Object.keys(S).length)+"</button>"}).join("")+'</div><div class="row" style="margin-bottom:8px">'+evSel(tf,"setTf")+'</div><div class="ch">'+[["n","試合数順"],["w","勝率順"],["new","最近対戦順"],["nm","名前順"]].map(function(x){return'<button class="'+(ts==x[0]?"on":"")+'" style="padding:8px 10px" onclick="ts=\''+x[0]+'\';render()">'+x[1]+"</button>"}).join("")+'</div><div id="anlist">'+anSchList()+"</div>"};

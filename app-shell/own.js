/* ---- v26: 別の所属で入力した記録も、自チームの選手なら自チームの結果として扱う ＋ クラブチーム欄 ----
   ・統合済み（db.al）の記録と、プロフィールの出身校・クラブチームが自チームの選手は、確認なしで自チーム扱い。
   ・未統合で「同じ名前」かつ出身校・クラブチームが一致する記録は、確認してから統合する。
   ・db.pf[キー].cb = クラブチーム（複数は「、」区切り） */
var OB_F=["jh","hs","un","cb"],OB_LB={jh:"出身中学",hs:"出身高校",un:"出身大学",cb:"クラブチーム"};
var obSc0=ssSc;ssSc=function(f,s){return f=="cb"?ssNz(s):obSc0(f,s)};
function obParts(f,v){return(f=="cb"?String(v||"").split(/[、,，\/／]/):[String(v||"")]).map(function(x){return x.trim()}).filter(Boolean)}
/* プロフィール o の出身校・クラブに school があれば、その項目 */
function obHit(o,school){var r=null;OB_F.forEach(function(f){obParts(f,o[f]).forEach(function(v){var a=ssSc(f,v);if(!r&&a&&a==ssSc(f,school))r={f:f,v:v}})});return r}
function obOwnKey(k){var a=AL(k);return a.indexOf(OUR+"|")==0||!!obHit((db.pf&&db.pf[a])||{},OUR)}
/* 試合の t 側（0=A,1=B）に自チームの選手がいるか */
function obOwnSide(m,t){if((t?m.sb:SA(m))==OUR)return true;return((t?m.b:m.a)||[]).some(function(n,i){return!!n&&obOwnKey(PSc(m,t*2+i)+"|"+n)})}
function obOwnMatch(m){return obOwnSide(m,0)||obOwnSide(m,1)}
function obOwnRes(x){return x.school==OUR||(x.players||[]).some(obOwnKey)}
/* 他チームの試合として入力していても、左側（A側）が自チームの選手なら自チームの成績に含める */
var obMn0=MN;MN=function(m){return obMn0(m)||obOwnSide(m,0)};

/* 未統合の候補: [{q:別所属のキー,k:自チームのキー,n:試合数,why}] */
function obCands(){var all=plist(db.ms),own={},out=[],pf=db.pf||{};
 Object.keys(all).concat(Object.keys(pf)).forEach(function(k){if(k.indexOf(OUR+"|")!=0||AL(k)!=k)return;var n=ssNz(k.slice(k.indexOf("|")+1));(own[n]=own[n]||{})[k]=1});
 Object.keys(all).forEach(function(q){var p=all[q];if(p.s==OUR)return;Object.keys(own[ssNz(p.n)]||{}).forEach(function(k){
  if(((pf[q]||{}).no||[]).indexOf(k)>=0||((pf[k]||{}).no||[]).indexOf(q)>=0)return;
  var a=obHit(pf[k]||{},p.s),b=obHit(pf[q]||{},OUR);if(!a&&!b)return;
  out.push({q:q,k:k,s:p.s,name:p.n,n:p.r.length,why:a?OUR+"の選手の"+OB_LB[a.f]+"が「"+a.v+"」":"この記録の選手の"+OB_LB[b.f]+"が「"+b.v+"」"})})});
 return out}
function obYes(q,k){ssq={k:k,f:"cb",sc:"",c:[q]};ssYes(q)}
function obNo(q,k){ssq={k:k,f:"cb",sc:"",c:[q]};ssNo(1)}
function obCard(){if((typeof SHARE!="undefined"&&SHARE)||(window.CTX&&CTX.ro))return"";var l=obCands();if(!l.length)return"";
 return'<details class="card" data-ob="1" open style="border:2px solid #e0a020"><summary><b>🔗 自チームの選手かもしれない記録（'+l.length+'件・要確認）</b></summary><div class="small">同じ人なら統合してください。統合すると色付きで表示し、成績も本人に合算します（選手詳細の「統一済みの所属」で解除できます）。</div>'+
 l.map(function(c){var d='data-q="'+esc(c.q)+'" data-k2="'+esc(c.k)+'"';return'<div style="border-top:1px solid var(--bd);padding:8px 0"><div><b>'+esc(c.s)+"</b> の <b>"+esc(c.name)+'</b> <span class="small">（'+c.n+'試合）</span></div><div class="small">'+esc(c.why)+'</div><div class="row" style="margin-top:6px"><button class="on" style="padding:10px" '+d+' onclick="obYes(this.dataset.q,this.dataset.k2)">同じ人 → 統合</button><button style="padding:10px" '+d+' onclick="obNo(this.dataset.q,this.dataset.k2)">別人</button></div></div>'}).join("")+"</details>"}
var obVr0=vRes;vRes=function(){return obCard()+obVr0.apply(this,arguments)};
var obVp0=vPl;vPl=function(){return obCard()+obVp0.apply(this,arguments)};
/* 選手一覧: 所属は違っても出身が自チームの選手は色付き */
var obPl0=plHtml;plHtml=function(){var t=document.createElement("div");t.innerHTML=obPl0.apply(this,arguments);
 [].forEach.call(t.querySelectorAll("div.card[data-k]"),function(e){var k=e.getAttribute("data-k");if(k.indexOf(OUR+"|")!=0&&e.querySelector(":scope>.rk")&&obOwnKey(k))e.style.background="rgba(63,138,69,.14)"});return t.innerHTML};
/* この大会の全対戦結果: 「所属 選手名・選手名」の行も自チームの選手がいれば色付き */
var obAll0=allResH;allResH=function(){var f=isOur;isOur=function(s){if(f(s))return true;var x=String(s||""),i=x.lastIndexOf(" ");return i>0&&x.slice(i+1).split("・").some(function(n){return obOwnKey(x.slice(0,i)+"|"+n)})};try{return obAll0.apply(this,arguments)}finally{isOur=f}};
/* クラブチームを入力したときも、同名の選手がいれば確認する */
var obPs0=pset;pset=function(k,f,v,r){obPs0.apply(this,arguments);if(!r&&f=="cb")obParts(f,v).forEach(function(x){if(!ssq)ssChk(k,"cb",x)})};
var obOv0=ssOverlay;ssOverlay=function(){return obOv0().replace("さんのundefinedに","さんのクラブチームに")};

/* ---- v28: ポーチ／フォロー／ダイレクト（コースと同時選択）、サーブの種類別（既定のフラットも集計） ----
   1球の追加項目: pc=1 ポーチ（ボレーのみ） / fw=1 フォロー / dir=1 ダイレクト
   以前の「ショット=ダイレクト」の記録は、そのままダイレクトとして扱う。 */
if(SH.indexOf("ダイレクト")>=0)SH.splice(SH.indexOf("ダイレクト"),1);
function tgDir(x){return!!(x&&(x.dir||x.s=="ダイレクト"))}
function tgAdd(html,after,extra){var i=html.indexOf(after);if(i<0)return html;i+=after.length;return html.slice(0,i)+extra+html.slice(i)}
function tgPcOk(s){return s=="ボレー"||s=="スマッシュ"}
function tgBtns(d,fn){var b=function(k,l){var on=!!d[k];return fn=="sd"?B(k,"1",l,0,on):EB(k,"1",l,0,on)};return{hd:(tgPcOk(d.s)?b("pc","ポーチ"):"")+(d.s=="レシーブ"?b("tw","ツイスト")+b("lb","ロブ"):"")+b("fw","フォロー"),cr:b("dir","ダイレクト")}}
var tgEn0=entry;entry=function(m){var x=tgBtns(m.dr||{},"sd"),h=tgEn0.apply(this,arguments);
 h=tgAdd(h,"sd('h','バック')\">バック</button>",x.hd);return tgAdd(h,"sd('c','ネットイン')\">ネットイン</button>",x.cr)};
var tgPf0=peForm;peForm=function(){var x=tgBtns(pe.d,"ee"),h=tgPf0.apply(this,arguments);
 h=tgAdd(h,"ee('h','バック')\">バック</button>",x.hd);return tgAdd(h,"ee('c','ネットイン')\">ネットイン</button>",x.cr)};
function tgSet(e,d){if(d.pc&&tgPcOk(e.s))e.pc=1;else delete e.pc;if(d.tw&&e.s=="レシーブ")e.tw=1;else delete e.tw;if(d.lb&&e.s=="レシーブ")e.lb=1;else delete e.lb;if(d.fw)e.fw=1;else delete e.fw;if(d.dir)e.dir=1;else delete e.dir}
var tgRec0=rec;rec=function(){var m=cm(),d=m&&m.dr,n=m?m.log.length:0;tgRec0.apply(this,arguments);if(d&&m.log.length>n){tgSet(m.log[m.log.length-1],d);if(d.pc||d.fw||d.dir||d.tw||d.lb){sv();render()}}};
var tgPes0=pes;pes=function(){var x=pe;tgPes0.apply(this,arguments);if(x&&pe===null){var m=db.ms.find(function(q){return q.id==x.id});if(m&&m.log[x.i]){tgSet(m.log[x.i],x.d);sv();render()}}};
/* ワンタップ記録中でも、ボレーはポーチ等を選べるように「記録する」を押すまで待つ */
var tgSd0=sd;sd=function(k,v){var m=cm(),d=m&&m.dr;if(!ar||!d||!(k=="s"?tgPcOk(v):tgPcOk(d.s)))return tgSd0.apply(this,arguments);
 ar=false;try{tgSd0.apply(this,arguments)}finally{ar=true}render()};
/* 編集画面のボタンは文字の "1" でオン・オフする */
var tgPe0=pe_;pe_=function(){tgPe0.apply(this,arguments);if(pe&&pe.d&&["pc","fw","dir","tw","lb"].some(function(k){return pe.d[k]})){["pc","fw","dir","tw","lb"].forEach(function(k){if(pe.d[k])pe.d[k]="1"});render()}};
var tgTx0=evTxt;evTxt=function(m,e){var t=[e.pc?"ポーチ":"",e.tw?"ツイスト":"",e.lb?"ロブ":"",e.fw?"フォロー":"",e.dir?"ダイレクト":""].filter(Boolean);return tgTx0.apply(this,arguments)+(t.length?" 〔"+t.join("・")+"〕":"")};
function tgBox(F){var o={};F.forEach(function(x){[["ポーチ",x.pc],["レシーブ ツイスト",x.tw],["レシーブ ロブ",x.lb],["フォロー",x.fw],["ダイレクト",tgDir(x)]].forEach(function(p){if(p[1])(o[p[0]]=o[p[0]]||[0,0])[x.k=="w"?0:1]++})});return Object.keys(o).length?bars(o,"ポーチ・フォロー・ダイレクト","得点","ミス"):""}
/* ランキング等の「ダイレクト決定／ミス」にも、新しい記録を数える */
var tgAg0=agg;agg=function(l,mode,rl){var A=tgAg0.apply(this,arguments);
 if(!l.some(function(m){return(m.log||[]).some(function(e){return e.dir})}))return A;
 var B_=tgAg0.call(this,l.map(function(m){return Object.assign({},m,{log:(m.log||[]).map(function(e){return e.dir?Object.assign({},e,{s:"ダイレクト"}):e})})}),mode,rl);
 Object.keys(A).forEach(function(k){["ws","es"].forEach(function(f){if(B_[k]&&B_[k][f]&&B_[k][f]["ダイレクト"]){A[k][f]=A[k][f]||{};A[k][f]["ダイレクト"]=B_[k][f]["ダイレクト"]}})});return A};

/* ---- サーブの種類別: サーブした本人ごとに、使った種類をすべて表示（選んでいない球は既定のフラット） ---- */
var skP=null,skWho=null;
function skCount(sv){var o={};sv.forEach(function(x){var k=x.sk||"フラット",a=o[k]=o[k]||[0,0];a[0]++;if(x.wt==0)a[1]++});return o}
function skKeys(o){return Object.keys(o).sort(function(a,b){return o[b][0]-o[a][0]})}
function skTable(P,who){var by={},names=[];P.forEach(function(x){if(x.st!=0||!x.nm)return;var n=x.nm[x.sp];if(!n||(who&&n!=who))return;if(!by[n]){by[n]=[];names.push(n)}by[n].push(x)});
 if(!names.length)return"";
 return'<div data-sk="1"><h3>サーブの種類別 <span class="small">(サーブした本人の記録)</span></h3>'+names.map(function(n){var o=skCount(by[n]),t=by[n].length;
  return(who?"":'<div style="font-weight:700;margin-top:6px">'+esc(n)+"</div>")+'<div class="sc"><table><tr><th>種類</th><th>本数</th><th>割合</th><th>得点率</th></tr>'+skKeys(o).map(function(k){return"<tr><td>"+esc(k)+"</td><td>"+o[k][0]+"</td><td>"+pc(o[k][0],t)+"</td><td>"+pc(o[k][1],o[k][0])+"</td></tr>"}).join("")+"</table></div>"}).join("")+"</div>"}
var skDim0=dimB;dimB=function(F,key){if(key=="sk"&&skP)return skTable(skP,skWho);return skDim0.apply(this,arguments)};
var skDe0=detail;detail=function(P,F){var h;skP=P;try{h=skDe0.apply(this,arguments)}finally{skP=null}return h+tgBox(F)};
var skPd0=plDetail;plDetail=function(k,l){var p=plist(l||L())[k];skWho=p?p.n:null;try{return skPd0.apply(this,arguments)}finally{skWho=null}};
var skDt0=dtl;dtl=function(P,k,mode){skWho=!mode&&k!="*"?k:null;try{return skDt0.apply(this,arguments)}finally{skWho=null}};

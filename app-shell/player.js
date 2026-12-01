/* ---- v22: ペア名の並び（後衛を左）／選手紹介／打った位置→落下点 ---- */

/* ペア名は「後衛として入力されることが多い選手」を左にする。
   同数のときはプロフィールのポジション、それも無ければ最初に入力した順。 */
function pbCanon(m,t,i){var k=AL(PSc(m,t*2+i)+"|"+(t?m.b:m.a)[i]);return k.slice(k.indexOf("|")+1)}
function pbMap(){var M={};db.ms.forEach(function(m){if(m.sg)return;[0,1].forEach(function(t){var raw=(t?m.b:m.a)||[];if(raw.length<2||!raw[0]||!raw[1])return;
 var n=[pbCanon(m,t,0),pbCanon(m,t,1)],k=n.slice().sort().join("・"),x=M[k]||(M[k]={c:{},d:Infinity,first:n[0],s:PSc(m,t*2)});x.c[n[0]]=(x.c[n[0]]||0)+1;if((m.d||0)<x.d){x.d=m.d||0;x.first=n[0]}})});return M}
/* 2人の名前 [a,b] を入れ替えるべきなら true */
function pbSwap(M,a,b){var x=M[[a,b].sort().join("・")];if(!x)return false;var ca=x.c[a]||0,cb=x.c[b]||0;if(ca!=cb)return cb>ca;
 var w=function(n){var p=PF(x.s,n).pos;return p=="後衛"?0:p=="前衛"?2:1};if(w(a)!=w(b))return w(b)<w(a);return x.first==b}
function pbOrder(M,names){return names.length==2&&pbSwap(M,names[0],names[1])?[names[1],names[0]]:names}
function pbSide(M,m,t){var raw=(t?m.b:m.a)||[];if(m.sg||raw.length!=2||!raw[0]||!raw[1])return null;return pbSwap(M,pbCanon(m,t,0),pbCanon(m,t,1))?[raw[1],raw[0]]:null}
var pbAg0=agg;agg=function(l,mode,rl){if(mode){var M=pbMap();l=l.map(function(m){var c=null;[0,1].forEach(function(t){var o=pbSide(M,m,t);if(!o)return;c=c||Object.assign({},m);c[t?"b":"a"]=o;if(m.ps){c.ps=(c.ps===m.ps?m.ps.slice():c.ps);var v=c.ps[t*2];c.ps[t*2]=c.ps[t*2+1];c.ps[t*2+1]=v}});return c||m})}return pbAg0.call(this,l,mode,rl)};
var pbFf0=flowFor;flowFor=function(k,mode){if(!mode||k=="*")return pbFf0.apply(this,arguments);var M=pbMap();return flowH(LM().filter(function(m){return(pbSide(M,m,0)||m.a.filter(Boolean)).join("・")==k}).map(function(m){return{m:m,t:0}}))};
/* 勝敗一覧（対戦相手ペア別など）の「A・B（所属）」も同じ並びにまとめる */
var pbRl0=recL;recL=function(o,t){var M=pbMap(),r={};Object.keys(o).forEach(function(k){var x=k.match(/^([\s\S]*?)(（[\s\S]*）)$/),nk=k;if(x){var n=x[1].split("・");if(n.length==2)nk=pbOrder(M,n).join("・")+x[2]}var v=r[nk]=r[nk]||[0,0];v[0]+=o[k][0];v[1]+=o[k][1]});return pbRl0.call(this,r,t)};

/* ---- 選手紹介（試合の記録から自動作成） ---- */
function piTop(a,key){var t=tp(a,key);return t&&t[1]>=2?t:null}
function piHtml(k,kind){
 var all=anWith("",function(){return plist(db.ms.filter(function(m){return anIsKind(m,kind)}))}),p=all[k];if(!p)return"";
 var o=PF(p.s,p.n),dbl=anWith("",function(){return plist(db.ms.filter(function(m){return!m.sg}))})[k],R=anRanks(kind,false)[k],
  slot=[0,0],mate={},P=[],F=[],sv=[],w=0,l=0,i;
 if(dbl)dbl.r.forEach(function(q){slot[q.i%2]++;var n=(q.t?q.m.b:q.m.a)[1-q.i%2];if(String(n||"").trim()&&!/未入力/.test(n)){var c=pbCanon(q.m,q.t,1-q.i%2);mate[c]=(mate[c]||0)+1}});
 p.r.forEach(function(q){var c=calc(q.m),ps=persp(c.pts,q.t);if(c.over)c.over==q.t+1?w++:l++;ps.forEach(function(x){P.push(x);if(x.pl==q.i&&(x.k=="w"||x.k=="e"))F.push(x);if(x.st==0&&x.sp==q.i)sv.push(x)})});
 var pos=o.pos||(slot[0]>slot[1]?"後衛":slot[1]>slot[0]?"前衛":""),
  W=F.filter(function(x){return x.k=="w"}),E=F.filter(function(x){return x.k=="e"}),
  rk=function(key){return R&&R.r[key]?R.r[key].rank:null},hi=function(key){var r=rk(key);return r=="S"||r=="A"},
  type=hi("atk")&&hi("def")?"攻守そろったバランス型":hi("atk")?"攻撃で試合を作るタイプ":hi("def")?"ミスが少ない守備型":hi("tac")?"勝負どころに強い駆け引き型":F.length<8?"":W.length/F.length>=0.55?"自分から決めにいくタイプ":W.length/F.length<=0.4?"ラリーをつないで展開するタイプ":"決定とミスのバランス型",
  head=(o.h?o.h+"利きの":"")+(pos||"選手")+(type?"・"+type:""),L_=[],t,
  add=function(lab,v){L_.push("<li><b>"+lab+"</b>："+esc(v)+"</li>")};
 add("基本",[p.s,o.gr].filter(Boolean).join("・")+"。"+(kind=="s"?"シングルス":"ダブルス")+p.r.length+"試合"+(w+l?" "+w+"勝"+l+"敗（勝率"+pc(w,w+l)+"）":""));
 if(!o.pos&&pos)add("ポジション",(pos=="後衛"?"後衛":"前衛")+"での出場が多い（後衛"+slot[0]+"試合・前衛"+slot[1]+"試合）");
 var ms=Object.keys(mate).sort(function(a,b){return mate[b]-mate[a]});if(kind=="d"&&ms.length)add("主なペア",ms.slice(0,2).map(function(n){return n+"（"+mate[n]+"試合）"}).join("、"));
 var good=AN_ALL.filter(function(it){return it.k!="all"&&hi(it.k)}).map(function(it){return it.n+"（"+rk(it.k)+"）"}),
  bad=AN_ALL.filter(function(it){var r=rk(it.k);return it.k!="all"&&(r=="C"||r=="D")}).map(function(it){return it.n+"（"+rk(it.k)+"）"});
 if(good.length)add("強み",good.join("・"));
 if(bad.length)add("これからの課題",bad.join("・"));
 if(t=piTop(W,"s")){var ws=W.filter(function(x){return x.s==t[0]}),c=piTop(ws,"c"),h=piTop(ws,"h");add("得点の形",(h?h[0]+"の":"")+t[0]+"が武器（決定"+W.length+"本中"+t[1]+"本）"+(c?"。コースは"+c[0]+"が多い":""))}
 if(t=piTop(E,"s")){var es=E.filter(function(x){return x.s==t[0]}),mm=piTop(es,"m");add("多いミス",t[0]+"（ミス"+E.length+"本中"+t[1]+"本）"+(mm?"。"+mm[0]+"が目立つ":""))}
 if(sv.length)add("サーブの種類",skList(sv));
 if(sv.length>=5){var f1=sv.filter(function(x){return x.f}).length,sk=tp(sv.filter(function(x){return x.s=="サービス"}),"sk");add("サーブ","1stサーブ入り率"+pc(f1,sv.length)+(sk&&sk[1]>=3?"。サーブで終わった場面は"+sk[0]+"が多い":""))}
 if(o.memo)add("メモ",o.memo);
 return'<div class="card" data-pi="1" onclick="event.stopPropagation()" style="margin:8px 0;padding:8px;cursor:auto"><b>🧾 どんな選手？</b><div style="font-size:15px;font-weight:700;margin-top:4px">'+esc(head)+'</div><ul style="margin:4px 0 0;padding-left:18px;font-size:13px">'+L_.join("")+"</ul>"+
  (F.length<8?'<div class="small" style="margin-top:4px">プレーの特徴は、この選手の1球ごとの記録が増えると詳しく表示されます（現在'+F.length+"本）。</div>":'<div class="small" style="margin-top:4px">試合の記録から自動で作成しています。</div>')+"</div>"}

function skList(sv){var o=skCount(sv);return skKeys(o).map(function(k){return k+" "+o[k][0]+"本（"+pc(o[k][0],sv.length)+"）"}).join("、")}

/* ---- ペア紹介（ダブルスの全試合の記録から自動作成） ---- */
function piPairHtml(k){
 var p=anWith("",function(){return anPairs(db.ms.filter(function(m){return!m.sg}))})[k];if(!p)return"";
 var names=p.n.split("・"),R=anRanks("d",true)[k],P=[],F=[],sv=[],rv=[],own={},w=0,l=0,fw=0,fl=0,t;
 names.forEach(function(n){own[n]=[]});
 p.r.forEach(function(q){var c=calc(q.m),ps=persp(c.pts,q.t);if(c.over){var win=c.over==q.t+1;win?w++:l++;if(!q.m.ro&&c.gl.length==q.m.n)win?fw++:fl++}
  ps.forEach(function(x){P.push(x);if(x.st==0&&x.sp<2)sv.push(Object.assign({sn:pbCanon(q.m,q.t,x.sp)},x));if(x.st==1)rv.push(x);if(x.pl<2&&(x.k=="w"||x.k=="e")){F.push(x);var n=pbCanon(q.m,q.t,x.pl);if(own[n])own[n].push(x)}})});
 var pf=names.map(function(n){return PF(p.s,n)}),W=F.filter(function(x){return x.k=="w"}),E=F.filter(function(x){return x.k=="e"}),
  rk=function(key){return R&&R.r[key]?R.r[key].rank:null},hi=function(key){var r=rk(key);return r=="S"||r=="A"},
  type=hi("atk")&&hi("def")?"攻守そろったバランス型":hi("atk")?"攻撃で試合を作るペア":hi("def")?"ミスが少ない守備型":hi("tac")?"勝負どころに強い駆け引き型":F.length<8?"":W.length/F.length>=0.55?"自分たちから決めにいくペア":W.length/F.length<=0.4?"ラリーをつないで展開するペア":"決定とミスのバランス型",
  hands=pf[0].h&&pf[1].h?pf[0].h+"利き×"+pf[1].h+"利き":"",head=[hands,type].filter(Boolean).join("・")||"ダブルスペア",L_=[],
  add=function(lab,v){L_.push("<li><b>"+lab+"</b>："+esc(v)+"</li>")};
 add("基本",[p.s,names.map(function(n,i){return n+(pf[i].gr?"（"+pf[i].gr+"）":"")}).join("・")].filter(Boolean).join("・")+"。"+p.r.length+"試合"+(w+l?" "+w+"勝"+l+"敗（勝率"+pc(w,w+l)+"）":""));
 var good=AN_ALL.filter(function(it){return it.k!="all"&&hi(it.k)}).map(function(it){return it.n+"（"+rk(it.k)+"）"}),
  bad=AN_ALL.filter(function(it){var r=rk(it.k);return it.k!="all"&&(r=="C"||r=="D")}).map(function(it){return it.n+"（"+rk(it.k)+"）"});
 if(good.length)add("強み",good.join("・"));
 if(bad.length)add("これからの課題",bad.join("・"));
 names.forEach(function(n){var a=own[n];if(a.length<4)return;var aw=a.filter(function(x){return x.k=="w"}),ae=a.length-aw.length,s=piTop(aw,"s");
  add(n+"の役割","決定"+aw.length+"本・ミス"+ae+"本"+(W.length?"（ペアの得点の"+pc(aw.length,W.length)+"）":"")+(s?"。決めるのは"+s[0]+"が多い":""))});
 if(t=piTop(W,"s")){var c=piTop(W.filter(function(x){return x.s==t[0]}),"c");add("得点の形",t[0]+"が武器（決定"+W.length+"本中"+t[1]+"本）"+(c?"。コースは"+c[0]+"が多い":""))}
 if(t=piTop(E,"s")){var mm=piTop(E.filter(function(x){return x.s==t[0]}),"m");add("多いミス",t[0]+"（ミス"+E.length+"本中"+t[1]+"本）"+(mm?"。"+mm[0]+"が目立つ":""))}
 var rate=function(a){return pc(a.filter(function(x){return x.wt==0}).length,a.length)};
 if(sv.length>=5)add("サーブ・レシーブ","1stサーブ入り率"+pc(sv.filter(function(x){return x.f}).length,sv.length)+"・サーブ時の得点率"+rate(sv)+(rv.length>=5?"・レシーブ時の得点率"+rate(rv):""));
 names.forEach(function(n){var a=sv.filter(function(x){return x.sn==n});if(a.length)add(n+"のサーブの種類",skList(a))});
 if(fw+fl)add("ファイナルゲーム",fw+"勝"+fl+"敗");
 return'<div class="card" data-pp="1" onclick="event.stopPropagation()" style="margin:8px 0;padding:8px;cursor:auto"><b>🧾 どんなペア？</b><div style="font-size:15px;font-weight:700;margin-top:4px">'+esc(head)+'</div><ul style="margin:4px 0 0;padding-left:18px;font-size:13px">'+L_.join("")+"</ul>"+
  (F.length<8?'<div class="small" style="margin-top:4px">プレーの特徴は、このペアの1球ごとの記録が増えると詳しく表示されます（現在'+F.length+"本）。</div>":'<div class="small" style="margin-top:4px">試合の記録から自動で作成しています。</div>')+"</div>"}

/* ---- 打った位置（hp）→ 落下点（lp）。どちらも任意 ---- */
var lzMode={sd:"lp",ee:"lp"};
function HPN(z){var m=String(z||"").match(/^ob([01])c(\d)$/);if(m)return(m[1]=="0"?"奥":"手前")+"ベースライン後ろ・"+["左","中央","右"][+m[2]];return LPN(z).replace("サイドアウト","サイドの外")}
function lzDraft(fn){if(fn=="sd"){var m=cm();return(m&&m.dr)||{}}return(pe&&pe.d)||{}}
function lzSet(fn,k){lzMode[fn]=k;render()}
function lzTap(fn,z){var k=lzMode[fn];if(k=="hp"&&lzDraft(fn).hp!==z)lzMode[fn]="lp";window[fn](k,z)}
function lzXY(z,dx){var q=LZM[z];return[q.x+q.w/2+(dx||0),q.y+q.h/2]}
function lzArrow(a,b,col,w,id){return'<defs><marker id="'+id+'" markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto" markerUnits="strokeWidth"><path d="M0,0L5,2.5L0,5z" fill="'+col+'"/></marker></defs><line x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'" stroke="'+col+'" stroke-width="'+w+'" stroke-opacity=".8" marker-end="url(#'+id+')" pointer-events="none"/>'}
/* ダイレクト: 矢印の先のバツ印 */
function lzX(b,col){return'<path data-x="1" d="M'+(b[0]-7)+" "+(b[1]-7)+"l14 14M"+(b[0]+7)+" "+(b[1]-7)+'l-14 14" fill="none" stroke="'+col+'" stroke-width="4" stroke-linecap="round" pointer-events="none"/>'}
function lzDot(p,col,s){return'<g pointer-events="none"><circle cx="'+p[0]+'" cy="'+p[1]+'" r="10" fill="'+col+'" stroke="#fff" stroke-width="1.5"/><text x="'+p[0]+'" y="'+(p[1]+3.5)+'" font-size="10" text-anchor="middle" fill="#fff">'+s+"</text></g>"}
function lzFrame(c){return'<svg viewBox="-8 -18 336 496" style="width:100%;max-width:300px;display:block;margin:4px auto">'+courtLines()+'<text x="160" y="-5" font-size="8" text-anchor="middle" fill="var(--sub)" pointer-events="none">奥（相手コート）</text><text x="160" y="470" font-size="8" text-anchor="middle" fill="var(--sub)" pointer-events="none">手前（自コート）</text>'+c+"</svg>"}
var LZ_HC="#2f6fd0",LZ_LC="#e8453c";
/* ネットミス: 打った位置からコースの方向へ進み、ネットの上で止まる点（打つ側が奥なら左右・前後を反転して計算） */
function lzNetEnd(hp,c){if(!LZM[hp]||!CG[c])return null;var a=lzXY(hp),far=a[1]<230,ax=far?320-a[0]:a[0],ay=far?460-a[1]:a[1],x=ax+(CG[c][2]-ax)*(ay-230)/(ay-60);return[+(far?320-x:x).toFixed(1),far?228.5:231.5]}
function lzNetBar(b){return'<line data-net="1" x1="'+(b[0]-9)+'" y1="230" x2="'+(b[0]+9)+'" y2="230" stroke="#d9534f" stroke-width="5" pointer-events="none"/>'}
landSel=function(cur,fn){var d=lzDraft(fn),hp=LZM[d.hp]?d.hp:"",lp=LZM[cur]?cur:"",hm=lzMode[fn]=="hp",c="";
 LZ.forEach(function(z){var h=hp==z.id,l=lp==z.id,on=hm?h:l,col=h&&(hm||!l)?LZ_HC:LZ_LC;
  c+='<rect data-z="'+z.id+'" x="'+z.x+'" y="'+z.y+'" width="'+z.w+'" height="'+z.h+'" pointer-events="all" fill="'+(h||l?col:z.o?"#999":"#fff")+'" fill-opacity="'+(on?".45":h||l?".2":z.o?".10":"0")+'" stroke="'+(hm?LZ_HC:LZ_LC)+'" stroke-width="'+(on?2.5:z.o?1:1.2)+'" stroke-dasharray="'+(z.o?"3 2":"")+'" style="cursor:pointer" onclick="lzTap(\''+fn+"','"+z.id+"')\"/>"+(z.o&&z.id.indexOf("ob")==0?lzTxt(z,{c:"var(--sub)",s:hm?"後ろ":"アウト"}):"")});
 var same=hp&&hp==lp,a=hp?lzXY(hp,same?-12:0):null,b=lp?lzXY(lp,same?12:0):null;
 var net=d.k=="e"&&d.m=="ネット",ne=net&&hp?lzNetEnd(hp,d.c):null;
 if(ne)c+=lzArrow(a,ne,"#d9534f",3,"lzn"+(++lzUid))+lzNetBar(ne);else if(a&&b&&!same)c+=lzArrow(a,b,"#e0a020",3,"lzs");var dx=d.dir&&a&&(ne||(b&&!same));if(a)c+=lzDot(a,LZ_HC,"打");if(b&&!(dx&&!ne))c+=lzDot(b,LZ_LC,"落");if(dx)c+=lzX(ne||b,ne?"#d9534f":"#e0a020");
 var btn=function(k,lab,v){return'<button data-lz="'+fn+k+'" class="'+(lzMode[fn]==k?"on":"")+'" style="flex:1;padding:10px 4px" onclick="lzSet(\''+fn+"','"+k+"')\">"+lab+(v?" ✓":"")+"</button>"};
 return'<div class="row" style="margin:4px 0">'+btn("hp","① 打った位置",hp)+btn("lp","② 落下点",lp)+"</div>"+lzFrame(c)+'<div class="small" style="text-align:center">'+(hp?'<span style="color:'+LZ_HC+'">打った位置: '+HPN(hp)+"</span><br>":"")+(lp?'<span style="color:'+LZ_LC+'">落下点: '+LPN(lp)+"</span><br>":"")+
  (hm?"打った場所をタップ（次は自動で落下点に切り替わります）":"ボールが落ちた場所をタップ")+"。どちらも任意で、打った位置だけ・落下点だけでも記録できます。同じ場所をもう一度タップすると解除。"+(net&&!ne?"<br>ネットミス: コースと打った位置を選ぶと、ネットで止まる矢印を表示します。":"")+"</div>"};
var lzRec0=rec;rec=function(){var m=cm(),hp=m&&m.dr&&m.dr.hp,n=m?m.log.length:0;lzRec0.apply(this,arguments);if(m&&m.log.length>n){lzMode.sd="lp";if(hp)m.log[m.log.length-1].hp=hp;if(hp){sv();render()}}};
var lzPes0=pes;pes=function(){var x=pe,hp=x&&x.d.hp;lzPes0.apply(this,arguments);if(x&&pe===null){lzMode.ee="lp";if(hp){var m=db.ms.find(function(q){return q.id==x.id});if(m&&m.log[x.i]){m.log[x.i].hp=hp;sv()}}render()}};
var lzPe0=pe_;pe_=function(){lzMode.ee="lp";return lzPe0.apply(this,arguments)};
var lzEn0=entry;entry=function(){return lzEn0.apply(this,arguments).replace("⑧ 落下点 ","⑧ 打った位置・落下点 ")};
var lzPf0=peForm;peForm=function(){return lzPf0.apply(this,arguments).replace(">落下点（任意）<",">打った位置・落下点（任意）<")};
var lzTx0=evTxt;evTxt=function(m,e){var s=lzTx0.apply(this,arguments);if(!e.hp||!LZM[e.hp])return s;var a=" 打点:"+HPN(e.hp),b=e.lp?" 落下:"+LPN(e.lp):"";return b?s.replace(b,a+" →"+b):s+a};
/* 集計: 打った位置の分布と、打った位置→落下点の線 */
function lzHitMap(F){var o={},pr={},mx=1,pm=1,N=0;F.forEach(function(x){if(!LZM[x.hp])return;N++;var i=x.k=="w"?0:1,a=o[x.hp]=o[x.hp]||[0,0];a[i]++;var to=x.k=="e"&&x.m=="ネット"&&lzNetEnd(x.hp,x.c)?"net:"+x.c:LZM[x.lp]?x.lp:"";if(to){var k=x.hp+">"+to+(x.dir||x.s=="ダイレクト"?">d":""),b=pr[k]=pr[k]||[0,0];b[i]++}});if(!N)return"";
 var col=function(v){return v[0]>v[1]?"#3f8a45":v[1]>v[0]?"#d9534f":"#e0a020"};Object.keys(o).forEach(function(k){mx=Math.max(mx,o[k][0]+o[k][1])});
 var h='<h3>打った位置マップ <span class="small">(濃さ=本数／数字=得点/ミス)</span></h3>'+lzFrame(LZ.map(function(z){var v=o[z.id];if(!v)return"";var c=col(v);return'<rect x="'+z.x+'" y="'+z.y+'" width="'+z.w+'" height="'+z.h+'" fill="'+c+'" fill-opacity="'+(.25+(v[0]+v[1])/mx*.55).toFixed(2)+'" stroke="'+c+'"/>'+lzTxt(z,{c:"var(--tx)",s:v[0]+"/"+v[1]})}).join(""));
 var ks=Object.keys(pr).sort(function(a,b){return pr[b][0]+pr[b][1]-pr[a][0]-pr[a][1]}).slice(0,12);if(!ks.length)return h;
 pm=pr[ks[0]][0]+pr[ks[0]][1];
 var ar=ks.map(function(k,i){var z=k.split(">"),v=pr[k],net=z[1].indexOf("net:")==0,same=z[0]==z[1],a=lzXY(z[0],same?-14:0),b=net?lzNetEnd(z[0],z[1].slice(4)):lzXY(z[1],same?14:0),cl_=net?"#d9534f":col(v);return lzArrow(a,b,cl_,(1.5+(v[0]+v[1])/pm*3).toFixed(1),"lzm"+(++lzUid))+(net?lzNetBar(b):"")+(z[2]?lzX(b,cl_):"")+'<circle cx="'+a[0]+'" cy="'+a[1]+'" r="3.5" fill="'+cl_+'"/>'}).join("");
 return h+'<h3>打った位置 → 落下点 <span class="small">(●打った位置・矢印の先が落下点／ネットミスはネットで止まる／×=ダイレクト／緑=得点が多い・赤=ミスが多い)</span></h3>'+lzFrame(ar)+ks.slice(0,6).map(function(k){var z=k.split(">"),v=pr[k];return'<div class="br"><span class="small" style="flex:1">'+HPN(z[0])+" → "+(z[1].indexOf("net:")==0?"ネット（"+z[1].slice(4)+"）":LPN(z[1]))+(z[2]?"（ダイレクト）":"")+'</span><span class="small" style="white-space:nowrap">得点'+v[0]+" ミス"+v[1]+"</span></div>"}).join("")}
var lzUid=0,lzLm0=landMap;landMap=function(F){return lzLm0.apply(this,arguments)+lzHitMap(F)};

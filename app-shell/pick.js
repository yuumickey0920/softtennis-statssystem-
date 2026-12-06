/* ---- 対戦チームの種別分け・選手のタップ入力 / 大会モードのリーグ表 ---- */
var PKC=["中学校","高校","大学","クラブチーム","実業団","その他"],pkCtx=null,pkM=null,pkL={};
function pkCat(s){s=String(s||"");
 if(/高校|高等学校|高専|高等部|高$/.test(s))return"高校";
 if(/中学|中等|中$/.test(s))return"中学校";
 if(/大学|短大|大$|学院/.test(s))return"大学";
 if(/実業団|社会人|銀行|株式|会社|市役所|県庁|警察|自衛隊|電力|製作所|商事|保険|信金|信用金庫/.test(s))return"実業団";
 if(/クラブ|ＳＴＣ|STC|ＴＣ|TC$|スクール|ジュニア|テニス/i.test(s))return"クラブチーム";
 return"その他"}
function pkMemo(){if(pkM)return pkM;var cn={},pl=plist(db.ms),by={};
 db.ms.forEach(function(m){[SA(m),m.sb].forEach(function(s){if(s)cn[s]=(cn[s]||0)+1})});
 Object.keys(pl).forEach(function(k){var p=pl[k];if(!p.n||!p.s)return;var o=by[p.s]=by[p.s]||{};o[p.n]=Math.max(o[p.n]||0,p.r.length)});
 Object.keys(db.pf||{}).forEach(function(k){var i=k.indexOf("|");if(i<1)return;var s=k.slice(0,i),n=k.slice(i+1);if(!n||/未入力/.test(n))return;var o=by[s]=by[s]||{};if(o[n]==null)o[n]=0});
 pkM={cn:cn,by:by};return pkM}
function pkPl(s){var o=pkMemo().by[s]||{};return Object.keys(o).sort(function(a,b){return o[b]-o[a]||(a<b?-1:1)})}
function pkSch(k){if(pkCtx)return pkCtx[k.charAt(0)];return k.charAt(0)=="a"?(fm.mine=="他チーム"?fm.sa:OUR):fm.sb}
function pkTeamsIn(k){var l=pkL[k]||[],q=String(fm[k]||"").trim(),ex=l.indexOf(q)>=0,f=q&&!ex?l.filter(function(s){return s.indexOf(q)>=0}):l,g={},ord=[],cn=pkMemo().cn;
 PKC.forEach(function(c){g[c]=[]});f.forEach(function(s){g[pkCat(s)].push(s)});
 PKC.forEach(function(c){g[c].sort(function(a,b){return(cn[b]||0)-(cn[a]||0)||(a<b?-1:1)});g[c].forEach(function(s){ord.push(s)})});
 cl[k]=ord;var h="";
 PKC.forEach(function(c){if(!g[c].length)return;h+='<div class="small" style="margin-top:4px"><b>'+c+"</b>（"+g[c].length+'）</div><div class="ch">'+g[c].map(function(s){return'<button class="'+(fm[k]===s?"on":"")+'" onclick="fs(\''+k+"',"+ord.indexOf(s)+')">'+esc(s)+"</button>"}).join("")+"</div>"});
 return h||'<div class="small">入力したことのあるチームはありません（下の欄に入力）</div>'}
function pkNamesIn(k){var s=pkSch(k);if(!s)return'<div class="small">先にチームを選ぶと、記録のある選手が出ます</div>';
 var l=pkPl(s);if(!l.length)return'<div class="small">'+esc(s)+"：記録のある選手はいません（下の欄に入力）</div>";
 cl[k]=l;return'<div class="small">🎾 '+esc(s)+"の選手（"+l.length+'人・タップで入力）</div><div style="max-height:150px;overflow:auto"><div class="ch">'+l.map(function(v,i){return'<button class="'+(fm[k]===v?"on":"")+'" onclick="fs(\''+k+"',"+i+')">'+esc(v)+"</button>"}).join("")+"</div></div>"}
var pkCh0=chips;chips=function(k,l){
 if((k=="sb"||k=="sa")&&l&&l.length!=null){var a=l.slice();Object.keys(pkMemo().cn).forEach(function(s){if(a.indexOf(s)<0&&(k=="sa"||s!=OUR))a.push(s)});pkL[k]=a;return'<div data-pkt="'+k+'" style="max-height:230px;overflow:auto">'+pkTeamsIn(k)+"</div>"}
 if(/^[ab][01]$/.test(k)&&l&&l.length!=null)return'<div data-pkn="'+k+'">'+pkNamesIn(k)+"</div>";
 return pkCh0(k,l)};
var pkI0=inp;inp=function(k,ph){var h=pkI0(k,ph);
 if(k=="sb"||k=="sa")h=h.replace(/^<input /,'<input data-pk="'+k+"\" oncompositionend=\"fm['"+k+"']=this.value;pkIn(this)\" ").replace(/this\.value">$/,'this.value;pkIn(this,event)">');
 if(pkCtx&&/^[ab][01]$/.test(k))h=chips(k,[])+h;
 return h};
var pkTm=null;
function pkIn(el,ev){if(ev&&ev.isComposing)return;clearTimeout(pkTm);pkTm=setTimeout(function(){
 Array.prototype.forEach.call(document.querySelectorAll("[data-pkt]"),function(d){d.innerHTML=pkTeamsIn(d.getAttribute("data-pkt"))});
 Array.prototype.forEach.call(document.querySelectorAll("[data-pkn]"),function(d){d.innerHTML=pkNamesIn(d.getAttribute("data-pkn"))})},250)}
var pkSP0=tzSlotPanel;tzSlotPanel=function(S){pkCtx={a:S.T.sa,b:S.T.sb};try{return pkSP0.apply(this,arguments)}finally{pkCtx=null}};
var pkR0=render;render=function(){pkM=null;lgTc=null;return pkR0.apply(this,arguments)};

/* ---- リーグ表（大会モード） ---- */
var lgS=null;
function lgCirc(n){n=+n;return n==0?"⓪":(n>=1&&n<=20?String.fromCharCode(0x2460+n-1):String(n))}
function lgG(e){if(!e.lg||!e.lg.ls){e.lg={ls:[]}}return e.lg}
function lgNew(i,k){var t=[];for(var j=0;j<(k||4);j++)t.push("");return{nm:String.fromCharCode(65+i%26)+"リーグ",t:t,r:{}}}
function lgKey(i,j){return i<j?i+"-"+j:j+"-"+i}
var lgTc=null;
function lgTies(){if(lgTc)return lgTc;var e=EVC(),o=[];if(e&&evTy(e)=="t")tzIds(e.id).forEach(function(id){var S=tzState(id);if(S&&S.decided)o.push({sa:S.T.sa,sb:S.T.sb,a:S.wA,b:S.wB})});lgTc=o;return o}
function lgAuto(x,y){x=String(x||"").trim();y=String(y||"").trim();if(!x||!y)return null;var r=null;lgTies().forEach(function(t){if(t.sa==x&&t.sb==y)r=[t.a,t.b];else if(t.sa==y&&t.sb==x)r=[t.b,t.a]});return r}
function lgMan(L,i,j){var v=L.r[lgKey(i,j)];if(!v)return null;return i<j?[v[0],v[1]]:[v[1],v[0]]}
function lgGet(L,i,j){return lgMan(L,i,j)||lgAuto(L.t[i],L.t[j])}
function lgU(){return evTy(EVC())=="t"?"の勝ち数":"のゲーム"}
function lgSetN(n){n=Math.round(+n);if(!(n>=1))n=1;if(n>40)n=40;var e=EVC(),G=lgG(e);while(G.ls.length<n)G.ls.push(lgNew(G.ls.length));if(G.ls.length>n&&confirm("リーグを"+n+"つに減らします。消えるリーグの記録も消えます。よろしいですか？"))G.ls.length=n;else if(G.ls.length>n)return;lgS=null;sv();render()}
function lgTeams(li,n){n=Math.round(+n);if(!(n>=2))n=2;if(n>40)n=40;var e=EVC(),L=lgG(e).ls[li];while(L.t.length<n){L.t.push("")}if(L.t.length>n){if(!confirm("チーム数を"+n+"に減らします。消えるチームの結果も消えます。よろしいですか？"))return;L.t.length=n;Object.keys(L.r).forEach(function(k){var p=k.split("-");if(+p[0]>=n||+p[1]>=n)delete L.r[k]})}lgS=null;sv();render()}
function lgNm(li,i,v){var L=lgG(EVC()).ls[li];if(i<0)L.nm=v;else L.t[i]=v;sv()}
function lgOur(li,i){lgG(EVC()).ls[li].t[i]=OUR;sv();render()}
function lgCell(li,i,j){var L=lgG(EVC()).ls[li],c=lgGet(L,i,j);lgS=(lgS&&lgS.l==li&&lgS.i==i&&lgS.j==j)?null:{l:li,i:i,j:j,v:c?[c[0],c[1]]:[null,null]};render()}
function lgV(s,n){if(!lgS)return;lgS.v[s]=n;render()}
function lgSave(){var L=lgG(EVC()).ls[lgS.l],a=lgS.v[0],b=lgS.v[1];if(a==null||b==null)return;L.r[lgKey(lgS.i,lgS.j)]=lgS.i<lgS.j?[a,b]:[b,a];lgS=null;sv();render()}
function lgDel(){var L=lgG(EVC()).ls[lgS.l];delete L.r[lgKey(lgS.i,lgS.j)];lgS=null;sv();render()}
function lgDelL(li){if(!confirm("このリーグを消しますか？"))return;var G=lgG(EVC());G.ls.splice(li,1);lgS=null;sv();render()}
function lgStat(L){var n=L.t.length,o=[];for(var i=0;i<n;i++){var s={i:i,w:0,l:0,d:0,gf:0,ga:0,p:0};for(var j=0;j<n;j++){if(i==j)continue;var c=lgGet(L,i,j);if(!c)continue;s.p++;s.gf+=c[0];s.ga+=c[1];if(c[0]>c[1])s.w++;else if(c[0]<c[1])s.l++;else s.d++}o.push(s)}
 o.forEach(function(s){s.df=s.gf-s.ga});o.forEach(function(s){s.rk=1+o.filter(function(z){return z.w>s.w||(z.w==s.w&&(z.df>s.df||(z.df==s.df&&z.gf>s.gf)))}).length});return o}
function lgCellOwn(c){if(!c)return"";return c[0]>c[1]?lgCirc(c[0]):String(c[0])}
function lgCellTxt(c){if(!c)return"";var a=c[0],b=c[1];return(a>b?lgCirc(a):a)+"-"+(b>a?lgCirc(b):b)}
function lgNmv(L,i){return L.t[i]||("チーム"+(i+1))}
function lgNum(fn,n){return'<div class="row" style="align-items:center"><button style="flex:none;width:52px" onclick="'+fn+(n-1)+')">−</button><input type="number" inputmode="numeric" min="1" max="40" value="'+n+'" style="text-align:center;font-weight:700" onchange="'+fn+'+this.value)"><button style="flex:none;width:52px" onclick="'+fn+(n+1)+')">＋</button></div>'}
function lgBtn(sel,n,fn){return'<button class="'+(sel?"on":"")+'" onclick="'+fn+'">'+n+"</button>"}
function vLg(){var e=EVC();if(!e)return"";var G=lgG(e),h='<div class="card"><b>📋 リーグ表（予選リーグ・リーグ戦）</b><div class="small">リーグ数を選んで、チーム名と各対戦のゲーム数を入力します。勝った方の数に○がつきます（例: 4-1 → ④-1）。'+(evTy(e)=="t"?"団体戦では、対戦の勝ち数（例 2-1）を入れます。団体戦を記録すると、同じチーム名の結果が自動で入ります（🔗）。":"")+'</div><h3>リーグ数</h3>'+lgNum("lgSetN(",G.ls.length)+"</div>";
 var sc=schools();h+='<datalist id="lgdl">'+sc.map(function(s){return'<option value="'+esc(s)+'">'}).join("")+"</datalist>";
 G.ls.forEach(function(L,li){var n=L.t.length,st=lgStat(L);
  h+='<div class="card" style="overflow:hidden"><div class="row" style="align-items:center"><input value="'+esc(L.nm)+'" style="flex:1;font-weight:700" oninput="lgNm('+li+',-1,this.value)"><button onclick="lgDelL('+li+')">🗑</button></div><h3>チーム数（このリーグ）</h3>'+lgNum("lgTeams("+li+",",n)+"<h3>チーム名</h3>";
  L.t.forEach(function(t,i){h+='<div class="row" style="align-items:center;margin:3px 0"><span style="width:1.6em;text-align:center">'+(i+1)+'</span><input list="lgdl" placeholder="チーム'+(i+1)+'" value="'+esc(t)+'" style="flex:1" oninput="lgNm('+li+","+i+',this.value)"><button onclick="lgOur('+li+","+i+')">自</button></div>'});
  h+='<h3>対戦表（行のチーム目線・タップで入力）</h3><div style="overflow-x:auto"><table style="border-collapse:collapse;width:100%;text-align:center;font-size:13px"><tr><th style="border:1px solid #bbb;padding:3px"></th>'+L.t.map(function(t,i){return'<th style="border:1px solid #bbb;padding:3px;max-width:5em;overflow:hidden">'+(i+1)+"</th>"}).join("")+["勝","敗","得","失","差","順"].map(function(z){return'<th style="border:1px solid #bbb;padding:3px">'+z+"</th>"}).join("")+"</tr>";
  for(var i=0;i<n;i++){var s=st[i];h+='<tr><td style="border:1px solid #bbb;padding:3px;text-align:left;white-space:nowrap;'+(isOur(L.t[i]||"")?"font-weight:700;color:var(--a)":"")+'">'+(i+1)+" "+esc(lgNmv(L,i))+"</td>";
   for(var j=0;j<n;j++){if(i==j){h+='<td style="border:1px solid #bbb;background:#8881">―</td>';continue}var c=lgGet(L,i,j),on=lgS&&lgS.l==li&&lgS.i==i&&lgS.j==j;h+='<td onclick="lgCell('+li+","+i+","+j+')" style="border:1px solid #bbb;padding:6px 3px;min-width:3.2em;cursor:pointer;'+(on?"background:var(--ac,#fc0)":(c&&c[0]>c[1]?"background:#2e6b3a22":""))+'">'+(lgCellOwn(c)!==""?lgCellOwn(c)+(lgMan(L,i,j)?"":'<sup title="団体戦の記録から自動">🔗</sup>'):'<span style="opacity:.35">＋</span>')+"</td>"}
   h+=[s.w,s.l,s.gf,s.ga,(s.df>0?"+":"")+s.df,s.p?s.rk+(L.adv&&s.rk<=L.adv?"✓":""):"-"].map(function(z,q){return'<td style="border:1px solid #bbb;padding:3px;'+(q==5?"font-weight:700":"")+'">'+z+"</td>"}).join("")+"</tr>"}
  h+="</table></div>";
  if(lgS&&lgS.l==li){var a=lgNmv(L,lgS.i),b=lgNmv(L,lgS.j),v=lgS.v,nm=[0,1,2,3,4,5,6,7,8,9];
   h+='<div class="card" style="border:2px solid var(--ac);margin-top:8px"><b>'+esc(a)+" vs "+esc(b)+'</b><h3 style="color:var(--a)">'+esc(a)+" "+lgU()+"</h3><div class=\"ch\">"+nm.map(function(k){return lgBtn(v[0]===k,k,"lgV(0,"+k+")")}).join("")+'</div><h3 style="color:var(--b)">'+esc(b)+" "+lgU()+"</h3><div class=\"ch\">"+nm.map(function(k){return lgBtn(v[1]===k,k,"lgV(1,"+k+")")}).join("")+'</div><div class="small" style="margin-top:6px">'+(v[0]!=null&&v[1]!=null?"表示: "+lgCellTxt(v):"両方のゲーム数を選んでください")+'</div><div class="row" style="margin-top:8px"><button class="blk" onclick="lgSave()" style="'+(v[0]!=null&&v[1]!=null?"":"opacity:.4")+'">保存</button><button onclick="lgDel()">この結果を消す</button><button onclick="lgS=null;render()">閉じる</button></div></div>'}
  h+="</div>"});
 if(!G.ls.length)h+='<div class="card small">上の「リーグ数」を選ぶとリーグ表が作れます。</div>';
 return h}
var lgTB0=TABL;TABL=function(e){var l=lgTB0.apply(this,arguments);if(e&&e.tm){var i=0;l.forEach(function(t,q){if(t[2]=="pg")i=q+1});l.splice(i,0,["📋 リーグ表",vLg,"lg"])}return l};
var lgGb0=gbar;gbar=function(){return TBK()=="lg"?"":lgGb0.apply(this,arguments)};

/* ---- 団体戦モード導入前に入力した団体戦を、団体戦モードの形に変換 ---- */
function lzGroups(e){if(!e)return[];var g={},o=[];
 db.ms.forEach(function(m){if(m.ev!=e.id||m.tz||m.ro)return;var k=(m.sa||OUR)+"|"+(m.sb||"")+"|"+(m.rd||"")+"|"+(m.st||"");if(!g[k]){g[k]=[];o.push(g[k])}g[k].push(m)});
 return o.filter(function(l){return l.length>=2}).map(function(l){return l.sort(function(a,b){return(+a.c||0)-(+b.c||0)||a.d-b.d})})}
function lzFmt(ks){var n=ks.length,s=ks.indexOf("s")>=0;
 if(n<=3)return s?"ds2":"p3";return s?"p4s":"p5"}
function lzKinds(l){return l.map(function(m){return m.sg?"s":"d"})}
function lzConv(gi){var e=EVX(),G=lzGroups(e)[gi];if(!G)return;var ks=lzKinds(G),fk=lzFmt(ks),F=tzF(fk),id="t"+Date.now()+gi,
 sl=ks.map(function(k,i){return{k:k,a:G[i].a.slice(),b:G[i].b.slice()}});
 F.kinds.slice(ks.length).forEach(function(k){sl.push({k:k,a:k=="s"?[""]:["",""],b:k=="s"?[""]:["",""]})});
 var f0=G[0],sa=f0.sa||OUR,sb=f0.sb||"";
 G.forEach(function(m,i){m.tz={id:id,f:fk,all:0,sa:sa,sb:sb,sl:tzC(sl),pa:[],pb:[],i:i,k:ks[i]}});
 e.lz=(e.lz||[]).concat(G.map(function(m){return m.id}));
 if(lzGroups(e).length==0&&!db.ms.some(function(m){return m.ev==e.id&&!m.tz&&!m.ro}))e.ty="t";
 sv();render()}
function lzAll(){var e=EVX(),n=lzGroups(e).length;if(!n)return;if(!confirm(n+"件の団体戦に変換します。試合の中身（ポイント）は変わりません。あとで「元に戻す」もできます。よろしいですか？"))return;for(var i=0;i<n;i++)lzConv(0)}
function lzUndo(){var e=EVX();if(!e||!e.lz)return;if(!confirm("変換した団体戦を、元の個別の試合に戻しますか？"))return;db.ms.forEach(function(m){if(e.lz.indexOf(m.id)>=0)delete m.tz});delete e.lz;sv();render()}
function lzCard(){var e=EVX();if(!e||evTy(e)!="t")return"";var G=lzGroups(e),h="";
 if(G.length){h+='<div class="card" style="border:2px solid var(--ac)"><b>📦 以前入力した団体戦を、団体戦モードにできます</b><div class="small">同じ相手・同じ回戦で入力済みの試合を、1つの団体戦にまとめます（ポイントの記録はそのまま）。</div>'+G.map(function(l){var ks=lzKinds(l);return'<div class="small" style="margin:5px 0">・'+esc((l[0].sa||OUR)+" vs "+(l[0].sb||"相手"))+(l[0].rd?"（"+esc(l[0].rd)+"）":"")+"："+l.length+"試合 → "+TZS[lzFmt(ks)]+"</div>"}).join("")+'<button class="on" style="width:100%;padding:11px" onclick="lzAll()">まとめて団体戦に変換</button></div>'}
 if(e.lz&&e.lz.length)h+='<div class="row" style="margin-bottom:8px"><button onclick="lzUndo()">↩ 変換を元に戻す</button></div>';
 return h}
var lzV0=vCourt;vCourt=function(){return lzCard()+lzV0.apply(this,arguments)};

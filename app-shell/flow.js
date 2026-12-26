/* ---- 試合の流れ分析（キープ率・カウント別・先取点・ラリー長）と、月別／学年別・対戦チーム別の推移 ---- */
var flMode="m";
function flP(a){return a[1]?Math.round(a[0]/a[1]*100):null}
function flAdd(o,k,w){var a=o[k]=o[k]||[0,0];a[1]++;if(w)a[0]++}
function flAn(ms){var D={kp:[0,0],bk:[0,0],fw:[0,0],fl:[0,0],sit:{},rl:{},gm:0,pt:0};
 ms.forEach(function(m){if(m.ro)return;var c=calc(m);if(!c.pts.length)return;D.gm++;
  c.pts.forEach(function(x){var w=x.wt==0,t=x.fin?7:4,a=x.bp[0],b=x.bp[1],g0=x.bg[0],g1=x.bg[1];D.pt++;
   if(a+b==0)flAdd(D.sit,"z",w);
   if(a>b)flAdd(D.sit,"lead",w);else if(a<b)flAdd(D.sit,"beh",w);else if(a>0)flAdd(D.sit,"eq",w);
   if(a>=t-1&&b>=t-1)flAdd(D.sit,"dc",w);
   if(x.fin)flAdd(D.sit,"fin",w);
   if(a>=t-1&&a>b)flAdd(D.sit,"gp",w);
   if(b>=t-1&&b>a)flAdd(D.sit,"gpo",w);
   flAdd(D.sit,g0>g1?"gl":g0<g1?"gb":"ge",w);
   var rc=x.s=="サービス"?"s":x.s=="レシーブ"?"r":"l";flAdd(D.rl,rc,w);flAdd(D.rl,rc+(x.st==0?"S":"R"),w)});
  c.gl.forEach(function(g){var f=c.pts[g.a];if(!f)return;var won=g.w==0,k=f.st==0?"kp":"bk",fw=f.wt==0?"fw":"fl";D[k][1]++;if(won)D[k][0]++;D[fw][1]++;if(won)D[fw][0]++})});
 return D}
function flRow(lab,a,note){var p=flP(a);return'<tr><td style="text-align:left;padding:5px 2px;border-bottom:1px solid #8883">'+lab+(note?'<div class="small">'+note+"</div>":"")+'</td><td style="text-align:right;white-space:nowrap;padding-left:6px">'+(p==null?"-":"<b>"+p+"%</b>")+'</td><td class="small" style="text-align:right;white-space:nowrap;padding-left:8px">'+a[0]+"/"+a[1]+"</td></tr>"}
function flTab(t,rows){return'<h3>'+t+'</h3><table style="width:100%;border-collapse:collapse;font-size:14px">'+rows.join("")+"</table>"}
function flLine(lab,ser){var W=320,H=150,L=28,R=8,T=10,B=26,n=lab.length;if(n<2)return"";
 var X=function(i){return L+(W-L-R)*i/(n-1)},Y=function(v){return T+(H-T-B)*(1-v/100)},h='<svg viewBox="0 0 '+W+" "+H+'" style="width:100%;height:auto;display:block">';
 [0,50,100].forEach(function(v){h+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+Y(v)+'" y2="'+Y(v)+'" stroke="#8885"/><text x="2" y="'+(Y(v)+4)+'" font-size="10" fill="#888">'+v+"</text>"});
 var step=Math.ceil(n/7);lab.forEach(function(s,i){if(i%step==0||i==n-1)h+='<text x="'+X(i)+'" y="'+(H-8)+'" font-size="10" fill="#888" text-anchor="middle">'+esc(s)+"</text>"});
 ser.forEach(function(s){var pts=[];s.v.forEach(function(v,i){if(v!=null)pts.push([X(i),Y(v)])});if(!pts.length)return;
  h+='<polyline fill="none" stroke="'+s.c+'" stroke-width="2.5" points="'+pts.map(function(p){return p[0].toFixed(1)+","+p[1].toFixed(1)}).join(" ")+'"/>';
  pts.forEach(function(p){h+='<circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="3.5" fill="'+s.c+'"/>'})});
 return h+"</svg>"+'<div class="small" style="display:flex;gap:14px">'+ser.map(function(s){return'<span><span style="color:'+s.c+'">●</span> '+s.n+"</span>"}).join("")+"</div>"}
function flGrade(name,fy){var o=((db.pf||{})[OUR+"|"+name])||{};if(!o.lv||!+o.gn||o.lv=="社会人")return"";var d=o.gd?new Date(o.gd+"T00:00:00"):new Date();if(isNaN(d.getTime()))d=new Date();
 var c=o.lv,g=+o.gn+fy-pfFy(d),i;
 while(g<1){i=PFLV.indexOf(c)-1;if(i<0)return"";c=PFLV[i];g+=PFMX[c]}
 while(g>PFMX[c]){g-=PFMX[c];i=PFLV.indexOf(c)+1;if(i>=PFLV.length||PFLV[i]=="社会人")return"";c=PFLV[i]}
 return c+g+"年"}
function flTrend(ms,name){var G={};
 ms.forEach(function(m){var c=calc(m),d=new Date(mDate(m));if(isNaN(d.getTime())||!(c.over||c.pts.length))return;
  var key=flMode=="m"?d.getFullYear()+"/"+("0"+(d.getMonth()+1)).slice(-2):""+pfFy(d),g=G[key]=G[key]||{n:0,w:0,p:0,pw:0};
  if(c.over){g.n++;if(c.over==1)g.w++}c.pts.forEach(function(x){g.p++;if(x.wt==0)g.pw++})});
 var nd=0;ms.forEach(function(m){if(isNaN(new Date(mDate(m)).getTime()))nd++});var ks=Object.keys(G).sort();if(ks.length<2)return'<div class="small">推移を出すには、2つ以上の'+(flMode=="m"?"月":"年度")+"のデータが必要です。</div>";
 var lab=ks.map(function(k){if(flMode=="m")return(+k.slice(5))+"月";var gr=name?flGrade(name,+k):"";return k.slice(2)+"年度"+(gr?"\n"+gr:"")});
 var chartLab=lab.map(function(s){return s.split("\n")[0]});
 var h=flLine(chartLab,[{n:"勝率（試合）",c:"var(--a,#2e6b3a)",v:ks.map(function(k){return G[k].n?Math.round(G[k].w/G[k].n*100):null})},{n:"得点率（ポイント）",c:"var(--b,#c0392b)",v:ks.map(function(k){return G[k].p?Math.round(G[k].pw/G[k].p*100):null})}]);
 h+='<table style="width:100%;border-collapse:collapse;font-size:13px;margin-top:6px"><tr class="small"><td></td><td style="text-align:right">試合</td><td style="text-align:right">勝率</td><td style="text-align:right">得点率</td></tr>'+ks.map(function(k,i){var g=G[k];return'<tr><td style="text-align:left;padding:3px 2px;border-top:1px solid #8883">'+esc(lab[i].replace("\n"," "))+'</td><td style="text-align:right">'+g.n+'</td><td style="text-align:right">'+(g.n?Math.round(g.w/g.n*100)+"%":"-")+'</td><td style="text-align:right">'+(g.p?Math.round(g.pw/g.p*100)+"%":"-")+"</td></tr>"}).join("")+"</table>"+(nd?'<div class="small">日付のない試合 '+nd+"件は含まれていません。</div>":"");
 return h}
function flAll(name){var l=[],s0=sc;anWith(anKind,function(){try{sc="all";l=LM()}finally{sc=s0}});if(name)l=l.filter(function(m){return m.a.indexOf(name)>=0});return l}
function flSet(k,v){window[k]=v;render()}
function flCard(){var name=(typeof spl!="undefined"&&spl&&spl!="*"&&!sm)?spl:"",ms=[];
 anWith(anKind,function(){ms=LM()});
 if(name)ms=ms.filter(function(m){return m.a.indexOf(name)>=0});
 ms=ms.filter(function(m){return!m.ro});if(!ms.length)return"";
 var D=flAn(ms),S=D.sit,R=D.rl,g=function(k){return S[k]||[0,0]},r=function(k){return R[k]||[0,0]},
 h='<div class="card"><b>🧭 試合の流れ分析</b> <span class="small">'+(name?esc(name)+"の出た試合":"チーム全体")+"・"+ms.length+"試合（今の絞り込み）</span>";
 h+=flTab("サービスゲームのキープ率・ブレイク率",[flRow("キープ率（自分たちのサーブで始まるゲームを取る）",D.kp,"ソフトテニスは2ポイントごとにサーブ交代のため、「最初のサーブがどちらか」で分けています"),flRow("ブレイク率（相手のサーブで始まるゲームを取る）",D.bk)]);
 h+=flTab("先取点",[flRow("先に1点取ったゲームの勝率",D.fw),flRow("先に1点取られたゲームの勝率（巻き返し）",D.fl)]);
 h+=flTab("ポイント状況別の得点率",[flRow("ゲームの最初（0-0）",g("z")),flRow("ポイントで先行している時",g("lead")),flRow("ポイントが同点（1-1・2-2など）",g("eq")),flRow("ポイントで負けている時",g("beh")),flRow("デュース（3-3以降／ファイナルは6-6以降）",g("dc")),flRow("ゲームポイント（自分たちが取れば勝ち）",g("gp"),"取り切る力"),flRow("相手のゲームポイント（取られたら負け）",g("gpo"),"しのぐ力"),flRow("ファイナルゲーム",g("fin"))]);
 h+=flTab("ゲームカウント別の得点率",[flRow("ゲームカウントでリード中",g("gl")),flRow("ゲームカウントが同点",g("ge")),flRow("ゲームカウントでビハインド",g("gb"))]);
 var sh=[r("s")[0]+r("r")[0],r("s")[1]+r("r")[1]],lo=r("l");
 h+=flTab("ラリーの長さ別の得点率",[flRow("サーブ（1球目）で決まった",r("s"),"自サーブ時 "+flP(r("sS"))+"%／相手サーブ時 "+flP(r("sR"))+"%"),flRow("レシーブ（2球目）で決まった",r("r")),flRow("短いラリー（2球目まで）",sh),flRow("長いラリー（3球目以降）",lo,"自サーブ時 "+flP(r("lS"))+"%／相手サーブ時 "+flP(r("lR"))+"%")]);
 h+='<div class="small" style="margin-top:4px">※ラリーの球数は記録していないため、「そのポイントを決めたショット」で分けています（サーブ＝1球目、レシーブ＝2球目、それ以外＝3球目以降）。</div>';
 h+='<h3>成長の推移 <span class="small">（全期間・結果だけの試合も含む）</span></h3><div class="ch"><button class="'+(flMode=="m"?"on":"")+'" onclick="flSet(\'flMode\',\'m\')">月別</button><button class="'+(flMode=="y"?"on":"")+'" onclick="flSet(\'flMode\',\'y\')">年度・学年別</button></div>'+flTrend(flAll(name),name)+"</div>";
 return h}
var flVs0=vStat;vStat=function(){var h=flVs0.apply(this,arguments);if(typeof SHARE!="undefined"&&SHARE)return h;try{return h+flCard()}catch(e){return h}};

/* ---- 対戦チームごとの通算成績の推移 ---- */
function flSch(k){var l=db.ms.filter(function(m){return MN(m)&&GF(m)&&m.sb==k&&!(m.tz&&0)}).sort(function(a,b){return mDate(a)-mDate(b)||a.d-b.d}),rows=[],cw=0,cn=0,Y={};
 l.forEach(function(m){var c=calc(m);if(!c.over)return;var d=new Date(mDate(m)),w=c.over==1;cn++;if(w)cw++;var fy=isNaN(d.getTime())?"?":pfFy(d),y=Y[fy]=Y[fy]||{w:0,l:0};if(w)y.w++;else y.l++;
  rows.push({d:isNaN(d.getTime())?"":(d.getMonth()+1)+"/"+d.getDate(),w:w,s:c.g[0]+"-"+c.g[1],cum:Math.round(cw/cn*100)})});
 if(rows.length<2)return'<div class="small" style="margin-top:8px">📈 推移は、2試合以上対戦すると出ます。</div>';
 var h='<div style="margin-top:10px" onclick="event.stopPropagation()"><b>📈 通算成績の推移</b><div class="small">'+cw+"勝"+(cn-cw)+"敗（通算勝率 "+Math.round(cw/cn*100)+"%）</div>"+flLine(rows.map(function(r,i){return String(i+1)}),[{n:"通算勝率の推移（試合ごと）",c:"var(--a,#2e6b3a)",v:rows.map(function(r){return r.cum})}]);
 h+='<div style="margin:6px 0;line-height:2.1">'+rows.map(function(r){return'<span style="display:inline-block;margin:1px 3px 1px 0;padding:1px 7px;border-radius:12px;font-size:12px;background:'+(r.w?"#2e6b3a22":"#c0392b22")+'">'+(r.d?r.d+" ":"")+(r.w?"○":"●")+r.s+"</span>"}).join("")+"</div>";
 var ys=Object.keys(Y).sort();h+='<div class="small">'+ys.map(function(y){return(y=="?"?"日付なし":y+"年度")+": "+Y[y].w+"勝"+Y[y].l+"敗"}).join(" ／ ")+"</div></div>";return h}
var flSc0=vSch;vSch=function(){var h=flSc0.apply(this,arguments);if(typeof sch=="undefined"||!sch)return h;try{var t=document.createElement("div");t.innerHTML=h;var c=[].slice.call(t.querySelectorAll("div.card[data-n]")).filter(function(e){return e.getAttribute("data-n")==sch})[0];if(c)c.insertAdjacentHTML("beforeend",flSch(sch));return t.innerHTML}catch(e){return h}};

/* ---- ラリー数（任意）: 1ポイントごとに「何球で決まったか」（サーブ＝1球目）を入力 ---- */
function flRlBtns(d,fn){var f=fn=="sd"?B:EB;return'<div class="ch">'+[1,2,3,4,5,6,7,8,9,10,11].map(function(n){return f("rl",n,n==11?"11+":n,0,+d.rl===n)}).join("")+"</div>"}
var flEn0=entry;entry=function(m){var h=flEn0.apply(this,arguments),a='<h3>② 選手</h3>',i=h.indexOf(a);if(i<0||!m.dr)return h;
 return h.slice(0,i)+'<h3>ラリー数 <span class="small">(任意・何球で決まったか。サーブ＝1球目。得点/ミスを押す前に選ぶ)</span></h3>'+flRlBtns(m.dr,"sd")+h.slice(i)};
var flPf0=peForm;peForm=function(){var h=flPf0.apply(this,arguments),a='<div class="small">落下点（任意）</div>',i=h.indexOf(a);if(i<0)return h;
 return h.slice(0,i)+'<div class="small">ラリー数（任意）</div>'+flRlBtns(pe.d,"ee")+h.slice(i)};
var flRec0=rec;rec=function(){var m=cm(),d=m&&m.dr,n=m?m.log.length:0,rl=d&&+d.rl;flRec0.apply(this,arguments);
 if(d&&m.log.length>n){if(rl)m.log[m.log.length-1].rl=rl;delete d.rl;if(m.dr)delete m.dr.rl;if(rl){sv();render()}}};
var flPes0=pes;pes=function(){var x=pe;flPes0.apply(this,arguments);if(x&&pe===null){var m=db.ms.find(function(q){return q.id==x.id});if(m&&m.log[x.i]){var r=+x.d.rl;if(r)m.log[x.i].rl=r;else delete m.log[x.i].rl;sv();render()}}};
var flTx0=evTxt;evTxt=function(m,e){var t=flTx0.apply(this,arguments);return e&&e.rl?t+" 〔"+(e.rl>=11?"11球以上":e.rl+"球")+"〕":t};
function flRn(ms){var B4=[["1〜2球",1,2],["3〜4球",3,4],["5〜8球",5,8],["9球以上",9,99]],o=B4.map(function(b){return[0,0]}),n=0;
 ms.forEach(function(m){if(m.ro)return;calc(m).pts.forEach(function(x){if(!x.rl)return;n++;B4.forEach(function(b,i){if(x.rl>=b[1]&&x.rl<=b[2]){o[i][1]++;if(x.wt==0)o[i][0]++}})})});
 return n?flTab("入力したラリー数別の得点率（"+n+"ポイント）",B4.map(function(b,i){return flRow(b[0],o[i])})):""}
var flCard0=flCard;flCard=function(){var h=flCard0.apply(this,arguments);if(!h)return h;var name=(typeof spl!="undefined"&&spl&&spl!="*"&&!sm)?spl:"",ms=[];anWith(anKind,function(){ms=LM()});if(name)ms=ms.filter(function(m){return m.a.indexOf(name)>=0});
 var x=flRn(ms);return x?h.replace('<div class="small" style="margin-top:4px">※ラリーの球数は',x+'<div class="small" style="margin-top:4px">※下の「サーブ／レシーブ／3球目以降」の分け方は、ラリー数を入れていないポイントも含めた目安です。<br>※ラリーの球数は'):h};

/* ---- 試合の途中・終了後に出す「試合サマリー」（統計・ポイント推移・得点差・スコア履歴） ---- */
function mvPc(a,b){return a+"/"+b+(b?" ("+Math.round(a/b*100)+"%)":"")}
function mvSvg(n,ser,lo,hi,dots){var W=320,H=170,L=30,R=10,T=10,B=24,X=function(i){return L+(W-L-R)*(n<2?0:i/(n-1))},Y=function(v){return T+(H-T-B)*(1-(v-lo)/(hi-lo))},h='<svg viewBox="0 0 '+W+" "+H+'" style="width:100%;height:auto;display:block">',st=Math.max(1,Math.ceil((hi-lo)/4));
 for(var v=lo;v<=hi;v+=st)h+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+Y(v)+'" y2="'+Y(v)+'" stroke="#8884"/><text x="3" y="'+(Y(v)+4)+'" font-size="10" fill="#888">'+v+"</text>";
 var s2=Math.max(1,Math.ceil(n/8));for(var i=0;i<n;i++)if((i+1)%s2==0||i==n-1)h+='<text x="'+X(i)+'" y="'+(H-8)+'" font-size="9" fill="#888" text-anchor="middle">P'+(i+1)+"</text>";
 ser.forEach(function(s){h+='<polyline fill="none" stroke="'+s.c+'" stroke-width="'+(dots?1.5:2.2)+'" points="'+s.v.map(function(v,i){return X(i).toFixed(1)+","+Y(v).toFixed(1)}).join(" ")+'"/>';
  s.v.forEach(function(v,i){h+='<circle cx="'+X(i).toFixed(1)+'" cy="'+Y(v).toFixed(1)+'" r="'+(dots?3:2.5)+'" fill="'+(dots?s.dc[i]:"#fff")+'" stroke="'+(dots?s.dc[i]:s.c)+'" stroke-width="1.5"/>'})});
 return h+"</svg>"}
function mvFrSel(m,gi,ps){if(m.sg)return"";var ts={};ps.forEach(function(x){ts[1-x.st]=1});
 return'<div class="small" style="padding:5px 8px;background:#8881">'+Object.keys(ts).map(function(t){t=+t;var cur=m.fr&&m.fr[gi]&&m.fr[gi][t]!=null?+m.fr[gi][t]:0,nm=t?m.b:m.a;
  return"最初のレシーバー: "+[0,1].map(function(v){return'<button class="'+(cur==v?"on":"")+'" style="padding:3px 8px;margin:0 3px" onclick="mvFr(\''+m.id+"',"+gi+","+t+","+v+')">'+esc(nm[v]||"")+"</button>"}).join("")}).join(" ")+"</div>"}
function mvCard(m,open){if(m.ro)return"";var c=calc(m),P=c.pts;if(!P.length)return"";var A=m.a.filter(Boolean).join("・")||"A",Bn=m.b.filter(Boolean).join("・")||"B",
 sv=[[0,0],[0,0]],rc=[[0,0],[0,0]],kp=[[0,0],[0,0]],pl={},cA=0,cB=0,cum=[[],[]],df=[],dc=[],rp={},rcnt={};
 P.forEach(function(x){var w=x.wt,rt=1-x.st,ck=x.gi+"|"+rt,q=rcnt[ck]||0;rcnt[ck]=q+1;var r0=m.fr&&m.fr[x.gi]&&m.fr[x.gi][rt]!=null?+m.fr[x.gi][rt]:0;x.rv=m.sg?rt*2:rt*2+((r0+q)%2);var ro=rp[x.rv]=rp[x.rv]||[0,0];ro[1]++;if(w==rt)ro[0]++;sv[x.st][1]++;if(w==x.st)sv[x.st][0]++;var r=1-x.st;rc[r][1]++;if(w==r)rc[r][0]++;
  var o=pl[x.sp]=pl[x.sp]||[0,0];o[1]++;if(w==x.st)o[0]++;
  if(w==0)cA++;else cB++;cum[0].push(cA);cum[1].push(cB);df.push(cA-cB);dc.push(w==0?"#1f5f7a":"#d9605a")});
 c.gl.forEach(function(g){var f=P[g.a];if(!f)return;var t=f.st,k=kp[t==0?0:1];k[1]++;if(g.w==t)k[0]++});
 var K=[[0,0],[0,0]];c.gl.forEach(function(g){var f=P[g.a];if(!f)return;K[f.st][1]++;if(g.w==f.st)K[f.st][0]++});
 var row=function(l,a,b){return'<tr><td style="text-align:left;padding:6px 2px;border-top:1px solid #8883"><b>'+mvPc(a[0],a[1])+'</b></td><td class="small" style="text-align:center">'+l+'</td><td style="text-align:right"><b>'+mvPc(b[0],b[1])+"</b></td></tr>"};
 var h='<details'+((mvOpen==null?open:mvOpen)?" open":"")+' ontoggle="mvOpen=this.open" class="card" style="margin-top:8px"><summary style="font-weight:700;cursor:pointer">📊 試合サマリー（統計・推移・スコア履歴）</summary>';
 h+='<h3>統計データ</h3><table style="width:100%;border-collapse:collapse;font-size:14px"><tr><td style="text-align:left;color:var(--a)"><b>'+esc(A)+'</b></td><td></td><td style="text-align:right;color:var(--b)"><b>'+esc(Bn)+"</b></td></tr>"+row("サーブポイント獲得率",sv[0],sv[1])+row("レシーブポイント獲得率",rc[0],rc[1])+row("キープゲーム獲得率",K[0],K[1])+row("ブレイクゲーム獲得率",[K[1][1]-K[1][0],K[1][1]],[K[0][1]-K[0][0],K[0][1]])+"</table>";
 h+='<h3>選手別スタッツ</h3><table style="width:100%;border-collapse:collapse;font-size:14px"><tr class="small"><td></td><td style="text-align:right">サーブポイント</td><td style="text-align:right">レシーブポイント</td></tr>'+[0,1,2,3].map(function(i){var n=(i<2?m.a:m.b)[i%2];if(!n)return"";var o=pl[i]||[0,0],r=rp[i]||[0,0];return'<tr><td style="text-align:left;padding:4px 2px;border-top:1px solid #8883;color:var(--'+(i<2?"a":"b")+')">'+esc(n)+'</td><td style="text-align:right">'+mvPc(o[0],o[1])+'</td><td style="text-align:right">'+mvPc(r[0],r[1])+"</td></tr>"}).join("")+'</table><div class="small">レシーバーは、レシーブ側が1本ごとに交代（ゲーム最初は、各ゲームの上のボタンで選んだ選手（選ばなければ後衛）として計算しています。</div>';
 var mx=Math.max(cA,cB,1);mx=Math.ceil(mx/4)*4;
 h+="<h3>合計ポイント推移</h3>"+mvSvg(P.length,[{c:"#1f5f7a",v:cum[0]},{c:"#d9605a",v:cum[1]}],0,mx)+'<div class="small" style="display:flex;gap:14px"><span style="color:#1f5f7a">● '+esc(A)+'</span><span style="color:#d9605a">● '+esc(Bn)+"</span></div>";
 var d=Math.max(2,Math.max.apply(null,df.map(Math.abs)));d=Math.ceil(d/2)*2;
 h+="<h3>合計得点差の遷移</h3>"+mvSvg(P.length,[{c:"#8886",v:df,dc:dc}],-d,d,true)+'<div class="small">上＝'+esc(A)+"がリード／下＝"+esc(Bn)+"がリード（青＝"+esc(A)+"が得点、赤＝"+esc(Bn)+"が得点）。全"+P.length+"ポイント</div>";
 h+="<h3>スコア履歴</h3>";
 var gi=0,ends={};c.gl.forEach(function(g){ends[g.b]=1});
 var gs={};P.forEach(function(x,i){(gs[x.gi]=gs[x.gi]||[]).push(i)});
 Object.keys(gs).map(Number).sort(function(a,b){return a-b}).forEach(function(g){var ix=gs[g],f=P[ix[0]],hd=f.bg[0]+"-"+f.bg[1],pa=0,pb=0;
  h+='<div style="margin:8px 0;border-radius:10px;overflow:hidden;border:1px solid #8884"><div style="background:#3a3a42;color:#fff;padding:7px 10px;display:flex;justify-content:space-between"><b>第'+(g+1)+"ゲーム"+(f.fin?"（ファイナル）":"")+"</b><b>"+hd+'</b></div>'+mvFrSel(m,g,ix.map(function(i){return P[i]}))+'<table style="width:100%;border-collapse:collapse;font-size:13px;text-align:center"><tr class="small"><td style="width:2.2em">#</td><td>'+esc(A)+"</td><td>"+esc(Bn)+'</td><td style="width:5.5em">サーバー<br>レシーバー</td></tr>';
  ix.forEach(function(i,k){var x=P[i];if(x.wt==0)pa++;else pb++;var fin=!!ends[i],ca=fin&&x.wt==0?"G":pa,cb=fin&&x.wt==1?"G":pb;
   h+='<tr style="border-top:1px solid #8883"><td>'+(k+1)+'</td><td style="padding:7px 2px;'+(x.wt==0?"background:#1f5f7a22;color:#1f5f7a;font-weight:700":"")+'">'+ca+'</td><td style="'+(x.wt==1?"background:#d9605a22;color:#d9605a;font-weight:700":"")+'">'+cb+'</td><td class="small">'+esc(x.nm[x.sp]||"")+"<br>"+esc(x.nm[x.rv]||"")+"</td></tr>"});
  h+="</table></div>"});
 return h+"</details>"}
var mvOpen=null;
function mvFr(id,gi,t,v){var m=db.ms.find(function(x){return x.id==id});if(!m)return;m.fr=m.fr||{};m.fr[gi]=m.fr[gi]||{};m.fr[gi][t]=v;sv();render()}
var mvEn0=entry;entry=function(m){var h=mvEn0.apply(this,arguments);try{var o=calc(m).over;return h+mvCard(m,!!o)}catch(e){return h}};

/* ---- 大会モードのライブボード（試合一覧・ドロー・お気に入り） ---- */
var mlF="all",mlC="",mlSel=null;
var mlMem=null;
function mlFav(){if(mlMem)return mlMem;try{return JSON.parse(localStorage.getItem("stFav")||"{}")}catch(e){return{}}}
function mlTog(k,v){var f=mlFav();f[k]=f[k]||[];var i=f[k].indexOf(v);if(i>=0)f[k].splice(i,1);else f[k].push(v);mlMem=f;try{localStorage.setItem("stFav",JSON.stringify(f))}catch(e){}render()}
function mlSet(k,v){window[k]=v;render()}
function mlOpen(id){mlSel=mlSel==id?null:id;render()}
function mlGo(id){mid=id;nc=null;tb=0;render()}
function mlSt(m){if(m.ro||m.rt!=null)return 2;var c=calc(m);return c.over?2:(m.log.length?1:0)}
function mlW(m){if(m.ro)return m.ro[0]>m.ro[1]?1:m.ro[1]>m.ro[0]?2:0;return calc(m).over||0}
function mlSc(m){var c=calc(m);return m.ro?m.ro[0]+"-"+m.ro[1]:GS(m,c,0)+"-"+GS(m,c,1)}
function mlList(e){return db.ms.filter(function(m){return m.ev==e.id}).sort(function(a,b){return rcCmp(a,b)||(+a.c||0)-(+b.c||0)||a.d-b.d})}
function mlNm(m,i){return(i?m.b:m.a).filter(Boolean).join("・")||(i?"相手":"自")}
function mlCard(m,sm){var st=mlSt(m),w=mlW(m),f=mlFav(),fm=(f.m||[]).indexOf(m.id)>=0,ft=(f.t||[]).indexOf(m.sb)>=0,lab=["未開始","<b style=\"color:#d9605a\">● 試合中</b>","終了"][st];
 var row=function(i){var win=w==i+1,sc=m.ro?m.ro[i]:calc(m).g[i];return'<div style="display:flex;justify-content:space-between;padding:3px 0;'+(win?"font-weight:700;":(w?"opacity:.6;":""))+'"><span style="color:var(--'+(i?"b":"a")+')">'+esc(mlNm(m,i))+(i?' <span class="small">'+esc(m.sb||"")+"</span>":"")+"</span><span>"+(st?sc:"-")+"</span></div>"};
 var h='<div class="card" style="margin:6px 0;'+(st==1?"border-color:#d9605a":"")+'"><div style="display:flex;justify-content:space-between;align-items:center" class="small"><span onclick="mlOpen(\''+m.id+'\')" style="flex:1;cursor:pointer">'+esc(RL(m)||"")+(m.c?" ／ コート"+esc(m.c):"")+" ／ "+lab+'</span><span style="white-space:nowrap"><span onclick="mlTog(\'t\',\''+esc(m.sb||"").replace(/'/g,"\\'")+'\')" title="このチームをお気に入り" style="padding:4px;cursor:pointer;'+(ft?"":"opacity:.35")+'">🏫</span><span onclick="mlTog(\'m\',\''+m.id+'\')" style="padding:4px 6px;font-size:18px;cursor:pointer;color:#e0a020">'+(fm?"★":"☆")+'</span></span></div><div onclick="mlOpen(\''+m.id+'\')" style="cursor:pointer">'+row(0)+row(1)+"</div>";
 if(sm){h+='<div class="row" style="margin:6px 0"><button class="on" onclick="mlGo(\''+m.id+'\')">'+(st==2?"試合を開く":"入力画面を開く")+"</button></div>"+(m.ro?"":mvCard(m,true))}
 return h+"</div>"}
function vMl(){var e=EVC();if(!e)return"";var all=mlList(e),f=mlFav(),n=[0,0,0];all.forEach(function(m){n[mlSt(m)]++});
 var cs={};all.forEach(function(m){if(m.c)cs[m.c]=1});var cl=Object.keys(cs).sort(function(a,b){return a-b});
 var l=all.filter(function(m){var s=mlSt(m);if(mlF=="live"&&s!=1)return false;if(mlF=="done"&&s!=2)return false;if(mlF=="wait"&&s!=0)return false;if(mlF=="fav"&&!((f.m||[]).indexOf(m.id)>=0||(f.t||[]).indexOf(m.sb)>=0))return false;if(mlC&&String(m.c)!=mlC)return false;return true});
 var ch=function(k,v,t){return'<button class="'+(mlF==v?"on":"")+'" onclick="mlSet(\'mlF\',\''+v+'\')">'+t+"</button>"};
 var h='<div class="card"><b>📋 試合一覧</b> <span class="small">全'+all.length+"試合（試合中 "+n[1]+"／終了 "+n[2]+"／未開始 "+n[0]+')</span><div class="ch" style="margin-top:6px">'+ch(0,"all","すべて")+ch(0,"live","試合中")+ch(0,"done","終了")+ch(0,"wait","未開始")+ch(0,"fav","★お気に入り")+"</div>"+(cl.length>1?'<div class="ch"><button class="'+(mlC?"":"on")+'" onclick="mlSet(\'mlC\',\'\')">全コート</button>'+cl.map(function(c){return'<button class="'+(mlC==c?"on":"")+'" onclick="mlSet(\'mlC\',\''+c+'\')">コート'+c+"</button>"}).join("")+"</div>":"")+'<div class="small">☆で試合、🏫で相手チームをお気に入り（この端末だけに保存）。カードをタップすると詳細が開きます。</div></div>';
 return h+(l.length?l.map(function(m){return mlCard(m,mlSel==m.id)}).join(""):'<div class="card small">該当する試合がありません。</div>')}
function vDr(){var e=EVC();if(!e)return"";var all=mlList(e),g={},ks=[];all.forEach(function(m){var k=RL(m)||"試合";if(!g[k]){g[k]=[];ks.push(k)}g[k].push(m)});
 if(!all.length)return'<div class="card small">試合を記録すると、ここに回戦ごとのドローが並びます。</div>';
 return'<div class="card"><b>🌳 ドロー</b> <span class="small">回戦ごと・左から順に（横にスクロール）</span></div><div style="display:flex;gap:10px;overflow-x:auto;padding-bottom:10px;align-items:flex-start">'+ks.map(function(k){return'<div style="min-width:210px;flex:0 0 210px"><div style="background:#3a3a42;color:#fff;border-radius:8px;padding:6px 10px;font-weight:700;margin-bottom:6px">'+esc(k)+" <span style=\"font-weight:400;opacity:.8\">"+g[k].length+"試合</span></div>"+g[k].map(function(m){var st=mlSt(m),w=mlW(m),r=function(i){var sc=m.ro?m.ro[i]:calc(m).g[i];return'<div style="display:flex;justify-content:space-between;gap:6px;font-size:13px;padding:2px 0;'+(w==i+1?"font-weight:700;color:var(--"+(i?"b":"a")+")":(w?"opacity:.55":""))+'"><span>'+esc(mlNm(m,i))+(i?'<span class="small"> '+esc(m.sb||"")+"</span>":"")+"</span><b>"+(st?sc:"")+"</b></div>"};return'<div class="card" style="margin:0 0 6px;padding:8px;'+(st==1?"border-color:#d9605a":"")+'" onclick="mlGo(\''+m.id+'\')">'+(m.c?'<div class="small">コート'+esc(m.c)+(st==1?' <b style="color:#d9605a">● 試合中</b>':"")+"</div>":(st==1?'<div class="small"><b style="color:#d9605a">● 試合中</b></div>':""))+r(0)+r(1)+"</div>"}).join("")+"</div>"}).join("")+"</div>"}
var mlTB0=TABL;TABL=function(e){var l=mlTB0.apply(this,arguments);if(e&&e.tm){var i=0;l.forEach(function(t,q){if(t[2]=="lg"||t[2]=="pg")i=Math.max(i,q+1)});l.splice(i,0,["📋 試合一覧",vMl,"ml"],["🌳 ドロー",vDr,"dr"])}return l};
var mlGb0=gbar;gbar=function(){var k=TBK();return(k=="ml"||k=="dr")?"":mlGb0.apply(this,arguments)};

/* ---- トーナメント表（ドロー）の作成、進行表／自分たちの試合結果の反映 ---- */
function trK(s){return String(s==null?"":s).normalize("NFKC").replace(/[\s　・\/／,，、\-－]/g,"").toLowerCase()}
function trSame(x,y){x=trK(x);y=trK(y);if(!x||!y)return false;return x==y||(x.length>=2&&y.length>=2&&(x.indexOf(y)>=0||y.indexOf(x)>=0))}
function trTok(s){return String(s||"").normalize("NFKC").split(/[\/・,、\s]+/).filter(function(w){return w.length>=2})}
function trSide(X,names,sch){var t=trTok(X),nn=names.filter(Boolean);if(t.length&&nn.length){var hit=0;t.forEach(function(w){if(nn.some(function(n){return trSame(w,n)}))hit++});if(hit&&hit>=Math.min(t.length,nn.length))return true}return!!sch&&trSame(X,sch)}
function trMine(e,X,Y){var r=null;
 db.ms.forEach(function(m){if(r||m.ev!=e.id||m.tz)return;var c=calc(m);if(!m.ro&&!m.log.length)return;var g=m.ro||c.g,s=(m.ro||c.over)?2:1,a=m.a,b=m.b,sa=SA(m),sb=m.sb;
  if(trSide(X,a,sa)&&trSide(Y,b,sb))r={a:g[0],b:g[1],s:s};else if(trSide(Y,a,sa)&&trSide(X,b,sb))r={a:g[1],b:g[0],s:s}});
 if(!r&&typeof tzIds=="function")tzIds(e.id).forEach(function(id){if(r)return;var S=tzState(id);if(!S||!S.decided)return;if(trSame(X,S.T.sa)&&trSame(Y,S.T.sb))r={a:S.wA,b:S.wB,s:2};else if(trSame(Y,S.T.sa)&&trSame(X,S.T.sb))r={a:S.wB,b:S.wA,s:2}});
 return r}
function trPgRes(e,X,Y){var g=pgG(e),r=null;if(!g)return null;
 g.rows.forEach(function(row){row.c.forEach(function(c){if(r||!c.p||c.p.x)return;var t=pgTeams(c.t);if(t.length<2)return;var s=pgSide(c),pa=c.p.a,pb=c.p.b,has=pa!==""&&pa!=null&&pb!==""&&pb!=null;if(!has&&!s)return;
  var o=null;if(trSame(X,t[0])&&trSame(Y,t[1]))o=[+pa,+pb,s=="a"?0:s=="b"?1:null];else if(trSame(Y,t[0])&&trSame(X,t[1]))o=[+pb,+pa,s=="a"?1:s=="b"?0:null];
  if(o)r={a:has?o[0]:null,b:has?o[1]:null,w:o[2],s:2}})});return r}
function trFind(e,X,Y){var r=trMine(e,X,Y),src="スタッツ入力";if(!r||r.s!=2){var q=trPgRes(e,X,Y);if(q){r=q;src="進行表"}else if(r&&r.s==1){return null}}if(!r)return null;
 var w=r.w!=null?r.w:(r.a!=null&&r.b!=null&&r.a>r.b?0:(r.a!=null&&r.b!=null&&r.b>r.a?1:null));return{a:r.a,b:r.b,w:w,src:src}}
/* 進行表に、自分たちの試合（スタッツ入力）の経過・結果を反映 */
function pgSyncMine(e){var g=pgG(e),ch=false;if(!g)return false;
 g.rows.forEach(function(row){row.c.forEach(function(c){var t=pgTeams(c.t);if(t.length<2||(c.p&&c.p.x))return;var p=c.p;if(p&&!p.sy&&(p.s||(p.a!==""&&p.a!=null)||p.w))return;
  var r=trMine(e,t[0],t[1]);if(!r)return;if(!p){p=c.p={s:0,a:"",b:"",w:"",m:""}}
  var w=r.s==2?(r.a>r.b?"a":r.b>r.a?"b":""):"";if(p.s!=r.s||p.a!==r.a||p.b!==r.b||p.w!==w||!p.sy){p.s=r.s;p.a=r.a;p.b=r.b;p.w=w;p.sy=1;ch=true}})});return ch}
var trPgV0=vPg;vPg=function(){var e=EVC();try{if(e&&pgSyncMine(e))sv()}catch(x){}return trPgV0.apply(this,arguments)};
/* リーグ表にも、進行表・スタッツ入力の結果を自動で反映 */
var trLgA0=lgAuto;lgAuto=function(x,y){var r=trLgA0.apply(this,arguments);if(r)return r;var e=EVC();if(!e||!String(x||"").trim()||!String(y||"").trim())return null;var f=trFind(e,x,y);return f&&f.a!=null&&f.b!=null?[f.a,f.b]:null};

/* ---- トーナメント表の作成 ---- */
var trS=null;
function trG(e){if(!e.tn||!e.tn.ls)e.tn={ls:[],i:0};return e.tn}
function trR(){var e=EVC();if(!e||!e.tn||!e.tn.ls.length)return null;return e.tn.ls[Math.min(e.tn.i||0,e.tn.ls.length-1)]}
function trAdd(){var e=EVC(),G=trG(e);G.ls.push({nm:"トーナメント"+(G.ls.length+1),kind:"ペア",n:8,c:2,m:0,ent:[],res:{}});G.i=G.ls.length-1;trS=null;sv();render()}
function trTab(i){trG(EVC()).i=i;trS=null;render()}
function trDelL(){var e=EVC(),G=trG(e);if(!confirm("このトーナメント表を削除しますか？"))return;G.ls.splice(G.i,1);G.i=0;trS=null;sv();render()}
function trSet(k,v){var L=trR();if(!L)return;if(k=="n"){v=Math.round(+v);if(!(v>=2))v=2;if(v>trMx(L))v=trMx(L)}if(k=="mx"){v=Math.max(2,Math.min(512,Math.round(+v)||128));if((L.n|0)>v){L.n=v;L.res={};trS=null}}if(k=="c"||k=="m"){v=Math.max(0,Math.min(4,Math.round(+v)||0))}L[k]=v;if(k=="n"||k=="c"||k=="m"){L.res={};(L.sheets||[]).forEach(function(z){z.res={}});L.ures={};trS=null}sv();render()}
function trEnt(v){var L=trR();if(!L)return;var A=String(v).split(/\n/).map(function(s){return s.trim()}).filter(Boolean).slice(0,trMx(L));L.ent=[];L.af=[];A.forEach(function(s){var p=s.split(/\t|[,，|｜]/);L.ent.push((p[0]||"").trim());L.af.push((p.slice(1).join(" ")||"").trim())});if(L.ent.length>=2&&L.ent.length!=L.n){L.n=L.ent.length;L.res={}}sv();render()}
function trP2(n){var P=2;while(P<n)P*=2;return P}
function trRev(a,k){var b=Math.round(Math.log(k)/Math.LN2),r=0,i;for(i=0;i<b;i++){r=(r<<1)|((a>>i)&1)}return r}
function trSlots(L){var n=Math.max(2,L.n|0),P=trP2(n),B=P-n,sl=[],i;for(i=0;i<P;i++)sl.push(0);
 var cor=[0,P-1,P/2-1,P/2],mid=[P/4,3*P/4-1,P/4-1,3*P/4],seeds=[],used={};
 if(P>=4){for(i=0;i<Math.min(4,L.c|0);i++)seeds.push(cor[i]);for(i=0;i<Math.min(4,L.m|0);i++)seeds.push(mid[i])}else if(L.c)seeds.push(0);
 if(L.sx&&L.sx.length)seeds=L.sx.map(function(q){return q-1}).filter(function(q,i,a){return q>=0&&q<P&&a.indexOf(q)==i});
 seeds.forEach(function(p){var q=p^1;if(B>0&&!used[p]&&!used[q]){sl[q]=-1;used[p]=used[q]=1;B--}});
 if(B>0){var k=P/2,ord=[];for(i=0;i<k;i++)ord.push(i);ord.sort(function(a,b){return trRev(a,k)-trRev(b,k)});ord.forEach(function(q){if(B<=0)return;var a=q*2,b=a+1;if(used[a]||used[b])return;sl[(q%2)?a:b]=-1;used[a]=used[b]=1;B--})}
 var ix=0;sl=sl.map(function(v,i){return v===-1?-1:ix++});
 var seed={};seeds.forEach(function(p){if(sl[p]>=0&&sl[p^1]===-1)seed[sl[p]]=(L.sx&&L.sx.length)?(cor.indexOf(p)>=0?"角":mid.indexOf(p)>=0?"中":"シード"):((L.c>0&&cor.indexOf(p)>=0&&cor.indexOf(p)<(L.c|0))?"角":"中")});
 return{sl:sl,seed:seed,P:P,pos:seeds}}
function trCalc(e,L){var S=trSlots(L),P=S.P,R=Math.round(Math.log(P)/Math.LN2),nm=function(i){return L.ent[i]||((L.kind||"ペア")+(i+1))},lv=[],cur=S.sl.map(function(v){return v}),r,k,no=0;
 for(r=0;r<R;r++){var row=[],nx=[];for(k=0;k<cur.length/2;k++){var A=cur[2*k],B=cur[2*k+1],o={a:A,b:B,w:null,sa:null,sb:null,src:"",no:0},key=r+"-"+k;
   if(A===-1&&B!==-1){o.w=1;o.auto=1}else if(B===-1&&A!==-1){o.w=0;o.auto=1}
   else{if(A!==-1&&B!==-1)o.no=++no;if(A!=null&&B!=null&&A>=0&&B>=0){var mr=L.res&&L.res[key];if(mr){o.w=mr.w;o.sa=mr.a;o.sb=mr.b;o.src="手入力"}else{var f=trFind(e,nm(A),nm(B));if(f&&f.w!=null){o.w=f.w;o.sa=f.a;o.sb=f.b;o.src=f.src}}}}
   nx.push(o.w==0?A:o.w==1?B:(A===-1&&B===-1?-1:null));row.push(o)}lv.push(row);cur=nx}
 return{S:S,P:P,R:R,lv:lv,nm:nm,lb:function(i){var a=(L.af||[])[i];return nm(i).slice(0,16)+(a?" "+a.slice(0,10):"")},champ:cur[0]}}
function trSel(r,k){trS=(trS&&trS.r==r&&trS.k==k)?null:{r:r,k:k,v:[null,null]};if(trS){var C=trCalc(EVC(),trL()),o=C.lv[r][k];if(o.a==null||o.b==null||o.a<0||o.b<0){trS=null;render();return}if(o.sa!=null)trS.v=[o.sa,o.sb]}render()}
function trV(i,n){if(trS){trS.v[i]=n;render()}}
function trClrDown(L,r,k){var R=Math.round(Math.log(trP2(L.tp||L.n))/Math.LN2),q=k>>1,x;for(x=r+1;x<R;x++){delete L.res[x+"-"+q];q>>=1}}
function trPut(w){var L=trL(),s=trS;if(!L||!s)return;var a=s.v[0],b=s.v[1];if(w==null){if(a==null||b==null||a==b)return;w=a>b?0:1}L.res[s.r+"-"+s.k]={w:w,a:a,b:b};trClrDown(L,s.r,s.k);trS=null;sv();render()}
function trDel(){var L=trL(),s=trS;if(!L||!s)return;delete L.res[s.r+"-"+s.k];trClrDown(L,s.r,s.k);trS=null;sv();render()}
function trSvg(L,C){var P=C.P,R=C.R,SH=34,NW=230,CW=72,TOP=18,H=TOP+P/2*SH+10,X0=NW,J=function(r){return NW+(r+1)*CW},xm=NW+(R-1)*CW+44,TW=xm*2,RED="#d9605a",GR="#9aa0a6",h="",ys=[],i,r,k;
 var fx=function(h_,x){return h_?TW-x:x},half=function(i){return i<P/2?0:1},sy=function(i){return TOP+(i%(P/2))*SH+SH/2};
 var yOf=[],names="";
 // level0 y
 var y0=[],cnt=[0,0];for(i=0;i<P;i++){var v0=C.S.sl[i],hq=half(i);if(v0===-1)y0.push(null);else{y0.push(TOP+cnt[hq]*SH+SH/2);cnt[hq]++}}
 for(i=0;i<P;i++)if(y0[i]===null){var pj=y0[i^1];y0[i]=pj!==null?pj:(i>0&&y0[i-1]!==null?y0[i-1]:TOP+SH/2)}
 H=TOP+Math.max(cnt[0],cnt[1],1)*SH+10;
 var yl=[];yl.push(function(){var a=[];for(var q=0;q<P/2;q++)a.push((y0[2*q]+y0[2*q+1])/2);return a}());
 for(r=1;r<R;r++){var pv=yl[r-1],a=[];for(k=0;k<pv.length/2;k++)a.push((pv[2*k]+pv[2*k+1])/2);yl.push(a)}
 var T=function(x,y,t,o){return'<text x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" font-size="'+(o.f||10)+'" fill="'+(o.c||"currentColor")+'"'+(o.b?' font-weight="700"':"")+' text-anchor="'+(o.a||"start")+'">'+esc(t)+"</text>"},Ln=function(x1,y1,x2,y2,red){return'<line x1="'+x1.toFixed(1)+'" y1="'+y1.toFixed(1)+'" x2="'+x2.toFixed(1)+'" y2="'+y2.toFixed(1)+'" stroke="'+(red?RED:GR)+'" stroke-width="'+(red?2.2:1.2)+'"/>'};
 var seedOf=C.S.seed,isRed=function(r,k){var o=C.lv[r][k];if(o.w==null)return false;if(!o.auto)return true;if(r+1>=C.lv.length)return false;var p=C.lv[r+1][k>>1];return p.w==(k&1)&&isRed(r+1,k>>1)};
 // slot lines + names
 for(i=0;i<P;i++){var hh=half(i),v=C.S.sl[i],y=y0[i],adv=false,m0=C.lv[0][i>>1];adv=m0.auto?isRed(0,i>>1):(m0.w!=null&&m0.w==(i&1));
  var xe=R==1?xm:J(0);
  if(v===-1)continue;
  h+=Ln(fx(hh,0),y,fx(hh,xe),y,adv);
  h+=T(fx(hh,4),y-3,((seedOf[v]||C.S.sl[i^1]===-1)?"◆":"")+(v+1)+" "+C.lb(v),{a:hh?"end":"start",b:adv,c:adv?RED:null,f:10})}
 // joints
 for(r=0;r<R;r++){for(k=0;k<C.lv[r].length;k++){var o=C.lv[r][k],hh=r==R-1?0:(k<C.lv[r].length/2?0:1),jx=r==R-1?xm:J(r),ya,yb;
   var prev=r==0?y0:yl[r-1];ya=prev[2*k];yb=prev[2*k+1];var ym=yl[r][k],ex=r==R-1?xm:J(r);
   if(r==R-1){ // 決勝：左右の勝者線を中央でつなぐ
     var lw=C.lv[R-2]?C.lv[R-2][0]:null,rw=C.lv[R-2]?C.lv[R-2][1]:null;
     if(R==1){ya=y0[0];yb=y0[1]}
     var wa=o.w==0,wb=o.w==1;
     h+=Ln(xm,ya,xm,yb,false)+(o.w!=null?Ln(xm,o.w==0?ya:yb,xm,(ya+yb)/2,true):"");
     if(o.sa!=null)h+=T(xm-4,ya-3,String(o.sa),{a:"end",c:wa?RED:null,b:wa,f:10})+T(xm+4,yb-3,String(o.sb),{c:wb?RED:null,b:wb,f:10});
     h+='<circle cx="'+xm+'" cy="'+((ya+yb)/2).toFixed(1)+'" r="9" fill="'+(trS&&trS.r==r&&trS.k==k?"#f2c14e":"#fff")+'" stroke="'+(o.w!=null?RED:GR)+'" stroke-width="1.6" onclick="trSel('+r+","+k+')" style="cursor:pointer"/>'+T(xm,(ya+yb)/2+3.5,o.no?String(o.no):"",{a:"middle",f:9,c:"#333"});
     if(C.champ!=null)h+=T(xm,Math.min(ya,yb)-10,"🏆 "+C.nm(C.champ),{a:"middle",b:true,c:RED,f:11});
     continue}
   var rx=function(x){return fx(hh,x)},sw=hh?"end":"start";
   var rd=isRed(r,k),wa=rd&&o.w==0,wb=rd&&o.w==1,ifr=r==0?0:J(r-1);
   // feeder lines from previous joint (or slot end) to this joint
   h+=Ln(rx(jx),ya,rx(jx),ym,wa)+Ln(rx(jx),yb,rx(jx),ym,wb);
   // output stub
   var nx=(r+1==R-1)?xm:J(r+1);h+=Ln(rx(jx),ym,rx(nx),ym,isRed(r,k));
   if(o.sa!=null){h+=T(rx(jx)+(hh?10:-10),ya-3,String(o.sa),{a:hh?"start":"end",c:wa?RED:null,b:wa,f:10})+T(rx(jx)+(hh?10:-10),yb-3,String(o.sb),{a:hh?"start":"end",c:wb?RED:null,b:wb,f:10})}
   if(o.no||o.auto!==1){var sel=trS&&trS.r==r&&trS.k==k;if(o.no)h+='<circle cx="'+rx(jx).toFixed(1)+'" cy="'+ym.toFixed(1)+'" r="8" fill="'+(sel?"#f2c14e":"#fff")+'" stroke="'+(o.w!=null?RED:GR)+'" stroke-width="1.4" onclick="trSel('+r+","+k+')" style="cursor:pointer"/>'+T(rx(jx),ym+3.2,String(o.no),{a:"middle",f:8.5,c:"#333"})}
  }}
 return'<div style="overflow:auto;background:var(--card,#fff);border-radius:12px;border:1px solid #8884"><svg viewBox="0 0 '+TW+" "+H+'" width="'+TW+'" height="'+H+'" style="display:block;min-width:'+TW+'px">'+h+"</svg></div>"}

var trShI=0;
function trSheetEnds(L,C){var N=Math.max(1,Math.min(8,(L.sh&&L.sh.length+1)||1));if(N<2)return[];var e=[],i;for(i=0;i<N-1;i++){var v=L.sh&&L.sh[i];if(!(v>=1))v=Math.round(L.n*(i+1)/N);e.push(Math.max(1,Math.min(L.n-1,v)))}
 for(i=1;i<e.length;i++)if(e[i]<=e[i-1])e[i]=Math.min(L.n-1,e[i-1]+1);return e}
function trSetSheets(n){var L=trR();if(!L)return;n=Math.max(1,Math.min(8,Math.round(+n)||1));if(n<2){delete L.sh}else{var e=[],i;for(i=1;i<n;i++)e.push(Math.round(L.n*i/n));L.sh=e}trShI=0;trS=null;sv();render()}
function trSetEnd(i,v){var L=trR();if(!L||!L.sh)return;L.sh[i]=Math.round(+v)||1;trShI=Math.min(trShI,L.sh.length);trS=null;sv();render()}
function trSheetList(L,C){var ends=trSheetEnds(L,C);if(!ends.length)return[];var P=C.P,sl=C.S.sl,out=[],start=0,k;
 for(k=0;k<=ends.length;k++){var end;if(k==ends.length)end=P-1;else{end=sl.indexOf(ends[k]-1);if(end<0)end=start}while(end+1<P&&sl[end+1]===-1&&k<ends.length)end++;if(end<start)end=start;
  var n1=-1,n2=-1,i;for(i=start;i<=end;i++)if(sl[i]>=0){if(n1<0)n1=sl[i]+1;n2=sl[i]+1}
  out.push({s:start,e:end,from:n1,to:n2});start=end+1}
 return out}
function trUnits(sh){var u=[],s=sh.s,t;while(s<=sh.e){t=0;while((s%Math.pow(2,t+1)==0)&&(s+Math.pow(2,t+1)-1<=sh.e))t++;u.push({t:t,s:s,sh:sh.i});s+=Math.pow(2,t)}return u}
function trBlock(L,C,leaves,mset,ttl){var SH=32,NW=150,CW=62,TOP=18,J=function(r){return NW+(r+1)*CW},RED="#d9605a",GR="#9aa0a6",h="",kids=function(r,k){return r==0?[[-1,2*k],[-1,2*k+1]]:[[r-1,2*k],[r-1,2*k+1]]},key=function(r,k){return r+":"+k};
 var isM={};mset.forEach(function(q){isM[key(q[0],q[1])]=1});var isL={};leaves.forEach(function(q){isL[key(q.r,q.k)]=q});
 var pos={},idx=0,maxR=0;
 var lay=function(r,kk){var ky=key(r,kk);if(isL[ky]&&!(isM[ky])){pos[ky]=TOP+idx++*SH+SH/2;return pos[ky]}
  var c=kids(r,kk).map(function(q){return lay(q[0],q[1])});pos[ky]=(c[0]+c[1])/2;if(r>maxR)maxR=r;return pos[ky]};
 var roots=[];leaves.forEach(function(q){var r=q.r,k=q.k;if(isM[key(r,k)])return;var par=key(r+1,k>>1);if(!isM[par])roots.push([r,k])});mset.forEach(function(q){var par=key(q[0]+1,q[1]>>1);if(!isM[par])roots.push([q[0],q[1]])});
 // roots in span order
 var span=function(r,k){return k*Math.pow(2,r+1)};roots.sort(function(a,b){return span(a[0],a[1])-span(b[0],b[1])});
 // leaves that are children of drawn matches must be laid out in order: layout by roots in order
 roots.forEach(function(q){lay(q[0],q[1])});
 var T=function(x,y,t,o){return'<text x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" font-size="'+(o.f||10)+'" fill="'+(o.c||"currentColor")+'"'+(o.b?' font-weight="700"':"")+' text-anchor="'+(o.a||"start")+'">'+esc(t)+"</text>"},Ln=function(x1,y1,x2,y2,red){return'<line x1="'+x1.toFixed(1)+'" y1="'+y1.toFixed(1)+'" x2="'+x2.toFixed(1)+'" y2="'+y2.toFixed(1)+'" stroke="'+(red?RED:GR)+'" stroke-width="'+(red?2.2:1.2)+'"/>'};
 var W=J(maxR)+CW+70,H=TOP+idx*SH+10;
 // leaves
 Object.keys(isL).forEach(function(ky){if(isM[ky])return;var q=isL[ky],y=pos[ky];if(y==null)return;var par=key(q.r+1,q.k>>1),pm=isM[par],xe=pm?J(q.r+1):J(q.r<0?0:q.r)+CW,adv=false,lab="",bye=false;
  if(q.r<0){var v=C.S.sl[q.k];if(v===-1){bye=true}else{lab=(v+1)+" "+C.lb(v);if(C.S.seed[v])lab="◆"+lab}var m0=C.lv[0][q.k>>1];adv=m0.w!=null&&m0.w==(q.k&1)}
  else{var o=C.lv[q.r][q.k];adv=o.w!=null;lab=o.w!=null?C.nm(o.w==0?o.a:o.b):(q.lab||"");lab=lab.slice(0,18)}
  var xs=0;h+=Ln(xs,y,xe,y,adv);
  if(bye)h+=T(4,y-3,"BYE",{c:GR,f:9});else if(q.r<0)h+=T(4,y-3,lab,{b:adv,c:adv?RED:null,f:10});else h+=T(4,y-3,(q.lab?q.lab+" ":"")+(adv?lab:""),{c:adv?RED:GR,b:adv,f:10})});
 // matches
 mset.forEach(function(q){var r=q[0],k=q[1],o=C.lv[r][k],y=pos[key(r,k)],ch=kids(r,k),ya=pos[key(ch[0][0],ch[0][1])],yb=pos[key(ch[1][0],ch[1][1])],jx=J(r),wa=o.w==0,wb=o.w==1;
  h+=Ln(jx,ya,jx,y,wa)+Ln(jx,yb,jx,y,wb);
  var par=key(r+1,k>>1),pm=isM[par],xe=pm?J(r+1):jx+CW;h+=Ln(jx,y,xe,y,o.w!=null);
  if(!pm){h+=T(xe+4,y+3,"→",{c:GR,f:11})}
  if(o.sa!=null)h+=T(jx-10,ya-3,String(o.sa),{a:"end",c:wa?RED:null,b:wa,f:10})+T(jx-10,yb-3,String(o.sb),{a:"end",c:wb?RED:null,b:wb,f:10});
  if(o.no){var sel=trS&&trS.r==r&&trS.k==k;h+='<circle cx="'+jx+'" cy="'+y.toFixed(1)+'" r="8" fill="'+(sel?"#f2c14e":"#fff")+'" stroke="'+(o.w!=null?RED:GR)+'" stroke-width="1.4" onclick="trSel('+r+","+k+')" style="cursor:pointer"/>'+T(jx,y+3.2,String(o.no),{a:"middle",f:8.5,c:"#333"})}});
 return'<div style="overflow:auto;background:var(--card,#fff);border-radius:12px;border:1px solid #8884"><div class="small" style="padding:6px 10px">'+esc(ttl)+'</div><svg viewBox="0 0 '+W+" "+H+'" width="'+W+'" height="'+H+'" style="display:block;min-width:'+W+'px">'+h+"</svg></div>"}
function trSheetSvg(L,C){var sh=trSheetList(L,C),i;sh.forEach(function(s,i){s.i=i});var cur=Math.min(trShI,sh.length),P=C.P;
 var allU=[];sh.forEach(function(s){trUnits(s).forEach(function(u){allU.push(u)})});
 if(cur<sh.length){var s=sh[cur],leaves=[],ms=[],U=trUnits(s);
  for(i=s.s;i<=s.e;i++)leaves.push({r:-1,k:i});
  U.forEach(function(u){var t,a;for(t=1;t<=u.t;t++){var cnt=Math.pow(2,u.t-t),base=u.s/Math.pow(2,t);for(a=0;a<cnt;a++)ms.push([t-1,base+a])}});
  return trBlock(L,C,leaves,ms,(cur+1)+"枚目："+(s.from>0?"エントリー"+s.from+"〜"+s.to+"番":"")+"（勝者は上位ブロックへ →）")}
 // 上位ブロック
 var leaves2=[],set={},ms2=[];allU.forEach(function(u){var r=u.t==0?-1:u.t-1,k=u.t==0?u.s:u.s/Math.pow(2,u.t);leaves2.push({r:r,k:k,lab:(u.sh+1)+"枚目の勝者"})});
 var isLeaf={};leaves2.forEach(function(q){isLeaf[q.r+":"+q.k]=1});
 leaves2.forEach(function(q){var r=q.r+1,k=q.k>>1;while(r<C.R){var ky=r+":"+k;if(!set[ky]){set[ky]=1;ms2.push([r,k])}r++;k>>=1}});
 ms2=ms2.filter(function(q){return!isLeaf[q[0]+":"+q[1]]});
 return trBlock(L,C,leaves2,ms2,"上位ブロック（各シートの勝者が戦う）")}
function trNum(fn,n,mn,mx){return'<div class="row" style="align-items:center"><button style="flex:none;width:48px" onclick="'+fn+"("+Math.max(mn,n-1)+')">−</button><input type="number" inputmode="numeric" value="'+n+'" style="text-align:center;font-weight:700" onchange="'+fn+'(+this.value)"><button style="flex:none;width:48px" onclick="'+fn+"("+Math.min(mx,n+1)+')">＋</button></div>'}
function trUI(){var e=EVC(),G=trG(e),L=trL(),h='<div class="card"><b>🌳 トーナメント表</b> <span class="small">出場数・シードを入れると組み合わせ表ができ、進行表やスタッツ入力の結果が赤いラインで反映されます。</span><div class="ch" style="margin-top:6px">'+G.ls.map(function(l,i){return'<button class="'+(i==G.i?"on":"")+'" onclick="trTab('+i+')">'+esc(l.nm)+"</button>"}).join("")+'<button onclick="trAdd()">＋ 追加</button></div></div>';
 if(!L)return h+'<div class="card small">「＋ 追加」から、男子ダブルス・女子ダブルス・団体戦などのトーナメント表を作れます。</div>';
 var C=trCalc(e,L),by=C.P-L.n;
 h+='<div class="card"><label>名前（例: 男子ダブルス）</label><input value="'+esc(L.nm)+'" onchange="trSet(\'nm\',this.value)"><div class="ch"><button class="'+(L.kind!="団体"?"on":"")+'" onclick="trSet(\'kind\',\'ペア\')">ペア</button><button class="'+(L.kind=="団体"?"on":"")+'" onclick="trSet(\'kind\',\'団体\')">団体（チーム）</button></div><h3>出場数（'+(L.kind=="団体"?"チーム数":"ペア数")+')</h3>'+trNum("trSet.bind(null,'n')",L.n,2,trMx(L))+'<div class="small">'+C.P+"枠・不戦勝（BYE）"+by+'</div><h3>角シードの数（四隅）</h3><div class="ch">'+[0,1,2,3,4].map(function(v){return'<button class="'+((L.c|0)==v?"on":"")+'" onclick="trSet(\'c\','+v+')">'+v+"</button>"}).join("")+'</div><h3>中シードの数（各ブロックの中央）</h3><div class="ch">'+[0,1,2,3,4].map(function(v){return'<button class="'+((L.m|0)==v?"on":"")+'" onclick="trSet(\'m\','+v+')">'+v+"</button>"}).join("")+'</div><div class="small">シードの選手は1回戦が免除され、2回戦から登場します（表では◆）。人数が2のべき乗でないときは、ほかの選手も同様に2回戦から入ります。</div>'+trShUI(L)+'<h3>出場者（1行に1つ・組み合わせ表の上から順、BYEは除く）</h3><textarea rows="6" style="width:100%" placeholder="例:\n川崎康平/黒坂卓矢 日本体育大学\n内本隆文/上松俊貴 NTT西日本" onchange="trEnt(this.value)">'+esc((L.ent||[]).join("\n"))+'</textarea><div class="small">行数に合わせて出場数が変わります。名前が進行表と同じなら、結果が自動で入ります。</div><div class="row" style="margin-top:6px"><button onclick="trDelL()">🗑 このトーナメントを削除</button></div></div>';
 if(L.sh&&L.sh.length){var SHL=trSheetList(L,C);h+='<div class="ch" style="margin-top:8px">'+SHL.map(function(z,i){return'<button class="'+(trShI==i?"on":"")+'" onclick="trShI='+i+';trS=null;render()">'+(i+1)+"枚目"+(z.from>0?" ("+z.from+"〜"+z.to+")":"")+"</button>"}).join("")+'<button class="'+(trShI>=SHL.length?"on":"")+'" onclick="trShI='+SHL.length+';trS=null;render()">上位ブロック</button></div>'+trSheetSvg(L,C)}else h+=trShTabs(L)+trSvg(L,C);
 if(C.champ!=null)h+='<div class="card" style="margin-top:8px"><b>🏆 優勝: '+esc(C.nm(C.champ))+"</b></div>";
 if(trS){var o=C.lv[trS.r]&&C.lv[trS.r][trS.k];if(o&&o.a>=0&&o.b>=0){var v=trS.v,nm=[0,1,2,3,4,5,6,7,8,9];
  h+='<div class="card" style="border:2px solid var(--ac);margin-top:8px"><b>第'+o.no+"試合</b>"+(o.src?' <span class="small">（'+esc(o.src)+"の結果）</span>":"")+'<h3 style="color:var(--a)">'+esc(C.nm(o.a))+"</h3><div class=\"ch\">"+nm.map(function(k){return lgBtn(v[0]===k,k,"trV(0,"+k+")")}).join("")+'</div><h3 style="color:var(--b)">'+esc(C.nm(o.b))+'</h3><div class="ch">'+nm.map(function(k){return lgBtn(v[1]===k,k,"trV(1,"+k+")")}).join("")+'</div><div class="row" style="margin-top:8px;flex-wrap:wrap"><button class="blk" onclick="trPut()" style="'+(v[0]!=null&&v[1]!=null&&v[0]!=v[1]?"":"opacity:.4")+'">ゲーム数で決定</button><button onclick="trPut(0)">'+esc(C.nm(o.a))+'の勝ち</button><button onclick="trPut(1)">'+esc(C.nm(o.b))+'の勝ち</button><button onclick="trDel()">結果を消す</button><button onclick="trS=null;render()">閉じる</button></div></div>'}}
 return h}
var trDr0=vDr;vDr=function(){var e=EVC();return trUI()+(e&&mlList(e).length?'<h3 style="margin:14px 2px 4px">回戦ごとの一覧（記録した試合）</h3>'+trDr0.apply(this,arguments):"")};

/* ---- カード進行表・チーム別の試合一覧・ドロー拡張（出場数の上限／シード位置／選手名と所属／コート割り振り） ---- */
function trMx(L){return Math.max(2,Math.min(512,(L&&L.mx)|0||128))}
function cdSet(k,v){window[k]=v;render()}
/* 団体戦の試合コード: ダブルス→D1、シングルス→S1、2本目のダブルス→D2 …（形式に合わせて変わる） */
function cdCodes(kinds){var c={d:0,s:0};return kinds.map(function(k){k=k=="s"?"s":"d";c[k]++;return(k=="s"?"S":"D")+c[k]})}
function cdKinds(e){var f=String(e.fk||"").toUpperCase().replace(/[^DS]/g,"");if(f)return f.toLowerCase().split("");var ks=null;tzIds(e.id).forEach(function(id){if(ks)return;var S=tzState(id);if(S&&S.T.sl&&S.T.sl.length&&S.T.f!="wn")ks=S.T.sl.map(function(s){return s.k})});return ks||["d","s","d"]}
var cdTz0=tzLab;tzLab=function(z){if(z&&z.f!="wn"&&z.sl&&z.sl.length&&z.sl[z.i||0]){var c=cdCodes(z.sl.map(function(s){return s.k}))[z.i||0];return c+"（"+(z.sl[z.i||0].k=="s"?"シングルス":"ダブルス")+"）"}return cdTz0.apply(this,arguments)};
function cdPh(n){return /勝者|^第[\d?？]*試合|^BYE$|^未定$|^-+$/.test(String(n||"").trim())}
function cdTeamList(e){var o=[],add=function(n){n=String(n||"").trim();if(!n||cdPh(n))return;if(!o.some(function(x){return trSame(x,n)}))o.push(n)};
 String(e.tl||"").split(/\n/).forEach(add);cdGrids(e).forEach(function(g){g.rows.forEach(function(r){r.c.forEach(function(c){pgTeams(c.t).forEach(add)})})});
 tzIds(e.id).forEach(function(id){var S=tzState(id);if(S){add(S.T.sa);add(S.T.sb)}});return o}
function cdTies(e){var o=[];
 cdGrids(e).forEach(function(g){g.rows.forEach(function(r,ri){r.c.forEach(function(c,ci){var tm=pgTeams(c.t),p=c.p||{};if(tm.length<2||p.x||(c.cd&&c.sb>0)||cdPh(tm[0])||cdPh(tm[1]))return;var has=p.a!==""&&p.a!=null&&p.b!==""&&p.b!=null;o.push({x:tm[0],y:tm[1],a:has?+p.a:null,b:has?+p.b:null,s:p.s||0,subs:null,co:g.cols[ci]||"",n:ri+1})})})});
 tzIds(e.id).forEach(function(id){var S=tzState(id);if(!S)return;var T=S.T,kinds=(T.sl&&T.sl.length&&T.f!="wn")?T.sl.map(function(s){return s.k}):null,len=Math.max(kinds?kinds.length:0,S.slots.length),cd=kinds?cdCodes(kinds):null,subs=[];
  for(var i=0;i<len;i++){var sl=S.slots.filter(function(z){return z.i==i})[0],code=cd?cd[i]:"第"+(i+1)+"戦";
   if(!sl||!sl.m){subs.push({code:code,k:kinds?kinds[i]:"d",s:0});continue}
   var m=sl.m,sw=!!m.sa&&!trSame(m.sa,T.sa)&&trSame(m.sa,T.sb),gm=m.ro||calc(m).g,st=(m.ro||calc(m).over)?2:(m.log&&m.log.length?1:0),A=(m.a||[]).filter(Boolean),B=(m.b||[]).filter(Boolean);
   subs.push({code:code,k:m.sg?"s":"d",s:st,id:m.id,pa:sw?B:A,pb:sw?A:B,a:sw?gm[1]:gm[0],b:sw?gm[0]:gm[1]})}
  var d=!!(S.decided||S.finished),t={x:T.sa,y:T.sb,a:S.wA,b:S.wB,s:d?2:(S.live||S.slots.length?1:0),subs:subs,own:1,co:"",n:0};
  var q=-1;o.forEach(function(z,i){if(q<0&&!z.own&&((trSame(z.x,T.sa)&&trSame(z.y,T.sb))||(trSame(z.x,T.sb)&&trSame(z.y,T.sa))))q=i});if(q>=0){t.co=o[q].co;t.n=o[q].n;o[q]=t}else o.push(t)});
 return o}
function cdSc(t,from){var sw=from&&!t.sw?0:0;return t}
function cdTeamsH(e){var T=cdTeamList(e);if(T.length<2)return"";var ties=cdTies(e),f=mlFav(),kinds=cdKinds(e),codes=cdCodes(kinds),
 h='<div class="card"><b>🏫 チーム別の試合一覧</b> <span class="small">チームをタップすると対戦が開き、対戦をタップすると団体戦の内訳（D1・S1…）が見られます。</span><details style="margin-top:6px"><summary class="small">設定（チーム番号・試合の形式）</summary><label>チーム一覧（1行に1チーム。上から1・2・3…の番号になります。空なら進行表から自動）</label><textarea rows="5" style="width:100%" onchange="EVC().tl=this.value;sv();render()">'+esc(e.tl||T.join("\n"))+'</textarea><label>団体戦の形式（D=ダブルス S=シングルス。例 DSD / SDD / DSDSD。空なら自分たちの団体戦に合わせる）</label><input value="'+esc(e.fk||"")+'" placeholder="'+kinds.map(function(k){return k.toUpperCase()}).join("")+'" onchange="EVC().fk=this.value;sv();render()"><div class="small">今の形式: '+codes.join(" ・ ")+"</div></details></div>";
 T.forEach(function(nm,i){var open=cdOT==nm,on=f.t&&f.t.indexOf(nm)>=0;
  h+='<div class="card" style="padding:0;overflow:hidden"><div style="display:flex;align-items:center;gap:8px;padding:12px" onclick="cdTog('+i+')"><span style="opacity:.6;min-width:1.4em">'+(i+1)+'</span><b style="flex:1">'+esc(nm)+'</b><span onclick="event.stopPropagation();mlTog(\'t\',\''+nm.replace(/'/g,"\\'")+'\')" style="font-size:20px;color:#e0a020">'+(on?"★":"☆")+'</span><span style="opacity:.6">'+(open?"▲":"▼")+"</span></div>";
  if(open){var mine=ties.filter(function(t){return trSame(t.x,nm)||trSame(t.y,nm)});h+='<div style="padding:0 10px 10px">'+(mine.length?"":'<div class="small" style="padding:6px">まだ対戦がありません</div>')+mine.map(function(t){var rev=!trSame(t.x,nm),op=rev?t.x:t.y,oi=-1;T.forEach(function(z,j){if(trSame(z,op))oi=j});
   var sa=rev?t.b:t.a,sb=rev?t.a:t.b,ks=t.subs?t.subs:codes.map(function(c,j){return{code:c,s:0}}),idx=ties.indexOf(t);
   var chips=ks.map(function(z){var win=z.s==2&&z.a!=null&&z.b!=null&&((rev?z.b>z.a:z.a>z.b));return'<span style="display:inline-block;margin:0 4px 0 0;padding:2px 8px;border-radius:10px;font-size:11px;background:'+(win?"#d6e8f5;color:#1f5f7a;font-weight:700":"#eee")+'">'+z.code+"</span>"}).join("");
   return'<div class="card" style="margin:6px 0;padding:10px" onclick="cdSet(\'cdOP\','+idx+')"><div style="display:flex;justify-content:space-between" class="small"><span>'+esc(t.co?t.co+"コート ":"")+"団体戦</span><span>"+(t.s==2?"終了済み":t.s==1?'<b style="color:#1f5f7a">進行中</b>':"未開始")+'</span></div><div style="font-weight:700;margin:3px 0">vs. '+(oi>=0?(oi+1)+"　":"")+esc(op)+'</div><div style="display:flex;align-items:center;gap:8px"><span style="font-size:26px;font-weight:700">'+(sa==null?"-":sa)+'<span style="font-size:18px">-'+(sb==null?"-":sb)+"</span></span><span>"+chips+'</span><span class="small" style="margin-left:auto">対戦を見る →</span></div></div>'}).join("")+"</div>"}
  h+="</div>"});return h}
var cdOT=null,cdOP=null;
function cdTog(i){var T=cdTeamList(EVC());cdOT=cdOT==T[i]?null:T[i];render()}
function cdQ(n){return n}
function cdTieH(t,flip){var T=cdTeamList(EVC()),X=flip?t.y:t.x,Y=flip?t.x:t.y,sa=flip?t.b:t.a,sb=flip?t.a:t.b,ix=-1,iy=-1,kinds=cdKinds(EVC()),subs=t.subs||cdCodes(kinds).map(function(c){return{code:c,s:0}});
 T.forEach(function(z,j){if(trSame(z,X))ix=j;if(trSame(z,Y))iy=j});
 var st=t.s==2?"終了":t.s==1?"進行中":"未開始",chip=function(x){return'<span style="padding:2px 10px;border-radius:12px;background:#eee;font-size:12px">'+x+"</span>"};
 var h='<div class="card" style="margin:6px 0;padding:12px"><div class="small" style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">団体戦'+(t.co?" ・ "+esc(t.co)+"コート":"")+" "+chip(st)+'</div><div style="display:flex;align-items:center;gap:8px;margin-top:8px"><div style="flex:1;display:flex;align-items:center;gap:6px;min-width:0">'+(ix>=0?'<span style="padding:1px 7px;border-radius:6px;background:#eee;font-size:12px">'+(ix+1)+"</span>":"")+'<b style="word-break:break-all">'+esc(X)+'</b></div><div style="font-size:30px;font-weight:700;white-space:nowrap">'+(sa==null?"-":sa)+'<span style="font-size:20px"> - '+(sb==null?"-":sb)+'</span></div><div style="flex:1;display:flex;align-items:center;gap:6px;justify-content:flex-end;min-width:0"><b style="word-break:break-all;text-align:right">'+esc(Y)+"</b>"+(iy>=0?'<span style="padding:1px 7px;border-radius:6px;background:#eee;font-size:12px">'+(iy+1)+"</span>":"")+"</div></div></div>";
 subs.forEach(function(z){var pa=flip?z.pb:z.pa,pb=flip?z.pa:z.pb,za=flip?z.b:z.a,zb=flip?z.a:z.b,sc=z.s&&za!=null&&zb!=null?za+'<span style="font-size:16px">-'+zb+"</span>":"-";
  h+='<div class="card" style="margin:6px 0;padding:12px"><div style="display:flex;justify-content:space-between;align-items:center"><span style="display:inline-flex;gap:8px;align-items:center"><b style="padding:2px 10px;border-radius:12px;background:#eee">'+z.code+'</b><span class="small">'+(z.k=="s"?"シングルス":"ダブルス")+'</span></span><span class="small">'+(z.s==2?"終了":z.s==1?"進行中":"未開始")+'</span></div><div style="display:flex;align-items:center;gap:8px;margin:10px 0 4px"><div style="flex:1;text-align:center;font-size:13px;line-height:1.5">'+((pa||[]).map(esc).join("<br>")||"-")+'</div><div style="min-width:96px;text-align:center;border:1px solid var(--bd);border-radius:8px;padding:8px;font-size:26px;font-weight:700">'+sc+'</div><div style="flex:1;text-align:center;font-size:13px;line-height:1.5">'+((pb||[]).map(esc).join("<br>")||"-")+"</div></div>"+(z.id?'<div style="text-align:right"><a onclick="cdOP=null;mlGo(\''+z.id+'\')" style="font-weight:700;cursor:pointer">詳細を見る →</a></div>':"")+"</div>"});
 return h+(t.own?"":'<div class="small">個別の内訳は、自分たちの団体戦を入力したときだけ表示されます。</div>')}
function cdModal(e){if(cdOP==null)return"";var t=cdTies(e)[cdOP];if(!t)return"";
 return'<div onclick="cdSet(\'cdOP\',null)" style="position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:50;display:flex;align-items:center;justify-content:center;padding:12px"><div onclick="event.stopPropagation()" style="background:var(--card);border-radius:16px;max-width:560px;width:100%;max-height:86vh;overflow:auto;padding:12px"><div style="text-align:right"><button onclick="cdSet(\'cdOP\',null)" style="padding:4px 12px">✕</button></div>'+cdTieH(t,false)+"</div></div>"}
var cdMl0=vMl;vMl=function(){var e=EVC(),h=cdMl0.apply(this,arguments),t="";try{t=cdTeamsH(e)+cdModal(e)}catch(x){}return t?t+'<div class="small" style="margin:10px 0 2px">▼ 個別の試合</div>'+h:h};

/* 進行表: カード表示 */
var cdPgV="card",cdPal=["#f6e6f3","#f6eddf","#fcf1c6","#fbe0e0","#dff0fb","#e1f4e1","#e6e4fa","#ffe3cf","#d9f2ef","#efe0cc","#e9f0c9","#fbdcec","#d6e4ff","#e8dcf5","#fff0b8","#d8efd0"];
function cdPgCards(e,g){var cgm={},cgn=0,gi=cdGrids(e).indexOf(g._src||g),T=cdTeamList(e),ties=cdTies(e),hasL=g.rows.some(function(r){return r.l});
 var num=function(n){var k=cdEnNo(e,n);if(k)return k;var i=-1;T.forEach(function(z,j){if(i<0&&trSame(z,n))i=j});return i>=0?i+1:""};
 var h='<div class="card sc" style="padding:6px"><table style="width:auto;border-collapse:separate;border-spacing:0"><tr>'+(hasL?'<th style="background:#2f3140;color:#fff;padding:8px;min-width:30px">#</th>':"")+g.cols.map(function(c){return'<th style="background:#2f3140;color:#fff;padding:10px 12px;min-width:190px;font-size:15px">'+esc(c)+"</th>"}).join("")+"</tr>";
 g.rows.forEach(function(r,ri){h+="<tr>"+(hasL?'<th style="background:#2f3140;color:#fff;padding:8px;font-size:15px">'+esc(r.l||"")+"</th>":"")+r.c.map(function(c,ci){var p=c.p||{},tm=pgTeams(c.t),s=p.s||0,bg="#fff";
   if(!String(c.t||"").trim()||p.x)return'<td colspan="'+(c.s||1)+'" data-ri="'+ri+'" data-ci="'+ci+'" data-gi="'+gi+'" style="padding:6px;min-height:40px"></td>';
   var has=p.a!==""&&p.a!=null&&p.b!==""&&p.b!=null,sd=pgSide(c),tie=tm.length>1?ties.filter(function(t){return trSame(t.x,tm[0])&&trSame(t.y,tm[1])})[0]:null,rv=false;if(!tie&&tm.length>1){tie=ties.filter(function(t){return trSame(t.x,tm[1])&&trSame(t.y,tm[0])})[0]||null;rv=!!tie}
   var sub=c.cd&&tie&&tie.subs?tie.subs[c.sb]:null;if(c.cd&&c.sb>0){has=!!(sub&&sub.s&&sub.a!=null);s=sub?sub.s:0}else if(sub&&sub.s&&sub.a!=null&&!has){has=true}
   if(c.cd||(tie&&tie.subs&&tie.subs.length)){var gk=c.mk?String(c.mk).split("#")[0]:(tie?"t"+tm.join("|"):"c"+ri+","+ci);if(cgm[gk]==null)cgm[gk]=cgn++;bg=cdPal[cgm[gk]%cdPal.length]}
   var sel=pgSel==(c._o?c._o[0]:ri)+","+(c._o?c._o[1]:ci)?"outline:3px solid var(--ac);":"";
   var cur=c.cd?sub:(tie&&tie.subs?tie.subs.filter(function(z){return z.s==1})[0]||null:null);
   var row=function(i){var n=tm[i]||"",sc=has?(c.cd&&sub&&sub.s&&sub.a!=null?((i^rv)?sub.b:sub.a):(i?p.b:p.a)):"",win=sd&&sd==(i?"b":"a"),pl=cur?((i^rv)?cur.pb:cur.pa):null;return'<div style="display:flex;align-items:center;gap:8px;padding:5px 4px"><span style="opacity:.6;min-width:1.2em">'+num(n)+'</span><div style="flex:1;min-width:0"><div style="font-weight:700;font-size:15px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+esc(n)+"</div>"+(pl&&pl.length?'<div style="font-size:11px;opacity:.75">'+esc(pl.join(" / "))+"</div>":"")+'</div><span style="min-width:30px;text-align:center;border-radius:6px;padding:4px 6px;font-weight:700;font-size:17px;background:#e4e4e8;'+(win?"color:#d4165c":"")+'">'+(has?sc:"")+"</span></div>"};
   return'<td colspan="'+(c.s||1)+'" data-ri="'+(c._o?c._o[0]:ri)+'" data-ci="'+(c._o?c._o[1]:ci)+'" data-gi="'+gi+'" data-mk="'+esc(c.mk||"")+'" onclick="pgPick('+(c._o?c._o[0]:ri)+","+(c._o?c._o[1]:ci)+')" style="padding:6px;vertical-align:top"><div style="background:'+bg+";border-radius:16px;padding:8px 10px;box-shadow:0 1px 4px rgba(0,0,0,.12);"+sel+'"><div style="display:flex;justify-content:space-between;align-items:center;font-size:12px"><span style="background:#fff;border-radius:6px;padding:2px 8px;font-weight:700;border-left:4px solid '+(/女/.test(c.cat||"")?"#e0709a":/男/.test(c.cat||"")?"#4a7fd4":"#bbb")+'">'+(c.cd?c.cd+" ・ ":"")+(s==2?"終了":s==1?"進行中":"未開始")+(c.cat?" ・ "+esc(c.cat):"")+(p.g?" ・ "+esc(p.g):"")+'</span><span style="opacity:.7">'+esc(p.m||"")+'</span></div>'+(c.rdn?'<div class="small" style="margin:3px 2px 0;opacity:.75">'+esc(c.rdn)+"</div>":"")+'<div style="background:rgba(255,255,255,.65);border-radius:10px;margin-top:6px;padding:2px 4px">'+(c.by?'<div style="text-align:center;padding:10px;font-weight:700;opacity:.6">BYE（対戦なし）</div>':tm.length>1?row(0)+row(1):esc(c.t))+"</div></div></td>"}).join("")+"</tr>"});
 return h+"</table></div>"}
var cdPg0=vPg;vPg=function(){var h=cdPg0.apply(this,arguments),e=EVC(),g=pgG(e);if(!g||pgEd)return h;
 var a=h.indexOf('<div class="card sc" style="padding:4px"><table'),b=a<0?-1:h.indexOf("</table></div>",a);if(b<0)return h;
 var tg='<div class="ch" style="margin:0 0 8px"><button class="'+(cdPgV=="card"?"on":"")+'" onclick="cdSet(\'cdPgV\',\'card\')">カード表示</button><button class="'+(cdPgV!="card"?"on":"")+'" onclick="cdSet(\'cdPgV\',\'tbl\')">表の表示</button>'+(cdPgV=="card"?cdPSbar():"")+'</div>';
 if(cdPgV!="card")return h.slice(0,a)+tg+h.slice(a);
 var out=h.slice(0,a)+tg+cdPgCards(e,g)+h.slice(b+14);var M="";try{M=cdModal(e)}catch(x){}return out+M};

/* ドロー: 出場者(名前と所属を別)・出場数の上限・シード位置・コート割り振り */
function cdEn(i,f,v){var L=trR();if(!L)return;L.ent=L.ent||[];L.af=L.af||[];var A=f?L.af:L.ent;while(A.length<=i)A.push("");A[i]=String(v).trim();while(L.ent.length<(L.n|0))L.ent.push("");while(L.af.length<(L.n|0))L.af.push("");sv();cdEnD=1}
var cdEnD=0,cdEnOpen=false;
function cdEnKey(ev,i,f){if(ev.key!="Enter")return;ev.preventDefault();var q=document.querySelector('[data-en="'+(f?(i+1)+",0":i+",1")+'"]');if(q)q.focus();else ev.target.blur()}
document.addEventListener("focusout",function(ev){if(!cdEnD)return;var t=ev.relatedTarget;if(t&&t.getAttribute&&t.getAttribute("data-en"))return;setTimeout(function(){var a=document.activeElement;if(a&&a.getAttribute&&a.getAttribute("data-en"))return;if(cdEnD){cdEnD=0;render()}},150)});
function cdSxEdit(i,v){var L=trL();if(!L)return;var S=trSlots(L);if(!L.sx)L.sx=S.pos.map(function(p){return p+1});if(i<0)L.sx.push(1);else if(v===null)L.sx.splice(i,1);else L.sx[i]=Math.max(1,Math.min(S.P,Math.round(+v)||1));L.res={};trS=null;sv();render()}
function cdSxAuto(){var L=trL();if(!L)return;delete L.sx;L.res={};trS=null;sv();render()}
function cdCl(L){return String(L.cl||"A,B,C,D").split(/[,、，\s]+/).filter(Boolean)}
function cdCm(key,f,v){var L=trR();if(!L)return;L.cm=L.cm||{};var z=L.cm[key]||(L.cm[key]={c:"",o:0});z[f]=f=="o"?Math.max(0,Math.round(+v)||0):v;if(!z.c&&!z.o)delete L.cm[key];cdBuild(true);sv();render()}
function cdMs(C){var a=[];C.lv.forEach(function(row,r){row.forEach(function(o,k){if(o.no)a.push({r:r,k:k,o:o,key:r+"-"+k})})});return a}
function cdSide(C,r,k,s){var o=C.lv[r][k],v=s?o.b:o.a;if(v!=null&&v>=0)return C.nm(v);if(r>0){var c=C.lv[r-1][2*k+s];if(c.no)return"第"+c.no+"試合の勝者";if(c.b===-1)return cdSide(C,r-1,2*k+s,0);if(c.a===-1)return cdSide(C,r-1,2*k+s,1);return"第?試合の勝者"}return"BYE"}
function cdAuto(){var e=EVC(),L=trL();if(!e||!L)return;var C=trCalc(e,L),cs=cdCl(L),ms=cdMs(C);L.cm={};ms.forEach(function(z,i){L.cm[z.key]={c:cs[i%cs.length],o:Math.floor(i/cs.length)+1}});cdBuild(false);sv();render()}
function cdSetCl(v){var L=trR();if(!L)return;L.cl=v;sv();render()}
function cdBuild(quiet){var e=EVC(),L=trL();if(!e||!L||!L.cm)return;var g0=pgG(e);if(quiet&&!(g0&&g0.ft))return;
 if(!quiet&&g0&&!g0.ft&&!confirm("今の進行表を、トーナメントのコート割り振りで作り直します。続けますか？"))return;
 var C=trCalc(e,L),cs=cdCl(L),old={};if(g0)g0.rows.forEach(function(r){r.c.forEach(function(c){if(c.mk&&c.p)old[c.mk]=c.p})});
 var mo=0,cells={};cdMs(C).forEach(function(z){var m=L.cm[z.key];if(!m||!m.c||!m.o)return;var ci=cs.indexOf(m.c);if(ci<0)return;mo=Math.max(mo,m.o);cells[(m.o-1)+","+ci]=z});
 var rows=[],i,j;for(i=0;i<mo;i++){var r={l:String(i+1),c:[]};for(j=0;j<cs.length;j++){var z=cells[i+","+j];if(z){var c={t:cdSide(C,z.r,z.k,0)+" vs "+cdSide(C,z.r,z.k,1),mk:z.key};if(old[z.key])c.p=old[z.key];r.c.push(c)}else r.c.push({t:""})}rows.push(r)}
 e.pg={cols:cs.slice(),rows:rows,t:L.nm+" 進行表",corner:"#",u:Date.now(),ft:1}}
var cdPut0=trPut,cdDel0=trDel;trPut=function(){cdPut0.apply(this,arguments);try{cdBuild(true)}catch(x){}};trDel=function(){cdDel0.apply(this,arguments);try{cdBuild(true)}catch(x){}};
var cdUI0=trUI;trUI=function(){var h=cdUI0.apply(this,arguments),L=trL();if(!L)return h;var e=EVC(),C=trCalc(e,L),S=C.S,a=h.indexOf("<h3>出場者"),b=h.indexOf('<div class="row" style="margin-top:6px"><button onclick="trDelL()">');if(a<0||b<0)return h;
 var I='style="margin:0;padding:6px;min-width:0"',x='<h3>出場数の上限（あなたが設定）</h3><div class="row" style="align-items:center"><input type="number" inputmode="numeric" value="'+trMx(L)+'" style="width:6em;text-align:center" onchange="trSet(\'mx\',this.value)"><span class="small">まで（最大512）。出場数・出場者の入力はこの数までです。</span></div>';
 x+='<h3>シードの位置（細かく調整）</h3><div class="small">枠の番号は表の上から1〜'+S.P+'。シードの相手が不戦勝（BYE）になります。</div>'+S.pos.map(function(p,i){var t=S.sl[p],nm=S.seed[t];return'<div class="row" style="align-items:center;margin:3px 0"><span style="min-width:5.5em">シード'+(i+1)+(nm?"（"+nm+"）":"")+'</span><input type="number" inputmode="numeric" value="'+(p+1)+'" style="width:5em;text-align:center" onchange="cdSxEdit('+i+',this.value)"><span>番の枠</span><button style="flex:none;padding:4px 10px" onclick="cdSxEdit('+i+',null)">✕</button></div>'}).join("")+'<div class="row"><button onclick="cdSxEdit(-1)">＋ シードを追加</button><button onclick="cdSxAuto()">角・中の数から自動に戻す</button></div>';
 x+='<h3>出場者（名前と所属は別々に）</h3><details '+(L.n<=32||cdEnOpen?"open":"")+" ontoggle=\"cdEnOpen=this.open\"><summary class=\"small\">"+L.n+"件を入力・修正</summary>"+Array.apply(null,Array(L.n|0)).map(function(_,i){return'<div style="display:flex;gap:6px;margin:3px 0;align-items:center"><span style="min-width:2.4em;text-align:right;opacity:.7">'+(i+1)+'</span><input '+I+' placeholder="名前（ペアは 山田/鈴木）" data-en="'+i+',0" enterkeyhint="next" onkeydown="cdEnKey(event,'+i+',0)" value="'+esc((L.ent||[])[i]||"")+'" onchange="cdEn('+i+',0,this.value)"><input '+I+' style="margin:0;padding:6px;min-width:0;max-width:40%" placeholder="所属" data-en="'+i+',1" enterkeyhint="next" onkeydown="cdEnKey(event,'+i+',1)" value="'+esc((L.af||[])[i]||"")+'" onchange="cdEn('+i+',1,this.value)"></div>'}).join("")+'</details><details><summary class="small">まとめて貼り付け（1行に1つ。名前と所属はタブかカンマで区切る）</summary><textarea rows="6" style="width:100%" placeholder="山田/鈴木, 日本体育大学" onchange="trEnt(this.value)">'+esc((L.ent||[]).map(function(n,i){return n+((L.af||[])[i]?"\t"+L.af[i]:"")}).join("\n"))+'</textarea></details><div class="small">名前が進行表と同じなら、結果が自動で入ります（所属は表示用）。</div>';
 var cs=cdCl(L),ms=cdAllMs(e,trR());
 x+='<h3>コートの割り振り</h3><label>コート名（カンマ区切り）</label><input value="'+esc(cs.join(","))+'" onchange="cdSetCl(this.value)"><div class="small">全'+ms.length+'試合。試合の丸をタップすると、1試合ずつコートと順番も決められます。</div><div class="row"><button onclick="cdAuto()">自動で割り振る</button><button class="on" onclick="cdBuild(false);sv();render()">進行表に反映</button></div>'+(L.cm&&Object.keys(L.cm).length?'<div class="small">割り振り済み '+Object.keys(L.cm).length+"試合。以降の結果は進行表にも反映されます。</div>":"");
 return h.slice(0,a)+x+h.slice(b)};
var cdUI1=trUI;trUI=function(){var h=cdUI1.apply(this,arguments),s=trS,L=trL(),k='<div class="row" style="margin-top:8px;flex-wrap:wrap"><button class="blk" onclick="trPut()"',i=h.indexOf(k);if(!s||!L||i<0)return h;var key=cdPre()+s.r+"-"+s.k,m=(L.cm||{})[key]||{c:"",o:0},cs=cdCl(L);
 return h.slice(0,i)+'<div class="row" style="align-items:center;margin-top:8px"><span>コート</span><select style="width:auto" onchange="cdCm(\''+key+'\',\'c\',this.value)"><option value="">未定</option>'+cs.map(function(c){return'<option'+(m.c==c?" selected":"")+">"+esc(c)+"</option>"}).join("")+'</select><span>順番</span><input type="number" inputmode="numeric" value="'+(m.o||"")+'" style="width:4.5em;text-align:center" onchange="cdCm(\''+key+'\',\'o\',this.value)"></div>'+h.slice(i)};

/* ---- ドロー: 何枚目・左列◯〜◯番・右列◯〜◯番を指定する（枚ごとに左右両サイド） ---- */
function trL(){var R=trR();if(!R)return null;if(R.sh&&R.sh.length&&!R.sheets)cdConv(R);if(!R.sheets||!R.sheets.length)return R;cdFix(R);var N=R.sheets.length;if(trShI>(N>1?N:0))trShI=0;return cdVirt(R,trShI)}
var cdTS0=trSlots;trSlots=function(L){return L.slv||cdTS0.apply(this,arguments)};
function cdMk(R,N){var n=Math.max(2,R.n|0),a=1,o=[],i;for(i=0;i<N;i++){var b=i==N-1?n:Math.max(a,Math.round(n*(i+1)/N)),len=b-a+1,h=Math.ceil(len/2);o.push({l:[a,a+h-1],r:[a+h,b],res:{}});a=b+1}return o}
function cdConv(R){var ends=(R.sh||[]).concat([R.n]),a=1,o=[];ends.forEach(function(b){b=Math.max(a,Math.min(R.n,b));var h=Math.ceil((b-a+1)/2);o.push({l:[a,a+h-1],r:[a+h,b],res:{}});a=b+1});R.sheets=o;delete R.sh;R.ures={};sv()}
function cdFix(R){var n=Math.max(2,R.n|0);R.sheets.forEach(function(z){["l","r"].forEach(function(f){var v=z[f]=z[f]||[1,0];v[0]=Math.max(1,Math.min(n,Math.round(+v[0])||1));v[1]=Math.max(0,Math.min(n,Math.round(+v[1])||0))});z.res=z.res||{}})}
function cdVirt(R,i){var V=Object.create(R),N=R.sheets.length;V._r=R;
 if(i<N){var sh=R.sheets[i];V.res=sh.res;V._sh=sh;V._i=i;V.sx=sh.sx;V.slv=cdSlots(R,sh);V.tp=V.slv.P;V.sh=null}
 else{R.ures=R.ures||{};V.res=R.ures;V.up=1;V.c=0;V.m=0;V.sx=null;V.slv=null;V.sh=null;V.tp=null;var nm=[];
  R.sheets.forEach(function(z,j){var W=cdVirt(R,j),C=trCalc(EVC(),W);nm.push(C.champ!=null?(R.ent[C.champ]||R.kind+(C.champ+1)):(j+1)+"枚目の勝者")});V.ent=nm;V.af=[];V.n=N}
 return V}
function cdSlotsA(R,sh){var nl=Math.max(0,sh.l[1]-sh.l[0]+1),nr=Math.max(0,sh.r[1]-sh.r[0]+1),P=trP2(Math.max(nl,nr,2)),T=2*P,sl=[],i,used={},Bh=[P-nl,P-nr];for(i=0;i<T;i++)sl.push(0);
 var cor=[0,T-1,P-1,P],mid=[T/4,3*T/4-1,T/4-1,3*T/4],seeds=[];
 if(T>=4){for(i=0;i<Math.min(4,R.c|0);i++)seeds.push(cor[i]);if(T>=8)for(i=0;i<Math.min(4,R.m|0);i++)seeds.push(mid[i])}
 if(sh.sx&&sh.sx.length)seeds=sh.sx.map(function(q){return q-1}).filter(function(q,j,a){return q>=0&&q<T&&a.indexOf(q)==j});
 seeds.forEach(function(p){var q=p^1,h=p<P?0:1;if(Bh[h]>0&&!used[p]&&!used[q]){sl[q]=-1;used[p]=used[q]=1;Bh[h]--}});
 [0,1].forEach(function(h){var k=P/2,ord=[],j;for(j=0;j<k;j++)ord.push(j);ord.sort(function(a,b){return trRev(a,k)-trRev(b,k)});
  ord.forEach(function(q){if(Bh[h]<=0)return;var a=h*P+q*2,b=a+1;if(used[a]||used[b])return;sl[(q%2)?a:b]=-1;used[a]=used[b]=1;Bh[h]--});
  ord.forEach(function(q){var a=h*P+q*2;[a,a+1].forEach(function(x){if(Bh[h]>0&&sl[x]!==-1&&!(seeds.indexOf(x)>=0)){sl[x]=-1;Bh[h]--}})})});
 var ix=[sh.l[0]-1,sh.r[0]-1];for(i=0;i<T;i++){if(sl[i]===-1)continue;var h=i<P?0:1;sl[i]=ix[h]++}
 var seed={};seeds.forEach(function(p){if(sl[p]>=0&&sl[p^1]===-1)seed[sl[p]]=(sh.sx&&sh.sx.length)?(cor.indexOf(p)>=0?"角":mid.indexOf(p)>=0?"中":"シード"):(cor.indexOf(p)>=0?"角":"中")});
 return{sl:sl,seed:seed,P:T,pos:seeds}}
function trShN(n){var R=trR();if(!R)return;n=Math.max(1,Math.min(8,Math.round(+n)||1));R.sheets=cdMk(R,n);R.ures={};trShI=0;trS=null;sv();render()}
function trShRng(i,f,v){var R=trR();if(!R||!R.sheets)return;var z=R.sheets[i];v=Math.round(+v)||0;
 if(f=="lm"||f=="rm"){var k=f=="lm"?"l":"r",n=Math.max(0,z[k][1]-z[k][0]+1);z[f=="lm"?"lt":"rt"]=Math.max(0,Math.min(n,v-z[k][0]+1))}
 else{z[f[0]][+f[1]]=v;["lt","rt"].forEach(function(q){var k=q=="lt"?"l":"r",n=Math.max(0,z[k][1]-z[k][0]+1);if(z[q]!=null&&z[q]>n)z[q]=null})}
 z.res={};R.ures={};trS=null;sv();render()}
function cdQtr(R,z,h){try{var S=cdSlots(R,z),P=S.P/2,i,n=0;for(i=h*P;i<h*P+P/2;i++)if(S.sl[i]>=0)n++;return n}catch(x){return Math.ceil(Math.max(0,z[h?"r":"l"][1]-z[h?"r":"l"][0]+1)/2)}}
function trShOff(){var R=trR();if(!R)return;delete R.sheets;delete R.ures;trShI=0;trS=null;sv();render()}
function trShUI(L){var R=trR(),h='<h3>トーナメント表の枚数・4分割の範囲</h3>';if(!R.sheets){return h+'<div class="small">今は1枚を自動で左右に分けています。枚数や、左列・右列のエントリー番号を指定するときは押してください。</div><div class="row"><button class="on" onclick="trShN(1)">左右の範囲を指定する</button></div>'}
 h+=trNum("trShN",R.sheets.length,1,8)+'<div class="small">各枚を「左上・左下・右上・右下」の4つに分けて、入るエントリー番号を指定します（左側は左上→左下、右側は右上→右下の順で続きます。1〜'+R.n+'）。複数枚のときは、各枚の勝者どうしが「上位ブロック」で対戦します。</div>';
 R.sheets.forEach(function(z,i){var I='type="number" inputmode="numeric" style="width:4.2em;text-align:center;margin:0;padding:6px"',q='<div class="card" style="margin:6px 0;padding:8px"><b>'+(i+1)+'枚目</b>';
  [[0,"l","左"],[1,"r","右"]].forEach(function(H){var h=H[0],k=H[1],a=z[k][0],c=z[k][1],tn=z[h?"rt":"lt"],t=tn!=null?tn:cdQtr(R,z,h),m=a+t-1,pre=h?"r":"l";
   q+='<div class="row" style="align-items:center;margin-top:4px"><span style="min-width:3.6em">'+H[2]+'上</span><input '+I+' value="'+a+'" onchange="trShRng('+i+",'"+pre+"0',this.value)\"><span>〜</span><input "+I+' value="'+m+'" onchange="trShRng('+i+",'"+pre+"m',this.value)\"><span>番</span></div>"+'<div class="row" style="align-items:center;margin-top:4px"><span style="min-width:3.6em">'+H[2]+'下</span><span style="width:4.2em;text-align:center">'+(m+1)+'</span><span>〜</span><input '+I+' value="'+c+'" onchange="trShRng('+i+",'"+pre+"1',this.value)\"><span>番</span></div>"});
  h+=q+'</div>'});
 return h+'<div class="row"><button onclick="trShOff()">自動配置に戻す</button></div>'}
function trShTabs(L){var R=L._r;if(!R||!R.sheets)return"";var N=R.sheets.length,i;return'<div class="ch" style="margin-top:8px">'+R.sheets.map(function(z,i){return'<button class="'+(trShI==i?"on":"")+'" onclick="trShI='+i+';trS=null;render()">'+(i+1)+"枚目 "+z.l[0]+"〜"+z.l[1]+" ／ "+z.r[0]+"〜"+z.r[1]+"</button>"}).join("")+(N>1?'<button class="'+(trShI>=N?"on":"")+'" onclick="trShI='+N+';trS=null;render()">上位ブロック</button>':"")+"</div>"}
/* シード位置の編集は、今の枚のシードに対して行う */
function cdSxEdit(i,v){var L=trL();if(!L)return;var tgt=L._sh||trR(),S=trSlots(L);if(!tgt.sx)tgt.sx=S.pos.map(function(p){return p+1});if(i<0)tgt.sx.push(1);else if(v===null)tgt.sx.splice(i,1);else tgt.sx[i]=Math.max(1,Math.min(S.P,Math.round(+v)||1));tgt.res={};if(L._r)L._r.ures={};trS=null;sv();render()}
function cdSxAuto(){var L=trL();if(!L)return;var tgt=L._sh||trR();delete tgt.sx;tgt.res={};if(L._r)L._r.ures={};trS=null;sv();render()}

/* コート割り振りを、複数枚・上位ブロックにも対応 */
function cdAllMs(e,R){var out=[],N=R.sheets?R.sheets.length:0,list=[],i;if(!N)list.push([R,"",null]);else{for(i=0;i<N;i++)list.push([cdVirt(R,i),i+":",i]);if(N>1)list.push([cdVirt(R,N),N+":",N])}
 list.forEach(function(z){var V=z[0],C=trCalc(e,V);C.lv.forEach(function(row,r){row.forEach(function(o,k){if(o.no)out.push({key:z[1]+r+"-"+k,C:C,r:r,k:k,o:o,si:z[2]})})})});return out}
function cdPre(){var L=trL();if(!L||!L._r)return"";return(L._r.sheets.length>1&&L.up?L._r.sheets.length:(L._i||0))+":"}
function cdAuto(){var e=EVC(),R=trR();if(!e||!R)return;var cs=cdCl(R),ms=cdAllMs(e,R);R.cm={};ms.forEach(function(z,i){R.cm[z.key]={c:cs[i%cs.length],o:Math.floor(i/cs.length)+1}});cdBuild(false);sv();render()}
function cdBuild(quiet){var e=EVC(),L=trR();if(!e||!L||!L.cm)return;var g0=pgG(e);if(quiet&&!(g0&&g0.ft))return;
 if(!quiet&&g0&&!g0.ft&&!confirm("今の進行表を、トーナメントのコート割り振りで作り直します。続けますか？"))return;
 var cs=cdCl(L),old={};if(g0)g0.rows.forEach(function(r){r.c.forEach(function(c){if(c.mk&&c.p)old[c.mk]=c.p})});
 var mo=0,cells={};cdAllMs(e,L).forEach(function(z){var m=L.cm[z.key];if(!m||!m.c||!m.o)return;var ci=cs.indexOf(m.c);if(ci<0)return;mo=Math.max(mo,m.o);cells[(m.o-1)+","+ci]=z});
 var rows=[],i,j;for(i=0;i<mo;i++){var r={l:String(i+1),c:[]};for(j=0;j<cs.length;j++){var z=cells[i+","+j];if(z){var c={t:cdSide(z.C,z.r,z.k,0)+" vs "+cdSide(z.C,z.r,z.k,1),mk:z.key};if(old[z.key])c.p=old[z.key];r.c.push(c)}else r.c.push({t:""})}rows.push(r)}
 e.pg={cols:cs.slice(),rows:rows,t:L.nm+" 進行表",corner:"#",u:Date.now(),ft:1}}

/* 進行表カード: 横スクロールで全体が見られるように */
cdPgCards=(function(f0){return function(e,g){var h=f0.apply(this,arguments);return'<div class="small" style="margin:2px 0">← 横にスクロールして全体を見られます →</div><div style="overflow-x:auto;-webkit-overflow-scrolling:touch;max-width:100%;padding-bottom:10px;margin-bottom:6px">'+h.replace('<div class="card sc" style="padding:6px"><table style="width:auto;','<div style="padding:2px"><table style="width:max-content;min-width:100%;')+"</div>"}})(cdPgCards);

/* 進行表・スタッツ入力・ドローの相互連携（ドローで入れた結果を進行表にも書き込む） */
function cdPgSet(e,X,Y,a,b,w){var ch=false;cdGrids(e).forEach(function(g){
 g.rows.forEach(function(row){row.c.forEach(function(c){var t=pgTeams(c.t);if(t.length<2||(c.p&&c.p.x)||(c.cd&&c.sb>0))return;var f=trSame(X,t[0])&&trSame(Y,t[1]),r=trSame(Y,t[0])&&trSame(X,t[1]);if(!f&&!r)return;
  var p=c.p;if(p&&!p.sy&&p.s==2&&p.a!==""&&p.a!=null)return;
  var A=f?a:b,B=f?b:a;c.p={s:2,a:A==null?"":A,b:B==null?"":B,w:(A==null||B==null)?(w==null?"":((f?w==0:w==1)?"a":"b")):"",m:(p&&p.m)||"",dr:1};ch=true})})});return ch}
var cdPut1=trPut;trPut=function(w){var s=trS,L=trL(),pre=null;if(s&&L){var C=trCalc(EVC(),L),o=C.lv[s.r][s.k];pre={X:C.nm(o.a),Y:C.nm(o.b),a:s.v[0],b:s.v[1],w:w}}
 cdPut1.apply(this,arguments);try{var e=EVC();if(pre&&e){var L2=trL(),key=s.r+"-"+s.k,m=L2&&L2.res&&L2.res[key];if(m&&cdPgSet(e,pre.X,pre.Y,m.a,m.b,m.w))sv()}}catch(x){}};

/* 試合一覧: ペア・選手・チームごとに、その人が行った試合をすべて表示 */
var cdQf="",cdEO=null,cdEi=0;
function cdRound(R,r){var left=R-r;return left==1?"決勝":left==2?"準決勝":left==3?"準々決勝":(r+1)+"回戦"}
function cdEntRows(e,R){var rows={},N=R.sheets?R.sheets.length:0,list=[],i;if(!N)list.push([R,"本戦",0]);else{for(i=0;i<N;i++)list.push([cdVirt(R,i),N>1?"本戦 "+(i+1)+"枚目":"本戦",i+":"]);if(N>1)list.push([cdVirt(R,N),"上位ブロック",N+":"])}
 var add=function(id,x){(rows[id]=rows[id]||[]).push(x)};
 list.forEach(function(z){var V=z[0],C=trCalc(e,V),pre=z[2]===0?"":z[2],seen={};
  C.lv.forEach(function(row,r){row.forEach(function(o,k){[0,1].forEach(function(sd){var me=sd?o.b:o.a,op=sd?o.a:o.b;if(me==null||me<0)return;
   var gid=V.up?-1:me;if(V.up)return;
   var done=o.w!=null&&o.sa!=null;if(op===-1)return;
   var cm=(R.cm||{})[pre+r+"-"+k];
   add(me,{lab:z[1]+" "+cdRound(C.R,r),op:op,opn:op==null?"（対戦相手 未定）":C.nm(op),opa:op!=null?(R.af||[])[op]:"",no:o.no,s:done?(sd?o.sb:o.sa):null,t:done?(sd?o.sa:o.sb):null,win:o.w==null?null:(o.w==sd),src:o.src,co:cm&&cm.c?cm.c+"コート"+(cm.o?" "+cm.o+"試合目":""):""})})})})});
 return rows}
function cdEntH(e){var G=e.tn;if(!G||!G.ls||!G.ls.length)return"";var R=G.ls[Math.min(G.i||0,G.ls.length-1)];if(!R||(R.kind=="団体")||(R.ent||[]).length<2)return"";
 var rows=cdEntRows(e,R),f=cdQf.trim(),fav=mlFav(),n=Math.max(R.ent.length,2),h='<div class="card"><b>📋 '+esc(R.nm)+' の試合一覧</b> <span class="small">ペア・選手・チーム名を入力して絞り込み。タップで、その人が行った試合がすべて出ます。</span>'+(G.ls.length>1?'<div class="ch" style="margin-top:6px">'+G.ls.map(function(l,i){return'<button class="'+(i==G.i?"on":"")+'" onclick="trTab('+i+')">'+esc(l.nm)+"</button>"}).join("")+"</div>":"")+'<input value="'+esc(cdQf)+'" placeholder="🔍 名前・所属で検索" onchange="cdSet(\'cdQf\',this.value)" style="margin-top:6px"></div>',c=0;
 for(var i=0;i<n;i++){var nm=R.ent[i]||"",af=(R.af||[])[i]||"";if(!nm)continue;if(f&&(nm+" "+af).indexOf(f)<0&&!(rows[i]||[]).some(function(x){return(x.opn+" "+(x.opa||"")).indexOf(f)>=0}))continue;c++;
  var open=cdEO==i,on=fav.p&&fav.p.indexOf(nm)>=0;
  h+='<div class="card" style="padding:0;overflow:hidden"><div style="display:flex;align-items:center;gap:8px;padding:12px" onclick="cdSet(\'cdEO\','+(open?"null":i)+')"><span style="opacity:.6;min-width:1.6em">'+(i+1)+'</span><div style="flex:1;min-width:0"><b>'+esc(nm)+"</b>"+(af?'<div class="small">'+esc(af)+"</div>":"")+'</div><span onclick="event.stopPropagation();mlTog(\'p\',\''+nm.replace(/'/g,"\\'")+'\')" style="font-size:20px;color:#e0a020">'+(on?"★":"☆")+'</span><span style="opacity:.6">'+(open?"▲":"▼")+"</span></div>";
  if(open){var rs=rows[i]||[];h+='<div style="padding:0 10px 10px">'+(rs.length?"":'<div class="small" style="padding:6px">まだ試合がありません（シードは2回戦から）</div>')+rs.map(function(x){
   return'<div class="card" style="margin:6px 0;padding:10px"><div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:4px" class="small"><span>'+esc(x.lab)+"</span><span>"+esc([(e.date||""),(e.place||"")].filter(Boolean).join(" ・ "))+'</span></div><div style="text-align:right" class="small">'+(x.co?esc(x.co)+"　":"")+(x.s!=null?"終了済み":"未入力")+'</div><div style="margin:4px 0"><b>vs. '+(x.op!=null?(x.op+1)+"　":"")+esc(x.opn)+"</b>"+(x.opa?'<div class="small">'+esc(x.opa)+"</div>":"")+'</div><div style="font-size:28px;font-weight:700;'+(x.win===false?"opacity:.55":"")+'">'+(x.s!=null?'<span style="color:'+(x.win?"#2c6a8c":"inherit")+'">'+x.s+'</span><span style="font-size:20px">-'+x.t+"</span>":"-")+'<span class="small" style="margin-left:8px;font-weight:400">'+(x.src?esc(x.src):"")+"</span></div></div>"}).join("")+"</div>"}
  h+="</div>"}
 return h}
var cdMl1=vMl;vMl=function(){var h=cdMl1.apply(this,arguments),e=EVC(),t="";try{t=cdEntH(e)}catch(x){}return t?t+h:h};

/* ---- 予選リーグ ⇔ 決勝/順位トーナメントの連携、進行表の日別、リーグ表の詳細 ---- */
var cdSyn=false,cdFin=["優勝","準優勝","ベスト4","ベスト4","ベスト8","ベスト8","ベスト8","ベスト8"];
function lgRkName(e,g,r){var G=e.lg;if(!G||!G.ls[g])return null;var L=G.ls[g],n=L.t.length,st=lgStat(L);if(!n||st.some(function(s){return s.p<n-1}))return null;var c=st.filter(function(s){return s.rk==r});return c.length==1?(L.t[c[0].i]||null):null}
function tnAdvName(e,ti,k){var R=e.tn&&e.tn.ls[ti];if(!R)return null;var V=R.sheets&&R.sheets.length?cdVirt(R,R.sheets.length>1?R.sheets.length:0):R,C=trCalc(e,V),lv=C.lv,n=lv.length,list=[],f=function(o){return o.w==null?[null,null]:(o.w==0?[o.a,o.b]:[o.b,o.a])};
 var fn=f(lv[n-1][0]);list.push(fn[0],fn[1]);var jj;for(jj=n-2;jj>=0;jj--)lv[jj].forEach(function(o){list.push(f(o)[1])});
 var v=list[k];return v!=null&&v>=0?C.nm(v):null}
function cdLkSync(e){if(cdSyn||!e)return;var any=false;(e.tn&&e.tn.ls||[]).forEach(function(R){if(R.lk)any=true});((e.lg&&e.lg.ls)||[]).forEach(function(L){if(L.lk)any=true});if(!any)return;cdSyn=true;var ch=false;
 try{(e.tn&&e.tn.ls||[]).forEach(function(R){if(!R.lk)return;R.ent=R.ent||[];R.lk.forEach(function(q,i){if(!q)return;var g=e.lg&&e.lg.ls[q.g],nm=q.tn!=null?(tnAdvName(e,q.tn,q.s)||cdTierNm(e,q.tn,q.s)):(lgRkName(e,q.g,q.r)||((g?g.nm:"リーグ")+q.r+"位"));if(R.ent[i]!==nm){R.ent[i]=nm;ch=true}})});
  ((e.lg&&e.lg.ls)||[]).forEach(function(L){if(!L.lk)return;L.lk.forEach(function(q,i){if(!q)return;var R=e.tn&&e.tn.ls[q.tn],nm=tnAdvName(e,q.tn,q.s)||cdTierNm(e,q.tn,q.s);if(L.t[i]!==nm){L.t[i]=nm;ch=true}})})}catch(x){}
 cdSyn=false;if(ch)sv()}
var cdTc0=trCalc;trCalc=function(e){if(!cdSyn)cdLkSync(e);return cdTc0.apply(this,arguments)};
function cdLgTo(L,r){if(L.mp&&L.mp[r]!=null)return L.mp[r]>=0?L.mp[r]:null;return r<=(L.adv|0)&&L.to!=null?L.to:null}
function cdLgRanks(L,ti){var o=[],n=Math.max(L.t.length,L.adv|0,8),r;for(r=1;r<=n;r++)if(cdLgTo(L,r)===ti)o.push(r);return o}
function cdLgMp(li,r,v){var L=lgG(EVC()).ls[li];L.mp=L.mp||{};L.mp[r]=v===""?-1:+v;sv();render()}
function cdTierNm(e,ti,s){var R=e.tn&&e.tn.ls[ti],nm=R?R.nm:"トーナメント",t=s==0?"優勝":s==1?"準優勝":s<4?"準決勝敗者"+(s-1):s<8?"準々決勝敗者"+(s-3):"ベスト16敗者"+(s-7);return nm+" "+t}
function cdLgSet(li,k,v){var G=lgG(EVC()),L=G.ls[li];if(k=="adv")L.adv=Math.max(0,Math.round(+v)||0);else L.to=v===""?null:+v;sv();render()}
function cdTnFromLg(){var e=EVC(),R=trR(),G=lgG(e),ti=e.tn.i|0,ls=[];G.ls.forEach(function(L,g){var rk=cdLgRanks(L,ti);if(rk.length)ls.push({g:g,rk:rk})});if(!ls.length){alert("リーグ表の「順位ごとの進出先」で、このトーナメントを選んでください");return}
 var mx=Math.max.apply(null,ls.map(function(z){return Math.max.apply(null,z.rk)})),lk=[],r,i;for(r=1;r<=mx;r++){var o=ls.filter(function(z){return z.rk.indexOf(r)>=0});if(r%2==0)o=o.slice().reverse();o.forEach(function(z){lk.push({g:z.g,r:r})})}
 if(R.ent&&R.ent.some(Boolean)&&!confirm("今の出場者を、リーグからの出場者に置き換えます。続けますか？"))return;
 R.lk=lk;R.ent=lk.map(function(q){return G.ls[q.g].nm+q.r+"位"});R.af=[];R.n=Math.max(2,lk.length);R.res={};delete R.sheets;delete R.ures;delete R.sx;trShI=0;trS=null;cdLkSync(e);sv();render()}
function cdLgFromTn(){var e=EVC(),G=lgG(e),T=e.tn,ti=T.i|0,li=+(document.getElementById("cdlgsel")||{}).value,N=Math.round(+(document.getElementById("cdlgn")||{}).value)||0,B=Math.round(+(document.getElementById("cdlgb")||{}).value)||0;if(!(N>=1)||!G.ls[li])return;
 var L=G.ls[li],lk=[],i;
 if(B>=1&&B<N&&N-B<B){var src=T.ls[ti],nm=src.nm+" 順位決定戦",pi=-1;T.ls.forEach(function(z,j){if(z.nm==nm)pi=j});
  if(pi<0){T.ls.push({nm:nm,kind:src.kind,n:Math.max(2,B),c:0,m:0,ent:[],res:{}});pi=T.ls.length-1}
  var P=T.ls[pi];P.n=Math.max(2,B);P.res={};P.ent=[];P.lk=[];for(i=0;i<B;i++)P.lk.push({tn:ti,s:B+i});
  for(i=0;i<B;i++)lk.push({tn:ti,s:i});for(i=0;i<N-B;i++)lk.push({tn:pi,s:i})}
 else for(i=0;i<N;i++)lk.push({tn:ti,s:i});
 L.lk=lk;while(L.t.length<N)L.t.push("");L.t.length=Math.max(2,N);L.r={};cdLkSync(e);sv();render()}
function cdLkOff(){var R=trR();delete R.lk;sv();render()}
var cdUI3=trUI;trUI=function(){var h=cdUI3.apply(this,arguments),e=EVC(),G=e&&e.lg&&e.lg.ls||[],R=trR();if(!R||!G.length&&!R.lk)return h;var ti=e.tn.i|0,x='<h3>予選リーグとつなぐ</h3>';
 var to=G.map(function(L){return{L:L,rk:cdLgRanks(L,ti)}}).filter(function(z){return z.rk.length});
 x+='<div class="small">リーグ表の「順位ごとの進出先」（1位T・2位T…）にこのトーナメントを選ぶと、ここで出場者を作れます（'+(to.length?to.map(function(z){return esc(z.L.nm)+" "+z.rk.map(function(r){return r+"位"}).join("・")}).join("、"):"まだ設定なし")+"）。リーグの順位が確定すると、名前が自動で入ります。</div><div class=\"row\"><button class=\"on\" onclick=\"cdTnFromLg()\">リーグから出場者を作る</button>"+(R.lk?'<button onclick="cdLkOff()">連携を外す</button>':"")+"</div>";
 x+='<div class="small" style="margin-top:6px">逆に、このトーナメントの上位をリーグに進ませる（優勝・準優勝・ベスト4…の順）:</div><div class="row" style="align-items:center"><select id="cdlgsel" style="width:auto">'+G.map(function(L,i){return'<option value="'+i+'">'+esc(L.nm)+"</option>"}).join("")+'</select><span>へ上位</span><input id="cdlgn" type="number" inputmode="numeric" value="4" style="width:4em;text-align:center"><span>組</span><button onclick="cdLgFromTn()">リーグに入れる</button></div><div class="row" style="align-items:center"><span class="small">そのうち直接進めるのは</span><select id="cdlgb" style="width:auto"><option value="0">全員直接</option><option value="1">優勝のみ</option><option value="2">ベスト2（決勝進出）</option><option value="4">ベスト4</option><option value="8">ベスト8</option></select><span class="small">（残りの枠は、次の回戦の敗者で順位決定戦をして決めます）</span></div>';
 var a=h.indexOf("<h3>出場者（名前と所属は別々に）</h3>");return a<0?h+x:h.slice(0,a)+x+h.slice(a)};
var cdLg0=vLg;vLg=function(){var e=EVC();try{cdLkSync(e)}catch(x){}var h=cdLg0.apply(this,arguments),G=lgG(e),cnt=0,tn=(e.tn&&e.tn.ls)||[];
 h=h.replace(/<h3>チーム数（このリーグ）<\/h3>/g,function(){var li=cnt++,L=G.ls[li];if(!L)return"<h3>チーム数（このリーグ）</h3>";
  var n=Math.min(8,Math.max(L.t.length,2)),rows="",r;for(r=1;r<=n;r++){var cur=cdLgTo(L,r);rows+='<div class="row" style="align-items:center;margin:3px 0"><span style="min-width:3em">'+r+'位は</span><select style="width:auto" onchange="cdLgMp('+li+','+r+',this.value)"><option value=""'+(cur==null?" selected":"")+'>進出なし</option>'+tn.map(function(R,i){return'<option value="'+i+'"'+(cur===i?" selected":"")+">"+esc(R.nm)+"</option>"}).join("")+"</select></div>"}
  return'<h3>順位ごとの進出先（1位T・2位T…）</h3><div class="small">順位ごとに進むトーナメントを選びます。1位と2位を同じトーナメントにすることもできます。</div>'+rows+(L.lk?'<div class="small">🔗 トーナメントの勝ち上がりで自動入力中</div>':"")+"<h3>チーム数（このリーグ）</h3>"});
 return h+cdModalL()};
/* リーグ表の結果の数字をタップ → 詳細（団体戦のD1/S1/D2・進行表の結果など） */
function cdSubRows(subs,rev){return subs.map(function(z){var pa=rev?z.pb:z.pa,pb=rev?z.pa:z.pb,a=rev?z.b:z.a,b=rev?z.a:z.b;return'<div class="card" style="margin:6px 0;padding:10px"><div style="display:flex;justify-content:space-between" class="small"><span><b style="padding:2px 9px;border-radius:10px;background:#eee">'+z.code+"</b> "+(z.k=="s"?"シングルス":"ダブルス")+"</span><span>"+(z.s==2?"終了":z.s==1?"進行中":"未開始")+'</span></div><div style="display:flex;align-items:center;gap:6px;margin-top:6px"><div style="flex:1;text-align:center;font-size:13px">'+esc((pa||[]).join(" / ")||"-")+'</div><div style="min-width:80px;text-align:center;border:1px solid var(--bd);border-radius:8px;padding:6px;font-size:22px;font-weight:700">'+(z.s&&a!=null?a+"-"+b:"-")+'</div><div style="flex:1;text-align:center;font-size:13px">'+esc((pb||[]).join(" / ")||"-")+"</div></div></div>"}).join("")}
function lgDetail(L,i,j){var e=EVC(),X=lgNmv(L,i),Y=lgNmv(L,j),c=lgGet(L,i,j),t=null;cdTies(e).forEach(function(z){if(!t&&((trSame(z.x,X)&&trSame(z.y,Y))||(trSame(z.x,Y)&&trSame(z.y,X))))t=z});
 var h='<div class="card" style="margin-top:8px"><b>📄 詳細</b><div class="small">'+esc(X)+" 対 "+esc(Y)+"　"+(c?lgCellTxt(c):"未入力")+"</div>";
 if(t&&t.subs&&t.subs.length)h+=cdTieH(t,!trSame(t.x,X));else if(t)h+='<div class="small">進行表の記録: '+(t.a==null?"-":t.a)+" - "+(t.b==null?"-":t.b)+(t.co?"（"+esc(t.co)+"コート）":"")+"</div>";else h+='<div class="small">個別の記録はありません（団体戦を入力すると、D1・S1…の内訳が出ます）。</div>';
 return h+"</div>"}
function cdModalL(){return""}
var cdLgP0=lgCell;
var cdLg1=vLg;vLg=function(){var h=cdLg1.apply(this,arguments);if(!lgS)return h;var L=lgG(EVC()).ls[lgS.l];if(!L)return h;var k='<div class="row" style="margin-top:8px"><button class="blk" onclick="lgSave()"',i=h.indexOf(k);if(i<0)return h;var j=h.indexOf("</div></div>",i);return j<0?h:h.slice(0,j+12)+lgDetail(L,lgS.i,lgS.j)+h.slice(j+12)};

/* 進行表: 1日目・2日目 */
function cdGrids(e){var a=[];if(e.pds&&e.pds.length)e.pds.forEach(function(d,i){a.push(i==(e.pdi|0)?e.pg:d.g)});else a.push(e.pg);return a.filter(function(g){return g&&g.rows&&g.rows.length})}
function cdEach(e,f){var o=e.pg,r;try{cdGrids(e).forEach(function(g){e.pg=g;var v=f(g);if(v&&!r)r=v})}finally{e.pg=o}return r}
function cdDaySw(i){var e=EVC();if(!e.pds)return;e.pds[e.pdi|0].g=e.pg||null;e.pdi=i;e.pg=e.pds[i].g||undefined;pgSel=null;sv();render()}
function cdDayAdd(){var e=EVC();if(!e.pds){e.pds=[{n:"1日目",g:e.pg||null}];e.pdi=0}else e.pds[e.pdi|0].g=e.pg||null;e.pds.push({n:(e.pds.length+1)+"日目",g:null});e.pdi=e.pds.length-1;e.pg=undefined;pgSel=null;sv();render()}
function cdDayNm(v){var e=EVC();if(e.pds)e.pds[e.pdi|0].n=v||"日";sv()}
function cdDayDel(){var e=EVC();if(!e.pds||e.pds.length<2||!confirm("この日の進行表を消しますか？"))return;e.pds.splice(e.pdi|0,1);e.pdi=Math.max(0,(e.pdi|0)-1);e.pg=e.pds[e.pdi].g||undefined;if(e.pds.length==1){var g=e.pg;delete e.pds;delete e.pdi;e.pg=g}pgSel=null;sv();render()}
var cdPgR0=trPgRes;trPgRes=function(e,X,Y){var a=arguments;return cdEach(e,function(){return cdPgR0.apply(null,a)})||null};
var cdPgS0=pgSyncMine;pgSyncMine=function(e){var a=arguments,ch=false;cdEach(e,function(){if(cdPgS0.apply(null,a))ch=true;return null});return ch};
var cdPgD0=vPg;vPg=function(){var e=EVC(),h=cdPgD0.apply(this,arguments);if(!e)return h;var ds=e.pds,tabs='<div class="ch" style="margin:0 0 8px">'+(ds?ds.map(function(d,i){return'<button class="'+(i==(e.pdi|0)?"on":"")+'" onclick="cdDaySw('+i+')">'+esc(d.n)+"</button>"}).join(""):'<button class="on">1日目</button>')+'<button onclick="cdDayAdd()">＋ 日を追加</button></div>'+(ds?'<div class="row" style="align-items:center;margin-bottom:6px"><input value="'+esc(ds[e.pdi|0].n)+'" style="max-width:9em" onchange="cdDayNm(this.value)"><button onclick="cdDayDel()">この日を消す</button></div>':"");return tabs+h};

/* ---- シードの置き方（角→中→さらに中…の順に、左右対称・向かい合わせ）とコート割り振り（番号の続きをまとめて1コートへ） ---- */
function cdPrio(P){var out=[[0,0],[P-1,0]],s=P,blocks=[[0,P]],lv=1,j;
 while(s>=8){var cs=[],next=[];blocks.forEach(function(b){var m=(b[0]+b[1])/2;cs.push(m);next.push([b[0],m],[m,b[1]])});
  var k=cs.length,ord=[];for(j=0;j<k;j++)ord.push(j);ord.sort(function(a,b){return trRev(a,k)-trRev(b,k)});
  ord.forEach(function(q){out.push([cs[q]-1,lv],[cs[q],lv])});blocks=next;s/=2;lv++}
 return out}
function cdSlotsA(R,sh){var nl=Math.max(0,sh.l[1]-sh.l[0]+1),nr=Math.max(0,sh.r[1]-sh.r[0]+1),P=trP2(Math.max(nl,nr,2)),T=2*P,sl=[],i,used={},Bh=[P-nl,P-nr],lab={},pos=[];for(i=0;i<T;i++)sl.push(0);
 var put=function(p,l){var q=p^1,h=p<P?0:1;if(Bh[h]<=0||used[p]||used[q])return false;sl[q]=-1;used[p]=used[q]=1;Bh[h]--;lab[p]=l;pos.push(p);return true};
 if(sh.sx&&sh.sx.length)sh.sx.forEach(function(q){q=q-1;if(q>=0&&q<T)put(q,"シード")});
 [0,1].forEach(function(h){cdPrio(P).forEach(function(z){put(h*P+z[0],z[1]==0?"角":z[1]==1?"中":"シード")})});
 [0,1].forEach(function(h){for(i=h*P;i<h*P+P&&Bh[h]>0;i++)if(!used[i]&&!used[i^1]){}; for(i=h*P;i<h*P+P&&Bh[h]>0;i++)if(sl[i]!==-1&&!used[i]){sl[i]=-1;used[i]=1;Bh[h]--}});
 var ix=[sh.l[0]-1,sh.r[0]-1];for(i=0;i<T;i++){if(sl[i]===-1)continue;var h=i<P?0:1;sl[i]=ix[h]++}
 var seed={};pos.forEach(function(p){if(sl[p]>=0)seed[sl[p]]=lab[p]});
 return{sl:sl,seed:seed,P:T,pos:pos}}
function cdSubN(e,R){return R.kind=="団体"?Math.max(1,cdKinds(e,R).length):1}
function cdAuto(){var e=EVC(),R=trR();if(!e||!R)return;var ms=cdAllMs(e,R),NS=R.sheets?R.sheets.length:0,by={},i,d,rn=cdRn(ms,R),tot=Math.max.apply(null,rn.concat([1])),nd=e.pds&&e.pds.length?e.pds.length:1;
 ms.forEach(function(z,j){by[z.key]=z;z.pre=z.key.split(":").length>1?z.key.split(":")[0]+":":"";z.dy=cdDayOf(R,rn[j],nd,tot)});
 ms.forEach(function(z){z.nx=null;var rr=z.r+1,kk=z.k>>1;while(z.C.lv[rr]){var q=z.pre+rr+"-"+kk;if(by[q]){z.nx=q;break}rr++;kk>>=1}});
 var up0=null;ms.forEach(function(z){if(NS>1&&z.si==NS&&!up0)up0=z});
 if(up0){var fz={};ms.forEach(function(z){if(z.si==null||z.si==NS||z.nx)return;if(!fz[z.si]||z.r>fz[z.si].r)fz[z.si]=z});
  Object.keys(fz).forEach(function(j){var sl=up0.C.S.sl.indexOf(+j);if(sl<0)return;var rr=0,kk=sl>>1;while(up0.C.lv[rr]){var q=NS+":"+rr+"-"+kk;if(by[q]){fz[j].nx=q;break}rr++;kk>>=1}})}
 ms.forEach(function(z){z.fd=[]});ms.forEach(function(z){if(z.nx&&by[z.nx].dy==z.dy)by[z.nx].fd.push(z.key)});
 var isUp=function(z){return NS>1&&z.si==NS},mnE=function(z){var S=z.C.S,sz=Math.pow(2,z.r+1),lo=z.k*sz,mn=1e9,j,v;for(j=lo;j<lo+sz;j++){v=S.sl[j];if(v!=null&&v>=0&&v<mn)mn=v}return mn};
 var fin={};ms.forEach(function(z){if(isUp(z)||z.si==null&&NS)return;var si=z.si==null?0:z.si;if(!fin[si]||z.r>fin[si].r)fin[si]=z});
 var dist=function(z){if(!z.nx)return 99;return by[z.nx].r-z.r},cmp=function(a,b){return(a.si||0)-(b.si||0)||a.r-b.r||a.k-b.k};
 R.cm={};
 for(d=0;d<nd;d++){var cs=cdClD(R,d),nc=Math.max(1,cs.length),per=Math.max(1,Math.ceil((R.n|0)/nc)),dm=ms.filter(function(z){return z.dy==d});if(!dm.length)continue;
  dm.forEach(function(z){if(isUp(z))return;var mn=mnE(z);z.ct=mn==1e9?0:Math.min(nc-1,Math.floor(mn/per))});
  dm.forEach(function(z){if(!isUp(z))return;var mn=mnE(z),f=fin[mn==1e9?0:mn];z.ct=f&&f.ct!=null?Math.min(nc-1,f.ct):0});
  var cour=[];for(i=0;i<nc;i++)cour.push([]);dm.slice().sort(cmp).forEach(function(z){cour[z.ct].push(z)});
  var ord={},st={},busy=[],last=[],t=0,rem=dm.length,ns=cdSubN(e,R),GAP=ns>1?1:4;for(i=0;i<nc;i++){last.push(-99);busy.push(0)}
  while(rem>0&&t<5000){t++;var pick=[];
   cour.forEach(function(L,c){if(!L.length||busy[c]>=t){pick.push(null);return}
    var rd=function(z){return z.fd.every(function(f){return ord[f]!=null&&ord[f]<=t-GAP})},base=L.filter(function(z){return!z.fd.length}),later=L.filter(function(z){return z.fd.length&&rd(z)}),p=null;
    base.sort(function(a,b){return dist(a)-dist(b)||cmp(a,b)});
    if(later.length&&(t-last[c]>=GAP+1||!base.length))p=later[0];else if(base.length)p=base[0];
    if(p&&p.fd.length)last[c]=t;pick.push(p)});
   pick.forEach(function(p,c){if(!p)return;ord[p.key]=t+ns-1;st[p.key]=t;busy[c]=t+ns-1;cour[c]=cour[c].filter(function(z){return z!==p});rem--})}
  dm.forEach(function(z){if(ord[z.key]){R.cm[z.key]={c:cs[z.ct],o:st[z.key]};if(ns>1)R.cm[z.key].n=ns}})}
 cdBuild(false);sv();render()}


/* ---- シードをエントリー番号で指定／何日目に何回戦までを指定して進行表を日ごとに作る ---- */
function cdSlotsB(R,sh){var sn={};(sh.sn||[]).forEach(function(n){sn[n]=1});
 var sd=function(a,b){var o={n:Math.max(0,b-a+1),s:[],u:[]},i;for(i=a;i<=b;i++){if(sn[i])o.s.push(i);else o.u.push(i)}return o};
 var A=[sd(sh.l[0],sh.l[1]),sd(sh.r[0],sh.r[1])];
 var need=function(o){return Math.max(1,o.s.length+Math.ceil(o.u.length/2))};
 var Q=trP2(Math.max(need(A[0]),need(A[1]),2)),Pp=2*Q,T=2*Pp,sl=[],seed={},pos=[],h;
 for(h=0;h<2;h++){var o=A[h],n=o.n,ss=o.s.slice(),u=o.u.slice(),pr=cdPrio(Pp),pairs=[],i,k,typ={},res={},used={};
  /* 余るBYE数: シードの数が多すぎるときは後ろから外す */
  var mm=function(){return Math.max(0,n-Q)};
  while(ss.length&&Q-ss.length-mm()<0){u.push(ss.pop())}
  u.sort(function(a,b){return a-b});
  var place=[];/* シード位置（角→中→…） */
  pr.forEach(function(z){var p=z[0]>>1;if(place.length>=ss.length||used[p])return;if(used[p^1]&&typ[p^1]=="seed")return;used[p]=1;typ[p]="seed";place.push(p);if(!typ[p^1])typ[p^1]="res"});
  for(i=0;i<Q&&place.length<ss.length;i++)if(!typ[i]){typ[i]="seed";place.push(i);if(!typ[i^1])typ[i^1]="res"}
  var m=mm(),e=Math.max(0,Q-Math.max(n,Q>n?n:Q)),x;
  /* 各種類の数: シード s / 1人+BYE x / 2人対戦 m / 空 e */
  var s=ss.length;if(n>=Q){x=Q-s-m;e=0}else{x=n-s;e=Q-n}
  var cand=[];for(i=0;i<Q;i++)if(typ[i]!="seed"&&typ[i]!="res")cand.push(i);
  var resL=[];place.forEach(function(p){if(typ[p^1]=="res"&&resL.indexOf(p^1)<0)resL.push(p^1)});
  /* 隣接ペア（シードの2回戦相手）は2人対戦を優先 */
  var mLeft=m;resL.forEach(function(p){if(mLeft>0){typ[p]="M";mLeft--}else typ[p]="free"});
  resL.forEach(function(p){if(typ[p]=="free")cand.push(p)});
  cand.sort(function(a,b){return trRev(a,Q)-trRev(b,Q)});
  cand.forEach(function(p,j){typ[p]=j<e?"E":j<e+x?"S":"M"});
  /* 割り当て：シード→その隣の対戦に次の2人 */
  var take=function(after){var j;for(j=0;j<u.length;j++)if(u[j]>after)return u.splice(j,1)[0];return u.length?u.shift():-1};
  place.forEach(function(p,j){res[p]=[ss[j],-1];var q=p^1;if(typ[q]=="M"&&!res[q])res[q]=[take(ss[j]),take(ss[j])]});
  for(i=0;i<Q;i++){if(res[i])continue;var t=typ[i];res[i]=t=="M"?[take(0),take(0)]:t=="S"?[take(0),-1]:[-1,-1]}
  for(i=0;i<Q;i++){var pr2=res[i];[0,1].forEach(function(c){var v=pr2[c]>0?pr2[c]-1:-1;sl.push(v)})}
 }
 sl.forEach(function(v,i){if(v>=0&&sl[i^1]===-1){seed[v]="シード";pos.push(i)}});
 return{sl:sl,seed:seed,P:T,pos:pos}}

/* ---- 実際の組み方：枚の左右それぞれを「上下で半分ずつ」に分け、4枠ずつの“かたまり”に出場者をできるだけ均等に入れる ---- */
function cdSlotsC(R,sh){var sn={};(sh.sn||[]).forEach(function(n){sn[n]=1});
 var sd=function(a,b){var o={n:Math.max(0,b-a+1),s:[],u:[]},i;for(i=a;i<=b;i++){if(sn[i])o.s.push(i);else o.u.push(i)}return o};
 var A=[sd(sh.l[0],sh.l[1]),sd(sh.r[0],sh.r[1])],Pp=trP2(Math.max(A[0].n,A[1].n,2)),Q=Pp/2,U=Math.ceil(Q/2),T=2*Pp,sl=[],seed={},pos=[],h,i;
 for(h=0;h<2;h++){var o=A[h],n=o.n,ss=o.s.slice(),u=o.u.slice(),sz=[],ori={},take={},z0;
  for(i=0;i<U;i++)sz.push(0);
  var e0=n-2*U,K=Math.max(ss.length,e0,0);K=Math.min(K,U,Math.floor(n/3));
  while(ss.length>K)u.push(ss.pop());u.sort(function(a,b){return a-b});
  var sp={},used={};Object.keys({}).forEach(function(k){var q=sh.sp[k];k=+k;if(ss.indexOf(k)>=0&&q&&q[0]!=q[1]&&u.indexOf(q[0])>=0&&u.indexOf(q[1])>=0&&!used[q[0]]&&!used[q[1]]){sp[k]=[q[0],q[1]];used[q[0]]=used[q[1]]=1}});
  u=u.filter(function(x){return!used[x]});
  var order=[],seen={};cdPrio(Pp).forEach(function(z){var un=z[0]>>2;if(un<U&&!seen[un]){seen[un]=1;order.push({u:un,o:(z[0]&2)?1:0})}});
  var rv=[];for(i=0;i<U;i++)if(!seen[i])rv.push(i);rv.sort(function(a,b){return trRev(a,U)-trRev(b,U)});rv.forEach(function(un){order.push({u:un,o:un<U/2?0:1})});
  if(h==0&&U>=4){var q1=order.filter(function(z){return z.u==1})[0];if(q1){order=order.filter(function(z){return z.u!=1});order.push(q1)}}
  if(n-2*U>U){for(i=0;i<U;i++)sz[i]=3;var ex=n-3*U;order.forEach(function(z,j){if(j<ex)sz[z.u]=4});
    /* シードは、エントリー番号の順に並べたとき実際に来る位置（BYEのある3人ブロックの端）へ置く */
    var a1=sh[h?"r":"l"][0],nb=4*U-n,su=[],cm=[],cc=0,sj=0;
    ss.sort(function(x,y){return x-y});while(ss.length>nb)u.push(ss.pop());
    for(i=0;i<U;i++)sz[i]=4;
    ss.forEach(function(sv,qj){var t=sv-a1,left=ss.length-qj-1,bi=-1,bo=0,be=1e9,o,q,lo=su.length?su[su.length-1]+1:0;
     for(o=0;o<2;o++){for(q=lo;q<=U-1-left;q++){var er=Math.abs(4*q-qj+(o?2:0)-t);if(er<be){be=er;bi=q;bo=o}}}
     if(bi>=0){su.push(bi);sz[bi]=3;take[bi]=sv;ori[bi]=bo}});
    var ne=nb-su.length,lastS=su.length?su[su.length-1]:-1,cand=order.filter(function(z){return z.u>lastS&&take[z.u]==null}).concat(order.filter(function(z){return z.u<=lastS&&take[z.u]==null}));
    cand.forEach(function(z,j){if(j<ne)sz[z.u]=3});
    for(i=0;i<U;i++){cm[i]=cc;cc+=sz[i]}
    Object.keys(take).forEach(function(q){q=+q;ori[q]=(take[q]-a1-cm[q])>=1?1:0});
    u.sort(function(x,y){return x-y})}
  else if(K>0){var j,a0=sh[h?"r":"l"][0],pu=ss.map(function(sv){return Math.max(0,Math.min(U-1,Math.floor((sv-a0+0.5)/n*U)))}),it,cum=[],ex=[],
    fix=function(){for(j=1;j<pu.length;j++)if(pu[j]<=pu[j-1])pu[j]=pu[j-1]+1;if(pu.length&&pu[pu.length-1]>=U){pu[pu.length-1]=U-1;for(j=pu.length-2;j>=0;j--)if(pu[j]>=pu[j+1])pu[j]=pu[j+1]-1}},
    layout=function(){var isS={},fr=[],r=n-3*K,x=Math.floor(r/2),y=r%2,c=0;pu.concat(ex.map(function(z){return z.u})).forEach(function(q){isS[q]=1});for(i=0;i<U;i++){sz[i]=isS[i]?3:0;if(!isS[i])fr.push(i)}
     fr.sort(function(p1,p2){return trRev(p1,U)-trRev(p2,U)});fr.forEach(function(un,q){sz[un]=q<x?2:(q==x&&y?1:0)});for(i=0;i<U;i++){cum[i]=c;c+=sz[i]}};
   fix();order.forEach(function(z){if(pu.length+ex.length<K&&pu.indexOf(z.u)<0)ex.push(z)});
   for(it=0;it<6;it++){layout();var np=ss.map(function(sv,qj){var t=sv-a0,k2;for(k2=0;k2<U;k2++)if(cum[k2]<=t&&t<cum[k2]+sz[k2])return k2;return pu[qj]}),old=pu.join();pu=np;fix();if(pu.some(function(q){return ex.some(function(z){return z.u==q})})){pu=old.split(",").map(Number);break}if(pu.join()==old)break}
   layout();
   for(j=0;j<pu.length;j++){take[pu[j]]=ss[j];ori[pu[j]]=(ss[j]-a0-cum[pu[j]])>=1?1:0}
   ex.forEach(function(z){sz[z.u]=3;ori[z.u]=z.o})}
  else{var all=[];for(i=0;i<U;i++)all.push(i);all.sort(function(a,b){return trRev(a,U)-trRev(b,U)});var x2=Math.floor(n/2),y2=n%2;all.forEach(function(un,q){sz[un]=q<x2?2:(q==x2&&y2?1:0)})}
  var nT=sh[h?"rt":"lt"];
  if(nT!=null&&nT>=0&&nT<=n){var dl=nT,tp=0;for(i=0;i<U;i++)if(i<U/2)tp+=sz[i];dl=nT-tp;
   var pick=function(top,inc){var bi=-1;for(i=0;i<U;i++){if((i<U/2)!=top||take[i]!=null)continue;if(inc?sz[i]>=4:sz[i]<=0)continue;if(bi<0||(inc?sz[i]<sz[bi]:sz[i]>sz[bi]))bi=i}return bi};
   while(dl!=0){var qa=dl>0?pick(true,true):pick(true,false),qb=dl>0?pick(false,false):pick(false,true);if(qa<0||qb<0)break;sz[qa]+=dl>0?1:-1;sz[qb]+=dl>0?-1:1;dl+=dl>0?-1:1}}
  var nx=function(){return u.length?u.shift():-1};
  for(i=0;i<U;i++){var up=i<U/2?0:1,pr=[],c=sz[i],S=take[i];
   var Sp=function(v){return[v,-1]},M=function(){var a=nx(),b=nx();return[a,b]};
   if(c==0)pr=[[-1,-1],[-1,-1]];
   else if(c==1)pr=up?[[-1,-1],[nx(),-1]]:[[nx(),-1],[-1,-1]];
   else if(c==2){var m3=M();pr=[[m3[0],-1],[m3[1],-1]]}
   else if(c==3){var first=(ori[i]!=null?ori[i]:up)?1:0;var Mp=function(){return S!=null&&sp[S]?[sp[S][0],sp[S][1]]:M()};if(first){var m1=Mp(),s1=S!=null?S:nx();pr=[m1,Sp(s1)]}else{var s2=S!=null?S:nx(),m2=Mp();pr=[Sp(s2),m2]}}
   else pr=[M(),M()];
   if(Q==1)pr=[pr[0]];
   pr.forEach(function(p){[p[0],p[1]].forEach(function(v){sl.push(v>0?v-1:-1)})})}
  /* Q==1のとき枠数を揃える */
  while(sl.length<(h+1)*Pp)sl.push(-1)}
 sl.forEach(function(v,i){if(v>=0&&sl[i^1]===-1){seed[v]="シード";pos.push(i)}});
 return{sl:sl,seed:seed,P:T,pos:pos}}
function cdSlots(R,sh){return cdSlotsC(R,sh)}
function cdSn(v){var L=trL();if(!L)return;if(!L._sh){var R0=trR();if(!R0)return;if(!R0.sheets){R0.sheets=cdMk(R0,1);R0.ures={};trShI=0;trS=null}L=trL();if(!L||!L._sh)return}var o=[],m;String(v).split(/[,、，\s]+/).forEach(function(t){if(!t)return;m=t.match(/^(\d+)[-〜~ー](\d+)$/);if(m){for(var k=+m[1];k<=+m[2]&&k<=2000;k++)o.push(k)}else if(+t>0)o.push(+t)});
 o=o.filter(function(n,i,a){return a.indexOf(n)==i}).sort(function(a,b){return a-b});if(o.length)L._sh.sn=o;else delete L._sh.sn;if(L._sh.sp)Object.keys(L._sh.sp).forEach(function(k){if(o.indexOf(+k)<0)delete L._sh.sp[k]});L._sh.res={};L._r.ures={};trS=null;sv();render()}
function cdDayMk(){var e=EVC();if(!e.pds){e.pds=[{n:"1日目",g:e.pg||null}];e.pdi=0}else e.pds[e.pdi|0].g=e.pg||null;e.pds.push({n:(e.pds.length+1)+"日目",g:null});sv();render()}
function cdDayNmI(i,v){var e=EVC();if(e.pds&&e.pds[i]){e.pds[i].n=v||"日";sv();render()}}
function cdDyEnd(i,v){var R=trR();R.dy=R.dy||[];R.dy[i]=Math.max(1,Math.round(+v)||1);cdBuild(true);sv();render()}
function cdDyGet(R,i,nd,tot){if(R.dyb&&R.dyb[i])return Math.max(1,Math.min(tot,tot-Math.round(Math.log(R.dyb[i])/Math.LN2)));return R.dy&&R.dy[i]!=null?R.dy[i]:Math.max(1,Math.round(tot*(i+1)/nd))}
function cdDyBest(i,v){var R=trR();R.dyb=R.dyb||[];if(+v)R.dyb[i]=+v;else delete R.dyb[i];cdBuild(true);sv();render()}
function cdDcl(i,v){var R=trR();R.dcl=R.dcl||[];R.dcl[i]=v;sv();render()}
function cdClD(R,d){var t=R.dcl&&R.dcl[d];return t&&String(t).trim()?String(t).split(/[,、，\s]+/).filter(Boolean):cdCl(R)}
function cdDayOf(R,rn,nd,tot){var i;for(i=0;i<nd-1;i++)if(rn<=cdDyGet(R,i,nd,tot))return i;return nd-1}
function cdRn(ms,R){var N=R.sheets?R.sheets.length:0,mx=0;ms.forEach(function(z){if(!(N>1&&z.si==N))mx=Math.max(mx,z.r+1)});return ms.map(function(z){return(N>1&&z.si==N)?mx+z.r+1:z.r+1})}
function cdBuild(quiet){var e=EVC(),L=trR();if(!e||!L||!L.cm)return;var gs=cdGrids(e);if(quiet&&!gs.some(function(g){return g.ft}))return;
 if(!quiet&&gs.length&&!gs.some(function(g){return g.ft})&&!confirm("今の進行表を、トーナメントのコート割り振りで作り直します。続けますか？"))return;
 var old={};gs.forEach(function(g){g.rows.forEach(function(r){r.c.forEach(function(c){if(c.mk&&c.p)old[c.mk]=c.p})})});
 var ms=cdAllMs(e,L),rn=cdRn(ms,L),tot=Math.max.apply(null,rn.concat([1])),nd=e.pds&&e.pds.length?e.pds.length:1,days=[],d,o,j,codes=cdCodes(cdKinds(e));for(d=0;d<nd;d++)days.push({mo:0,mn:1e9,cells:{}});
 ms.forEach(function(z,i){var m=L.cm[z.key];if(!m||!m.c||!m.o)return;var dd=cdDayOf(L,rn[i],nd,tot),ci=cdClD(L,dd).indexOf(m.c);if(ci<0)return;var D=days[dd],ns=m.n||1,q;for(q=0;q<ns;q++){var sk=ns>1?z.key+"#"+q:z.key,ov=ns>1?L.cm[sk]:null,cn=ov&&ov.c?ov.c:m.c,oo=ov&&ov.o?ov.o:m.o+q,cj=cdClD(L,dd).indexOf(cn);if(cj<0)continue;D.cells[oo+","+cj]=Object.assign({},z,{sk:sk,sub:ns>1?q:null,ns:ns});D.mn=Math.min(D.mn,oo);D.mo=Math.max(D.mo,oo)}});
 days.forEach(function(D,d){var cs=cdClD(L,d),rows=[];if(D.mo>0)for(o=D.mn;o<=D.mo;o++){var r={l:String(o-D.mn+1),c:[]};for(j=0;j<cs.length;j++){var z=D.cells[o+","+j];if(z){var c={t:cdSide(z.C,z.r,z.k,0)+" vs "+cdSide(z.C,z.r,z.k,1),mk:z.sk};if(z.sub!=null){c.cd=codes[z.sub]||"";c.sb=z.sub;var pl=(z.o.sa||0)+(z.o.sb||0);if(z.o.w!=null&&z.o.sa!=null&&pl<z.ns&&z.sub>=pl){c.t="BYE";c.by=1}}if(old[z.sk])c.p=old[z.sk];c.cn=cs[j];c.o=o;r.c.push(c)}else r.c.push({t:"",cn:cs[j],o:o})}rows.push(r)}
  var g=rows.length?{cols:cs.slice(),rows:rows,t:L.nm+(nd>1?" "+e.pds[d].n:"")+" 進行表",corner:"#",u:Date.now(),ft:1}:null;
  if(nd>1){e.pds[d].g=g;if(d==(e.pdi|0))e.pg=g||undefined}else e.pg=g||undefined})}
function cdDyUI(){var e=EVC(),R=trR(),h='<h3>日程（何日目に何回戦まで）</h3>';if(!e.pds||e.pds.length<2)return h+'<div class="small">1日目・2日目…と分けるときは日を追加してください。進行表も日ごとに作られます。</div><div class="row"><button onclick="cdDayMk()">＋ 2日目を作る</button></div>';
 var nd=e.pds.length,ms=cdAllMs(e,R),tot=Math.max.apply(null,cdRn(ms,R).concat([1]));h+='<div class="small">全'+tot+'回戦（決勝まで）。各日の終わりを「◯回戦まで」か「ベスト◯まで決定」で入れます。コート名も日ごとに別々に決められます。</div>';
 e.pds.forEach(function(dd,i){var last=i==nd-1,b=(R.dyb&&R.dyb[i])||0;
  h+='<div class="card" style="margin:6px 0;padding:8px"><div class="row" style="align-items:center;flex-wrap:wrap"><input value="'+esc(dd.n)+'" style="max-width:6.5em" onchange="cdDayNmI('+i+',this.value)">'+(last?"<span>は それ以降（決勝まで）</span>":'<span>は</span><input type="number" inputmode="numeric" value="'+cdDyGet(R,i,nd,tot)+'" style="width:4em;text-align:center"'+(b?" disabled":"")+' onchange="cdDyEnd('+i+',this.value)"><span>回戦まで</span><span class="small">または</span><select style="width:auto" onchange="cdDyBest('+i+',this.value)"><option value="">ベスト指定なし</option>'+[128,64,32,16,8,4,2,1].map(function(n){return'<option value="'+n+'"'+(b==n?" selected":"")+">"+(n==1?"優勝まで決定":"ベスト"+n+"まで決定")+"</option>"}).join("")+"</select>")+'</div><div class="row" style="align-items:center;margin-top:4px"><span class="small">コート名</span><input value="'+esc(cdClD(R,i).join(","))+'" onchange="cdDcl('+i+',this.value)"></div></div>'});
 return h+'<div class="row"><button onclick="cdDayMk()">＋ 日を追加</button></div>'}
var cdUI4=trUI;trUI=function(){var h=cdUI4.apply(this,arguments),L=trL();if(!L)return h;
 var a='<h3>シードの位置（細かく調整）</h3>',i=h.indexOf(a);
 if(i>=0){var n,b='<h3>出場者（名前と所属は別々に）</h3>',j=h.indexOf(b);
  var sh0=L._sh,sn='<h3>シード（エントリー番号で指定）</h3><div class="small">シードにするエントリー番号を入れます（例 1,36,10-12）。シードの次の2ペアが1回戦を戦い、その勝者とシードが当たります。空欄なら自動で左右対称に置きます。</div><input value="'+esc(((sh0&&sh0.sn)||[]).join(","))+'" placeholder="例: 1, 36" onchange="cdSn(this.value)">'+cdSpUI(L);
  var en='<button onclick="cdSxAuto()">角・中の数から自動に戻す</button></div>',k2=h.indexOf(en,i);
  h=h.slice(0,i)+sn+(k2>=0&&k2<j?h.slice(k2+en.length,j):"")+h.slice(j)}
 return h.replace('<h3>コートの割り振り</h3>',cdDyUI()+'<h3>コートの割り振り</h3>')};

/* ---- 同じ名前（◯日目だけ違う）で同じ年度のイベントは、ドロー・リーグ表・進行表を共有する ---- */
var cdGc={s:"",g:{}},cdNorm={};
function cdFy(d){var m=String(d||"").match(/(\d{4})\D+(\d{1,2})/);if(!m)return"";var y=+m[1],mo=+m[2];return String(mo<4?y-1:y)}
function cdDayNo(t){t=String(t||"");if(/初日/.test(t))return 1;if(/最終日/.test(t))return 99;var m=t.match(/\d+/);if(m)return+m[0];var k="一二三四五六七".indexOf(t.replace(/[^一二三四五六七]/g,"").charAt(0));return k>=0?k+1:0}
function cdSp(n){var s=String(n||"").normalize("NFKC"),r=rsSplit(s);if(r.day)return{base:r.base,d:cdDayNo(r.day)};var m=s.match(/(?:第\s*)?(\d+)\s*(?:回戦|ラウンド|R)\s*$/i);if(!m)return null;var b=s.slice(0,m.index).replace(/[\s・\-_~〜:()【】\[\]「」]/g,"").toLowerCase();return b?{base:b,d:+m[1]}:null}
function cdGroups(){if(typeof db==="undefined"||!db||!db.ev)return{};var s="",i;for(i=0;i<db.ev.length;i++){var x=db.ev[i];s+=x.id+"|"+x.name+"|"+x.date+";"}
 if(cdGc.s!==s){cdGc.s=s;cdGc.g={};var by={};db.ev.forEach(function(x){var r=cdSp(x.name);if(!r)return;var k=r.base+"@"+cdFy(x.date);(by[k]=by[k]||[]).push({e:x,d:r.d})});
  Object.keys(by).forEach(function(k){if(by[k].length>1){by[k].sort(function(a,b){return a.d-b.d});by[k].forEach(function(z){cdGc.g[z.e.id]=by[k]})}})}
 return cdGc.g}
function cdHas(e){return!!((e.tn&&e.tn.ls&&e.tn.ls.length)||(e.lg&&e.lg.ls&&e.lg.ls.length)||(e.pds&&e.pds.length)||(e.pg&&e.pg.rows&&e.pg.rows.length))}
function cdShare(e){if(!(e.uni===1||e.sh))return;var g=cdGroups()[e.id];if(!g)return;var P=null;g.forEach(function(z){if(!P&&!z.e.sh&&cdHas(z.e))P=z});if(!P||P.e===e)return;var p=P.e,my=null;g.forEach(function(z){if(z.e===e)my=z});
 if(e.sh!==p.id){if(e.sh||cdHas(e))return;e.sh=p.id;sv()}
 if(!cdNorm[p.id]){cdNorm[p.id]=1;if(p.pds&&p.pds.length)p.pds[Math.min(p.pdi|0,p.pds.length-1)].g=p.pg||p.pds[Math.min(p.pdi|0,p.pds.length-1)].g||null}
 if(p.tn)e.tn=p.tn;if(p.lg)e.lg=p.lg;
 if(p.pds&&p.pds.length){e.pds=p.pds;if(e.pdi==null||e.pdi>=p.pds.length||!e.pdx){e.pdi=Math.max(0,Math.min((my?my.d:1)-1,p.pds.length-1));e.pdx=1}e.pg=p.pds[e.pdi].g||undefined}
 else if(p.pg)e.pg=p.pg}
var cdE0=EVC;EVC=function(){var e=cdE0.apply(this,arguments);if(e){try{cdShare(e)}catch(x){}}return e};

var cdTU2=trUI;trUI=function(){var h=cdTU2.apply(this,arguments);try{var L=trL(),e=EVC();if(trS&&L&&L.kind=="団体"){var C=trCalc(e,L),o=C.lv[trS.r]&&C.lv[trS.r][trS.k];if(o&&o.a>=0&&o.b>=0){var X=C.nm(o.a),Y=C.nm(o.b),t=null;cdTies(e).forEach(function(z){if(!t&&((trSame(z.x,X)&&trSame(z.y,Y))||(trSame(z.x,Y)&&trSame(z.y,X))))t=z});if(t&&t.subs&&t.subs.length)h+='<div class="card" style="margin-top:8px"><b>団体戦の内訳</b>'+cdTieH(t,!trSame(t.x,X))+"</div>"}}}catch(x){}return h};

/* ---- 簡易入力モード（採点票）：ポイントを○×で記録。サーバー・サイド・時刻・審判も入力 ---- */
function shHm(){var d=new Date();return("0"+d.getHours()).slice(-2)+":"+("0"+d.getMinutes()).slice(-2)}
function shRo(){return !!((typeof SHARE!="undefined"&&SHARE)||(window.CTX&&CTX.ro))}
function shMode(v){var m=cm();if(!m||shRo())return;if(v)m.sm=1;else delete m.sm;sv();render()}
function shPt(side){var m=cm();if(!m||shRo()||calc(m).over)return;m.log.push({pl:side*2,k:"w",s:"",h:"",c:"",rc:"",sk:"",lp:"",m:"",f:1,q:1});m.dr={f:1};m.tt=m.tt||{};if(!m.tt.s)m.tt.s=shHm();
 if(calc(m).over){m.e=Date.now();if(!m.tt.e)m.tt.e=shHm()}sv();render()}
function shUndo(){var m=cm();if(!m||shRo()||!m.log.length)return;m.log.pop();m.e=null;if(!calc(m).over&&m.tt)delete m.tt.e;if(!m.log.length&&m.tt)delete m.tt.s;sv();render()}
function shF(k,v){var m=cm();if(!m||shRo())return;if(k=="s"||k=="e"){m.tt=m.tt||{};if(v)m.tt[k]=v;else delete m.tt[k]}else if(k=="rm"||k=="rs"){m.rf=m.rf||["",""];m.rf[k=="rm"?0:1]=v}else if(k=="sd"){if(v)m.sd=v;else delete m.sd}sv()}
function shSf(v){var m=cm();if(!m||shRo())return;m.sf=+v?1:0;sv();render()}
function shSheet(m){var c=calc(m),ro=shRo(),A=m.a.filter(Boolean).join("・")||"自ペア",B=m.b.filter(Boolean).join("・")||"相手ペア",tt=m.tt||{},rf=m.rf||["",""],I='style="padding:6px;min-width:0"';
 var last=c.over?c.gl.length-1:c.gi,h='<div class="card"><b>📝 採点票（簡易入力）</b><div class="small">'+esc(SA(m))+" vs "+esc(m.sb||"")+" / "+m.n+"Gマッチ"+(m.c?" / コート"+m.c:"")+'</div>'+
  '<div class="row" style="align-items:center;margin-top:6px;flex-wrap:wrap"><span>開始</span><input type="time" '+I+' value="'+esc(tt.s||"")+'" onchange="shF(\'s\',this.value)"'+(ro?" disabled":"")+'><span>終了</span><input type="time" '+I+' value="'+esc(tt.e||"")+'" onchange="shF(\'e\',this.value)"'+(ro?" disabled":"")+'></div>'+
  '<div class="row" style="align-items:center;margin-top:6px;flex-wrap:wrap"><span>主審</span><input '+I+' value="'+esc(rf[0]||"")+'" onchange="shF(\'rm\',this.value)" style="max-width:8em"'+(ro?" disabled":"")+'><span>副審</span><input '+I+' value="'+esc(rf[1]||"")+'" onchange="shF(\'rs\',this.value)" style="max-width:8em"'+(ro?" disabled":"")+'></div>'+
  '<div class="row" style="align-items:center;margin-top:6px;flex-wrap:wrap"><span>先にサーブ</span><select style="width:auto" onchange="shSf(this.value)"'+(ro?" disabled":"")+'><option value="0"'+(m.sf?"":" selected")+'>'+esc(A)+'</option><option value="1"'+(m.sf?" selected":"")+'>'+esc(B)+'</option></select><span>サイド</span><select style="width:auto" onchange="shF(\'sd\',this.value)"'+(ro?" disabled":"")+'><option value="">未選択</option><option'+(m.sd=="左"?" selected":"")+'>左</option><option'+(m.sd=="右"?" selected":"")+'>右</option></select><span class="small">（自ペアのコート側）</span></div></div>';
 h+='<div class="card" style="text-align:center"><div class="small">ゲームカウント</div><div style="font-size:34px;font-weight:700">'+GS(m,c,0)+" - "+GS(m,c,1)+"</div>"+(c.over?'<div class="win">勝者：'+esc(c.over==1?A:B)+"</div>":"")+"</div>";
 var side=function(g,i,sv){var mk=g.pts.map(function(x){return'<span style="display:inline-block;min-width:26px;text-align:center;font-size:20px;font-weight:700;color:'+(x.wt==i?"var(--"+(i?"b":"a")+")":"var(--tx);opacity:.6")+'">'+(x.wt==i?"○":"×")+"</span>"}).join("");
  return'<div style="display:flex;align-items:center;gap:6px;margin:4px 0"><span style="min-width:24px;height:24px;border:1.5px solid var(--'+(i?"b":"a")+');border-radius:50%;text-align:center;line-height:22px;font-weight:700;font-size:13px">'+(sv==i?"S":"R")+'</span><span class="small" style="min-width:4em;max-width:6em;overflow:hidden;white-space:nowrap;text-overflow:ellipsis">'+esc(i?B:A)+'</span><div style="flex:1;display:flex;flex-wrap:wrap">'+mk+"</div></div>"};
 for(var gi=0;gi<=last;gi++){var pts=c.pts.filter(function(x){return x.gi==gi}),done=gi<c.gl.length,sc=done?c.gl[gi].s:c.p[0]+"-"+c.p[1],svr=pts.length?pts[0].st:c.nx.t,g={pts:pts};
  h+='<div class="card"><div style="display:flex;justify-content:space-between"><b>第'+(gi+1)+"ゲーム"+(!done&&!c.over&&c.fin?"（ファイナル）":"")+'</b><b style="font-size:20px">'+sc+(done?"":' <span class="small">進行中</span>')+"</b></div>"+side(g,0,svr)+side(g,1,svr)+"</div>"}
 if(!ro&&!c.over)h+='<div class="row" style="margin:8px 0;position:sticky;bottom:70px"><button class="blk" style="flex:1;padding:18px 6px;background:var(--a);color:#fff" onclick="shPt(0)">'+esc(A)+"<br>得点 ○</button>"+'<button class="blk" style="flex:1;padding:18px 6px;background:var(--b);color:#fff" onclick="shPt(1)">'+esc(B)+"<br>得点 ○</button></div>";
 if(!ro)h+='<div class="row"><button onclick="shUndo()"'+(m.log.length?"":" disabled")+'>↩ 1点戻す</button><button onclick="shMode(0)">🔎 詳細入力に切り替え</button></div>';
 return h}
var shE0=entry;entry=function(m){if(m&&m.sm)return shSheet(m);var h=shE0.apply(this,arguments);return m&&!m.ro&&!shRo()?'<div class="row" style="margin-bottom:6px"><button onclick="shMode(1)">📝 簡易入力（採点票）に切り替え</button></div>'+h:h};

/* ---- ドローの表示設定：全体／ラウンド、表示範囲（1R〜FR）、2列表示、倍率 ---- */
var cdVw={m:"all",from:0,col:1,z:100};
try{var cdVs=JSON.parse(localStorage.getItem("cdVw")||"null");if(cdVs)cdVw=Object.assign(cdVw,cdVs)}catch(x){}
function cdVwSet(k,v){cdVw[k]=v;try{localStorage.setItem("cdVw",JSON.stringify(cdVw))}catch(x){}render()}
function cdRLab(R,r){var l=R-1-r;return l==0?"FR":l==1?"SF":l==2?"QF":(r+1)+"R"}
function cdVwBar(C){var R=C.R,o="",r;for(r=0;r<R;r++)o+='<option value="'+r+'"'+(cdVw.from==r?" selected":"")+">"+cdRLab(R,r)+"</option>";
 return'<details open style="margin:6px 0"><summary class="small">⚙ 表示設定</summary><div class="row" style="align-items:center;flex-wrap:wrap;margin-top:6px"><div class="ch" style="margin:0"><button class="'+(cdVw.m=="all"?"on":"")+'" onclick="cdVwSet(\'m\',\'all\')">全体</button><button class="'+(cdVw.m=="round"?"on":"")+'" onclick="cdVwSet(\'m\',\'round\')">ラウンド</button></div>'+
  (cdVw.m=="round"?'<span>表示範囲</span><select style="width:auto" onchange="cdVwSet(\'from\',+this.value)">'+o+'</select><span class="small">（ここから最大4回戦分）</span>':'<label style="display:flex;align-items:center;gap:6px;margin:0"><input type="checkbox" style="width:auto"'+(cdVw.col?" checked":"")+' onchange="cdVwSet(\'col\',this.checked?1:0)">2列表示（左右から）</label>')+
  '<span>倍率</span><input type="range" min="50" max="150" step="10" value="'+cdVw.z+'" style="width:130px" oninput="cdVw.z=+this.value;this.nextSibling.textContent=this.value+\'%\'" onchange="cdVwSet(\'z\',+this.value)"><span>'+cdVw.z+'%</span></div></details>'}
function cdZoom(h){var z=cdVw.z/100;if(z==1)return h;return h.replace(/<svg viewBox="0 0 ([\d.]+) ([\d.]+)" width="[\d.]+" height="[\d.]+" style="display:block;min-width:[\d.]+px">/,function(a,w,hh){return'<svg viewBox="0 0 '+w+" "+hh+'" width="'+(w*z).toFixed(0)+'" height="'+(hh*z).toFixed(0)+'" style="display:block;min-width:'+(w*z).toFixed(0)+'px">'})}
function cdRoundSvg(L,C,from,cnt){var R=C.R,RED="#d9605a",GR="#9aa0a6",W=214,GAP=72,PH=64,TOP=42,to=Math.min(R-1,from+cnt-1),vis=function(o){return o.a!==-1&&o.b!==-1},h="",r,k,Y=[];
 /* 縦位置：最初の回は表示する試合を順に並べ、先の回は下の位置の平均 */
 var n0=C.lv[from].length,y0=[],rank=0,last=null;for(k=0;k<n0;k++){if(vis(C.lv[from][k])){y0.push(rank*PH);last=rank*PH;rank++}else y0.push(null)}
 var nx=null;for(k=n0-1;k>=0;k--){if(y0[k]!=null)nx=y0[k];else if(y0[k]==null){var pv=null,q;for(q=k-1;q>=0&&y0[q]==null;q--);pv=q>=0?y0[q]:null;y0[k]=-1e9;y0[k]={f:1,p:pv,n:nx}}}
 var base=[];for(k=0;k<n0;k++){var v=y0[k];if(v&&v.f)v=v.p!=null?v.p+PH/2:(v.n!=null?v.n-PH/2:0);base.push(v)}
 for(r=from;r<=to;r++){var m=C.lv[r].length,sp=Math.pow(2,r-from),ys=[];for(k=0;k<m;k++){var s=0,c=0,i;for(i=k*sp;i<(k+1)*sp&&i<n0;i++){s+=base[i];c++}ys.push(c?s/c:0)}
  for(k=1;k<m;k++)if(ys[k]<ys[k-1]+PH&&vis(C.lv[r][k])&&vis(C.lv[r][k-1]))ys[k]=ys[k-1]+PH;Y[r]=ys}
 var mx=0;for(r=from;r<=to;r++)C.lv[r].forEach(function(o,k){if(vis(o))mx=Math.max(mx,Y[r][k])});
 var Wt=(to-from+1)*(W+GAP)+10,Ht=TOP+mx+PH+10,X=function(r){return 6+(r-from)*(W+GAP)},T=function(x,y,t,o){return'<text x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" font-size="'+(o.f||11)+'" fill="'+(o.c||"currentColor")+'"'+(o.b?' font-weight="700"':"")+' text-anchor="'+(o.a||"start")+'">'+esc(t)+"</text>"};
 for(r=from;r<=to;r++){h+=T(X(r),16,cdRound(R,r),{b:1,f:12});C.lv[r].forEach(function(o,k){if(!vis(o))return;var y=TOP+Y[r][k],x=X(r),sel=trS&&trS.r==r&&trS.k==k,w=o.w;
  var nm=function(v){return v==null?"未定":(v+1)+" "+C.nm(v)},sc=function(i){return i?o.sb:o.sa},rw=function(i,yy){var win=w==i;return T(x+8,yy,nm(i?o.b:o.a).slice(0,17),{b:win,c:win?RED:null,f:11})+(o.sa!=null?T(x+W-8,yy,String(sc(i)),{a:"end",b:win,c:win?RED:null,f:12}):"")};
  h+='<rect x="'+x+'" y="'+(y-22)+'" width="'+W+'" height="44" rx="8" fill="'+(sel?"#f2c14e55":"var(--card,#fff)")+'" stroke="'+(w!=null?RED:GR)+'" stroke-width="'+(w!=null?1.8:1)+'"'+(o.a>=0&&o.b>=0?' onclick="trSel('+r+","+k+')" style="cursor:pointer"':"")+"/>"+
   '<line x1="'+x+'" x2="'+(x+W)+'" y1="'+y+'" y2="'+y+'" stroke="'+GR+'" stroke-opacity=".4"/>'+rw(0,y-7)+rw(1,y+15);
  if(r<to){var pk=k>>1,po=C.lv[r+1][pk];if(po&&vis(po)){var py=TOP+Y[r+1][pk],xm=x+W+GAP/2,red=w!=null;h+='<path d="M'+(x+W)+" "+y+" H"+xm+" V"+py+" H"+(X(r+1))+'" fill="none" stroke="'+(red?RED:GR)+'" stroke-width="'+(red?1.8:1)+'"/>'}}})}
 return'<div style="overflow:auto;background:var(--card,#fff);border-radius:12px;border:1px solid #8884"><svg viewBox="0 0 '+Wt+" "+Ht.toFixed(0)+'" width="'+Wt+'" height="'+Ht.toFixed(0)+'" style="display:block;min-width:'+Wt+'px">'+h+"</svg></div>"}
var cdSv0=trSvg;trSvg=function(L,C){var h;try{h=cdVw.m=="round"?cdRoundSvg(L,C,Math.min(cdVw.from,C.R-1),4):(cdVw.col?cdSv0.apply(this,arguments):cdRoundSvg(L,C,0,C.R))}catch(x){h=cdSv0.apply(this,arguments)}return cdVwBar(C)+cdZoom(h)};

function cdUniBar(e){var g=cdGroups()[e.id];if(!g||e.uni!=null||e.sh)return"";
 return'<div class="card" style="border:2px solid var(--ac)"><b>🔗 同じ大会の別日かもしれません</b><div class="small" style="margin:4px 0">同じ年度に、名前がそろったイベントがあります：<br>'+g.map(function(z){return esc(z.e.name)}).join("<br>")+'<br>これらで、ドロー・リーグ表・進行表を共通にし、試合一覧・スタッツ・結果もまとめて見られるようにしますか？「しない」を選ぶと何も変わりません。</div><div class="row"><button class="on" onclick="cdUni(1)">統一する</button><button onclick="cdUni(0)">しない</button></div></div>'}
function cdUni(v){var e=EVC(),g=cdGroups()[e.id];if(!g)return;g.forEach(function(z){z.e.uni=v});sv();render()}
var cdUvD=vDr;vDr=function(){var e=EVC();return(e?cdUniBar(e):"")+cdUvD.apply(this,arguments)};
var cdUvL=vLg;vLg=function(){var e=EVC();return(e?cdUniBar(e):"")+cdUvL.apply(this,arguments)};
var cdUvP=vPg;vPg=function(){var e=EVC();return(e?cdUniBar(e):"")+cdUvP.apply(this,arguments)};

/* 進行表：長押ししてドラッグで、試合（団体戦は1つの対戦）を別のコート・順番へ移す */
var cdDg=null;
function cdMove(gi,ri,ci,gj,rj,cj){var e=EVC(),gs=cdGrids(e),g=gs[gi],h=gs[gj];if(!g||g!==h||(ri==rj&&ci==cj))return;var A=g.rows[ri]&&g.rows[ri].c[ci],B=g.rows[rj]&&g.rows[rj].c[cj];if(!A||!B)return;
 if(g.ft){var R=trR();if(!R||!R.cm)return;var put=function(cell,dst){if(!cell||!cell.mk)return;var k=cell.mk,m=R.cm[k];if(!m){m=R.cm[k]={c:dst.cn,o:dst.o}}else{m.c=dst.cn;m.o=dst.o}};
  var a=A.mk,b=B.mk,ca={cn:A.cn,o:A.o},cb={cn:B.cn,o:B.o};
  if(a)put(A,cb);if(b)put(B,ca);cdBuild(true)}
 else{var t=g.rows[ri].c[ci];g.rows[ri].c[ci]=g.rows[rj].c[cj];g.rows[rj].c[cj]=t}
 pgSel=null;sv();render()}
(function(){var tmr=null,st=null,hl=null,pt=function(ev){var t=ev.touches&&ev.touches[0]||ev.changedTouches&&ev.changedTouches[0]||ev;return{x:t.clientX,y:t.clientY}},cell=function(x,y){var el=document.elementFromPoint(x,y);return el&&el.closest?el.closest("td[data-ri]"):null},clr=function(){if(hl){hl.style.outline="";hl=null}};
 var down=function(ev){var td=ev.target&&ev.target.closest&&ev.target.closest("td[data-mk]");if(!td||!td.getAttribute("data-mk"))return;if((window.CTX&&CTX.ro)||(typeof SHARE!="undefined"&&SHARE))return;var p=pt(ev);st={td:td,x:p.x,y:p.y};clearTimeout(tmr);tmr=setTimeout(function(){cdDg={td:td};td.style.opacity=".5";if(navigator.vibrate)try{navigator.vibrate(30)}catch(x){}},450)};
 var move=function(ev){var p=pt(ev);if(!cdDg){if(st&&(Math.abs(p.x-st.x)>10||Math.abs(p.y-st.y)>10)){clearTimeout(tmr);st=null}return}if(ev.cancelable)ev.preventDefault();var c=cell(p.x,p.y);if(c!==hl){clr();if(c&&c!==cdDg.td){c.style.outline="3px dashed #d4165c";hl=c}}};
 var up=function(ev){clearTimeout(tmr);var d=cdDg;cdDg=null;st=null;clr();if(!d)return;d.td.style.opacity="";var p=pt(ev),c=cell(p.x,p.y);if(c&&c!==d.td){var a=d.td;cdMove(+a.getAttribute("data-gi"),+a.getAttribute("data-ri"),+a.getAttribute("data-ci"),+c.getAttribute("data-gi"),+c.getAttribute("data-ri"),+c.getAttribute("data-ci"))}};
 document.addEventListener("touchstart",down,{passive:true});document.addEventListener("touchmove",move,{passive:false});document.addEventListener("touchend",up);document.addEventListener("touchcancel",function(){clearTimeout(tmr);cdDg=null;st=null;clr()});
 document.addEventListener("mousedown",down);document.addEventListener("mousemove",move);document.addEventListener("mouseup",up)})();

/* エントリー番号（ドロー・リーグの出場者番号） */
function cdEnNo(e,n){if(!n||cdPh(n))return 0;var ls=(e.tn&&e.tn.ls)||[],cur=null;try{cur=trR()}catch(x){}var order=cur?[cur].concat(ls.filter(function(z){return z!==cur})):ls,i,j;
 for(i=0;i<order.length;i++){var R=order[i],en=R&&R.ent||[];for(j=0;j<en.length;j++)if(en[j]&&trSame(en[j],n))return j+1}
 var G=(e.lg&&e.lg.ls)||[];for(i=0;i<G.length;i++)for(j=0;j<G[i].t.length;j++)if(G[i].t[j]&&trSame(G[i].t[j],n))return j+1;return 0}
/* 進行表・ドロー・リーグ表で入力した結果を「試合結果」にも表示 */
function cdResAll(e){var out=[],seen={},nm=function(x){return String(x||"").replace(/[\s\/／・]/g,"")},add=function(x,y,a,b,lab){if(!x||!y||cdPh(x)||cdPh(y)||a==null||b==null||a===""||b==="")return;a=+a;b=+b;if(isNaN(a)||isNaN(b))return;var k=[nm(x),nm(y)].sort().join("|")+"|"+(nm(x)<nm(y)?a+"-"+b:b+"-"+a);if(seen[k])return;seen[k]=1;out.push({x:x,y:y,a:a,b:b,lab:lab})};
 cdTies(e).forEach(function(t){if(t.subs||t.s!=2||t.a==null)return;add(t.x,t.y,t.a,t.b,(t.co?t.co+"コート ":"")+"進行表"+(t.n?" "+t.n+"試合目":""))});
 ((e.tn&&e.tn.ls)||[]).forEach(function(R){try{cdAllMs(e,R).forEach(function(z){var o=z.C.lv[z.r][z.k];if(o&&o.a>=0&&o.b>=0&&o.sa!=null&&o.sb!=null)add(z.C.nm(o.a),z.C.nm(o.b),o.sa,o.sb,R.nm+" "+cdRound(z.C.R,z.r))})}catch(x){}});
 ((e.lg&&e.lg.ls)||[]).forEach(function(L){var i,j;for(i=0;i<L.t.length;i++)for(j=i+1;j<L.t.length;j++){var v=L.r&&L.r[lgKey(i,j)];if(v&&v[0]!=null&&v[1]!=null&&v[0]!==""&&v[1]!=="")add(L.t[i],L.t[j],v[0],v[1],L.nm+" リーグ戦")}});
 var real=db.ms.filter(function(m){return m.ev==e.id});
 return out.filter(function(r){return!real.some(function(m){var na=nm((m.a||[]).join("")),nb=nm((m.b||[]).join("")),x=nm(r.x),y=nm(r.y),sb=nm(m.sb);return(na&&nb&&((na==x&&nb==y)||(na==y&&nb==x)))||(sb&&(sb==x||sb==y))})})}
function cdResCard(e){if(!e)return"";var l=cdResAll(e);if(!l.length)return"";
 return'<div class="card"><b>🗓 進行表・ドローの結果</b> <span class="small">'+l.length+'試合（結果のみ。スタッツは入力した試合だけに出ます）</span>'+l.map(function(r){var nx=cdEnNo(e,r.x),ny=cdEnNo(e,r.y),w=r.a>r.b?0:r.b>r.a?1:-1;return'<div style="border-top:1px solid var(--bd);padding:6px 0"><div style="display:flex;align-items:center;gap:6px"><div style="flex:1;min-width:0;'+(w==0?"font-weight:700;color:#d4165c":"")+'">'+(nx?'<span class="small">'+nx+" </span>":"")+esc(r.x)+'</div><b style="white-space:nowrap">'+r.a+" - "+r.b+'</b><div style="flex:1;min-width:0;text-align:right;'+(w==1?"font-weight:700;color:#d4165c":"")+'">'+esc(r.y)+(ny?'<span class="small"> '+ny+"</span>":"")+'</div></div><div class="small">'+esc(r.lab||"")+"</div></div>"}).join("")+"</div>"}
var cdRs0=vRes;vRes=function(){var h=cdRs0.apply(this,arguments),c="";try{c=cdResCard(EVC())}catch(x){}return h+c};

/* ===== 会場ごとの進行表（同じ会場の男子・女子などは1枚にまとめる）／「第◯試合の勝者」を実名に／表示設定 ===== */
var cdGr0=cdGrids;
cdGrids=function(e){var a=cdGr0(e);if(e.vx)Object.keys(e.vx).forEach(function(v){(e.vx[v]||[]).forEach(function(g){if(g&&g.rows&&g.rows.length)a.push(g)})});return a};
function cdVnOf(R,d){var v=R.dvn&&R.dvn[d];return v!=null&&v!==""?v:(R.vn||"")}
function cdVns(e){var o=[],add=function(v){v=v||"";if(o.indexOf(v)<0)o.push(v)};add(e.vn);var nd=e.pds&&e.pds.length?e.pds.length:1;((e.tn&&e.tn.ls)||[]).forEach(function(R){if(R.cm&&Object.keys(R.cm).length)for(var d=0;d<nd;d++)add(cdVnOf(R,d))});if(e.vx)Object.keys(e.vx).forEach(function(v){if((e.vx[v]||[]).some(Boolean))add(v)});return o}
function cdVnNm(v,i){return v||(i==0?"会場1":"（会場名なし）")}
function cdInfo(z,R){var N=R.sheets?R.sheets.length:0;return{cat:R.nm,rdn:(N>1&&z.si!=null?(z.si==N?"上位ブロック ":(z.si+1)+"枚目 "):"")+cdRound(z.C.R,z.r)+(z.o.no?"（第"+z.o.no+"試合）":"")}}
function cdBuildV(e,V,quiet){
 var gs=cdGrids(e),nd=e.pds&&e.pds.length?e.pds.length:1,codes=cdCodes(cdKinds(e)),cur=(e.tn&&e.tn.i)|0,mem=[];
 e.tn.ls.forEach(function(R,ti){if(R.cm&&Object.keys(R.cm).length)mem.push({R:R,ti:ti})});
 ((e.lg&&e.lg.ls)||[]).forEach(function(L,g){if(L.cm&&Object.keys(L.cm).length)mem.push({R:L,ti:"L"+g})});
 var old={};gs.forEach(function(g){g.rows.forEach(function(r){r.c.forEach(function(c){if(c.mk&&c.p)old[(c.ti!=null?c.ti:cur)+"|"+c.mk]=c.p})})});
 var days=[],d,names=[];
 for(d=0;d<nd;d++){var nm=[];mem.forEach(function(M){if(cdVnOf(M.R,d)!=V)return;cdClD(M.R,d).forEach(function(n){if(nm.indexOf(n)<0)nm.push(n)})});names.push(nm);days.push({mo:0,mn:1e9,cells:{}})}
 mem.forEach(function(M){var R=M.R,ms=cdAllMs(e,R),rn=cdRn(ms,R),tot=Math.max.apply(null,rn.concat([1]));
  ms.forEach(function(z,i){var m=R.cm[z.key];if(!m||!m.c||!m.o)return;var dd=cdDayOf(R,rn[i],nd,tot),D=days[dd],ns=m.n||1,q;if(cdVnOf(R,dd)!=V)return;
   for(q=0;q<ns;q++){var sk=ns>1?z.key+"#"+q:z.key,ov=ns>1?R.cm[sk]:null,cn=ov&&ov.c?ov.c:m.c,oo=ov&&ov.o?ov.o:m.o+q,cj=names[dd].indexOf(cn);if(cj<0)continue;
    while(D.cells[oo+","+cj])oo++;
    D.cells[oo+","+cj]=Object.assign({},z,{sk:sk,sub:ns>1?q:null,ns:ns,ti:M.ti,R:R});D.mn=Math.min(D.mn,oo);D.mo=Math.max(D.mo,oo)}})});
 var active=(e.vn||"")==V,ttl=V?V:mem.map(function(M){return M.R.nm}).filter(function(x,i,a){return a.indexOf(x)==i}).join("・");
 days.forEach(function(D,d){var cs=names[d],rows=[],o,j;
  if(D.mo>0)for(o=D.mn;o<=D.mo;o++){var r={l:String(o-D.mn+1),c:[]};
   for(j=0;j<cs.length;j++){var z=D.cells[o+","+j];
    if(z){var c={t:cdSide(z.C,z.r,z.k,0)+" vs "+cdSide(z.C,z.r,z.k,1),mk:z.sk,ti:z.ti,cat:cdInfo(z,z.R).cat,rdn:cdInfo(z,z.R).rdn};
     if(z.sub!=null){c.cd=cdCodes(cdKinds(e,z.R))[z.sub]||"";c.sb=z.sub;var pl=(z.o.sa||0)+(z.o.sb||0);if(z.o.w!=null&&z.o.sa!=null&&pl<z.ns&&z.sub>=pl){c.t="BYE";c.by=1}}
     if(old[z.ti+"|"+z.sk])c.p=old[z.ti+"|"+z.sk];c.cn=cs[j];c.o=o;r.c.push(c)}
    else r.c.push({t:"",cn:cs[j],o:o})}
   rows.push(r)}
  var g=rows.length?{cols:cs.slice(),rows:rows,t:ttl+(nd>1?" "+e.pds[d].n:"")+" 進行表",corner:"#",u:Date.now(),ft:1,v:V}:null;
  if(active){if(nd>1){e.pds[d].g=g;if(d==(e.pdi|0))e.pg=g||undefined}else e.pg=g||undefined}
  else{e.vx=e.vx||{};e.vx[V]=e.vx[V]||[];e.vx[V][d]=g}})}
function cdBuildAll(e,quiet){cdVns(e).forEach(function(v){cdBuildV(e,v,quiet)})}
cdBuild=function(quiet){var e=EVC(),L=trR();if(!e||!L||!L.cm)return;var gs=cdGrids(e);if(quiet&&!gs.some(function(g){return g.ft}))return;
 if(!quiet&&gs.length&&!gs.some(function(g){return g.ft})&&!confirm("今の進行表を、トーナメントのコート割り振りで作り直します。続けますか？"))return;
 cdBuildAll(e,quiet)};
function cdVnSet(v,d){var e=EVC(),L=trR();if(!e||!L)return;v=String(v||"").trim().slice(0,30);var has=cdGrids(e).some(function(g){return g.ft}),old=cdVns(e);
 if(d==null){if(v==(L.vn||""))return;L.vn=v}else{L.dvn=L.dvn||[];if(v==(L.dvn[d]||""))return;L.dvn[d]=v}
 if(has){var all=old.concat(cdVns(e)).filter(function(x,i,a){return a.indexOf(x)==i});all.forEach(function(x){cdBuildV(e,x,true)})}sv();render()}
function cdVenSw(v){var e=EVC(),cur=e.vn||"";if(!e||v==cur)return;e.vx=e.vx||{};var nd=e.pds&&e.pds.length?e.pds.length:1,pi=e.pdi|0,arr=[],d,tgt=e.vx[v]||[];
 for(d=0;d<nd;d++)arr[d]=e.pds&&e.pds.length?(d==pi?e.pg:e.pds[d].g)||null:e.pg||null;
 for(d=0;d<nd;d++){var g=tgt[d]||undefined;if(e.pds&&e.pds.length){e.pds[d].g=g||null;if(d==pi)e.pg=g}else e.pg=g}
 e.vx[cur]=arr;delete e.vx[v];e.vn=v;pgSel=null;sv();render()}
var cdMv0=cdMove;
cdMove=function(gi,ri,ci,gj,rj,cj){var e=EVC(),gs=cdGrids(e),g=gs[gi],h=gs[gj];if(!g||g!==h||(ri==rj&&ci==cj))return cdMv0.apply(this,arguments);
 if(!g.ft)return cdMv0.apply(this,arguments);var A=g.rows[ri]&&g.rows[ri].c[ci],B=g.rows[rj]&&g.rows[rj].c[cj];if(!A||!B)return;
 var Rof=function(c){return cdRof(e,c.ti!=null?c.ti:(e.tn.i|0))},put=function(cell,dst){if(!cell||!cell.mk)return;var R=Rof(cell);if(!R||!R.cm)return;var k=cell.mk,m=R.cm[k];if(!m)R.cm[k]={c:dst.cn,o:dst.o};else{m.c=dst.cn;m.o=dst.o}};
 var ca={cn:A.cn,o:A.o},cb={cn:B.cn,o:B.o};if(A.mk)put(A,cb);if(B.mk)put(B,ca);cdBuildV(e,g.v||"",true);pgSel=null;sv();render()};
/* 試合が決まったら「第◯試合の勝者」を実際の名前にする */
var cdLvD=1,cdGr1=cdGrids;
function cdLive(e){if(!e||!e.tn||!e.tn.ls)return;var memo={};
 cdGr1(e).forEach(function(g){if(!g.ft)return;g.rows.forEach(function(r){r.c.forEach(function(c){if(!c.mk||c.by)return;var ti=c.ti!=null?c.ti:(e.tn.i|0),R=cdRof(e,ti);if(!R)return;
  if(!memo[ti]){var mm={};try{cdAllMs(e,R).forEach(function(z){mm[z.key]=z})}catch(x){}memo[ti]=mm}
  var z=memo[ti][String(c.mk).split("#")[0]];if(z){var t=cdSide(z.C,z.r,z.k,0)+" vs "+cdSide(z.C,z.r,z.k,1);if(t!=c.t)c.t=t;var f=cdInfo(z,R);c.cat=f.cat;c.rdn=f.rdn}})})})}
cdGrids=function(e){if(cdLvD){cdLvD=0;try{cdLive(e)}catch(x){}}return cdGr1(e)};
var cdSv9=sv;sv=function(){cdLvD=1;return cdSv9.apply(this,arguments)};
var cdVP9=vPg;vPg=function(){var e=EVC();if(e){cdLvD=1;try{cdGrids(e)}catch(x){}}return cdVP9.apply(this,arguments)};
/* 会場の設定（トーナメント画面）と会場の切り替え（進行表画面） */
var cdUI9=trUI;trUI=function(){var h=cdUI9.apply(this,arguments),e=EVC(),L=trR();if(!L||!e)return h;var vs=cdVns(e).filter(Boolean);
 var x='<h3>会場</h3><div class="small">同じ会場なら、男子・女子など別のトーナメントでも同じ名前にします（進行表が1枚にまとまります）。会場が違うときは別の名前にします（進行表が会場ごとに分かれます）。空欄＝同じ会場。</div><input list="cdVnL" value="'+esc(L.vn||"")+'" placeholder="例: 本会場 / 体育館" onchange="cdVnSet(this.value)"><datalist id="cdVnL">'+vs.map(function(v){return'<option value="'+esc(v)+'">'}).join("")+"</datalist>";
 if(e.pds&&e.pds.length>1)x+='<div class="small" style="margin-top:6px">日によって会場が変わるときは、日ごとに入れます（空欄＝上の会場と同じ）。</div>'+e.pds.map(function(dd,i){return'<div class="row" style="align-items:center;margin-top:4px"><span style="min-width:4.5em">'+esc(dd.n)+'</span><input list="cdVnL" value="'+esc((L.dvn&&L.dvn[i])||"")+'" placeholder="（'+esc(L.vn||"同じ")+'）" onchange="cdVnSet(this.value,'+i+')"></div>'}).join("");
 return h.indexOf("<h3>コートの割り振り</h3>")>=0?h.replace("<h3>コートの割り振り</h3>",x+"<h3>コートの割り振り</h3>"):h+x};
var cdVP8=vPg;vPg=function(){var h=cdVP8.apply(this,arguments),e=EVC();if(!e)return h;var vs=cdVns(e);if(vs.length<2)return h;var cur=e.vn||"";
 var bar='<div class="ch" style="margin:0 0 8px">'+vs.map(function(v,i){return'<button class="'+(v==cur?"on":"")+'" onclick="cdVenSw(\''+esc(v).replace(/\\/g,"\\\\")+'\')">'+esc(cdVnNm(v,i))+"</button>"}).join("")+"</div>";
 var k=h.indexOf('<div class="ch" style="margin:0 0 8px"><button class="'+(cdPgV=="card"?"on":"")+'" onclick="cdSet(');return k<0?bar+h:h.slice(0,k)+bar+h.slice(k)};
/* 表示設定：終了済みの表示・表示順（試合順／コート順） */
var cdPS={fin:1,ord:"m",open:0};try{var cdPSs=JSON.parse(localStorage.getItem("cdPS")||"null");if(cdPSs){cdPS.fin=cdPSs.fin===0?0:1;cdPS.ord=cdPSs.ord=="c"?"c":"m"}}catch(x){}
function cdPSset(k,v){cdPS[k]=v;try{localStorage.setItem("cdPS",JSON.stringify({fin:cdPS.fin,ord:cdPS.ord}))}catch(x){}render()}
function cdPSbar(){var b='<div style="position:relative;display:inline-block;margin-left:8px"><button onclick="cdPS.open=!cdPS.open;render()" style="border-radius:50%;width:40px;height:40px;padding:0" title="表示設定">⚙</button>';
 if(cdPS.open)b+='<div style="position:absolute;right:0;top:46px;z-index:30;width:260px;background:var(--card,#fff);border:1px solid var(--bd,#ddd);border-radius:14px;padding:14px;box-shadow:0 6px 24px rgba(0,0,0,.25)"><b>表示設定</b><div style="display:flex;justify-content:space-between;align-items:center;margin:12px 0"><span>終了済みを表示</span><button class="'+(cdPS.fin?"on":"")+'" onclick="cdPSset(\'fin\','+(cdPS.fin?0:1)+')" style="min-width:64px">'+(cdPS.fin?"ON":"OFF")+'</button></div><div style="display:flex;justify-content:space-between;align-items:center"><span>表示順</span><div class="ch" style="margin:0"><button class="'+(cdPS.ord=="m"?"on":"")+'" onclick="cdPSset(\'ord\',\'m\')">試合順</button><button class="'+(cdPS.ord=="c"?"on":"")+'" onclick="cdPSset(\'ord\',\'c\')">コート順</button></div></div><div class="small" style="margin-top:8px">コート順：各コートの試合を詰めて上から順に並べます。</div></div>';
 return b+"</div>"}
var cdPC0=cdPgCards;
cdPgCards=function(e,g){var fin=cdPS.fin,ord=cdPS.ord;if(fin&&ord=="m")return cdPC0(e,g);
 var gs=cdGrids(e),ncol=g.cols.length,plain=g.rows.every(function(r){return r.c.length==ncol}),ties=cdTies(e),done=function(c){var p=c.p||{};if(!c.cd)return p.s==2;var tm=pgTeams(c.t),tie=tm.length>1?ties.filter(function(t){return(trSame(t.x,tm[0])&&trSame(t.y,tm[1]))||(trSame(t.x,tm[1])&&trSame(t.y,tm[0]))})[0]:null,sub=tie&&tie.subs?tie.subs[c.sb]:null;return c.by?true:!!(sub&&sub.s==2)};
 var rows=[],i,j;
 if(ord=="c"&&plain){var cols=[],mx=0;for(j=0;j<ncol;j++){var a=[];g.rows.forEach(function(r,ri){var c=r.c[j];if(c&&String(c.t||"").trim()&&!(c.p&&c.p.x)&&(fin||!done(c)))a.push({c:c,ri:ri,ci:j})});cols.push(a);mx=Math.max(mx,a.length)}
  for(i=0;i<mx;i++){var rr={l:String(i+1),c:[],o:[]};for(j=0;j<ncol;j++){var z=cols[j][i];rr.c.push(z?Object.assign({},z.c,{_o:[z.ri,z.ci]}):{t:""})}rows.push(rr)}}
 else g.rows.forEach(function(r,ri){var any=false;var cc=r.c.map(function(c,ci){if(c&&String(c.t||"").trim()&&!(c.p&&c.p.x)&&(fin||!done(c))){any=true;return Object.assign({},c,{_o:[ri,ci]})}return{t:"",s:c.s}});if(any)rows.push({l:r.l,c:cc})});
 var g2=Object.assign({},g,{rows:rows,_src:g});var h=cdPC0(e,g2);
 return h};

var cdDS0=cdDaySw;cdDaySw=function(i){cdDS0.apply(this,arguments);var e=EVC();if(!e||e.pg)return;var vs=cdVns(e),pi=e.pdi|0;for(var k=0;k<vs.length;k++){var g=e.vx&&e.vx[vs[k]]&&e.vx[vs[k]][pi];if(g&&g.rows&&g.rows.length){cdVenSw(vs[k]);return}}};

/* シードごとの「1回戦で戦う2ペア」を細かく指定 */
function cdSpDef(R,sh,seed){try{var S=cdSlots(R,sh),p=S.sl.indexOf(seed-1);if(p<0)return[0,0];var b=(p>>2)<<2,o=(p&2)?0:2,a=S.sl[b+o],c=S.sl[b+o+1];return[a>=0?a+1:0,c>=0?c+1:0]}catch(x){return[0,0]}}
function cdSpUI(L){return cdSpUI0(L)+cdPrUI(L)}
function cdSdSet(n,v){var L=trL();if(!L||!L._sh)return;var sh=L._sh;sh.sd=sh.sd||{};if(v)sh.sd[n]=v;else delete sh.sd[n];if(!Object.keys(sh.sd).length)delete sh.sd;sh.res={};if(L._r)L._r.ures={};trS=null;sv();render()}
function cdSpUI0(L){var sh=L._sh,R=L._r;if(!sh||!sh.sn||!sh.sn.length)return"";var S=cdSlots(R,sh);
 return'<details style="margin-top:6px" open><summary class="small">シードの細かい設定（相手の2ペアが、シードの下の番号か上の番号か）</summary><div class="small" style="margin:4px 0">エントリー番号の順番は変えません。シードが1回戦の2ペアの「前（番号が小さい側）」か「後ろ（番号が大きい側）」かを選べます。</div>'+sh.sn.map(function(n){var p=S.sl.indexOf(n-1),cur=sh.sd&&sh.sd[n]||"",b=p>=0?((p>>2)<<2):-1,pr=[],i;if(b>=0)for(i=0;i<4;i++){var v=S.sl[b+i];if(v>=0&&v!=n-1)pr.push(v+1)}
  var st=p<0?"（ドローに入っていません）":(pr.length==2?"今: "+pr[0]+"番と"+pr[1]+"番が1回戦":"今: 2回戦から（相手は不戦勝のため）");
  return'<div class="row" style="align-items:center;margin-top:4px;flex-wrap:wrap"><span style="min-width:5em">'+n+'番シード</span><select onchange="cdSdSet('+n+',this.value)" style="margin:0"><option value=""'+(cur?"":" selected")+'>自動</option><option value="d"'+(cur=="d"?" selected":"")+'>相手の2ペアが後ろ（'+(n+1)+'・'+(n+2)+'番）</option><option value="u"'+(cur=="u"?" selected":"")+'>相手の2ペアが前（'+(n-2)+'・'+(n-1)+'番）</option></select><span class="small">'+st+'</span></div>'}).join("")+"</details>"}
function cdSpUI00(L){return"";var sh=L._sh,R=L._r;if(!sh||!sh.sn||!sh.sn.length)return"";var I='type="number" inputmode="numeric" style="width:4.2em;text-align:center;margin:0;padding:6px"';
 return'<details style="margin-top:6px"><summary class="small">シードと戦う1回戦の2ペアを細かく指定（空欄＝自動）</summary>'+sh.sn.map(function(n){var d=cdSpDef(R,sh,n),q=(sh.sp&&sh.sp[n])||[];
  return'<div class="row" style="align-items:center;margin-top:4px"><span style="min-width:5em">'+n+'番シード</span><span class="small">1回戦</span><input '+I+' value="'+(q[0]||"")+'" placeholder="'+(d[0]||"")+'" onchange="cdSpSet('+n+',0,this.value)"><span>と</span><input '+I+' value="'+(q[1]||"")+'" placeholder="'+(d[1]||"")+'" onchange="cdSpSet('+n+',1,this.value)"><span class="small">の勝者と対戦</span></div>'}).join("")+"</details>"}
function cdSpSet(seed,i,v){var L=trL();if(!L||!L._sh)return;var sh=L._sh;sh.sp=sh.sp||{};var d=cdSpDef(L._r,sh,seed),q=sh.sp[seed]||[0,0];q=[q[0]||0,q[1]||0];q[i]=Math.round(+v)||0;
 if(!q[0]&&!q[1])delete sh.sp[seed];else{if(!q[0])q[0]=d[0];if(!q[1])q[1]=d[1];sh.sp[seed]=q}sh.res={};L._r.ures={};trS=null;sv();render()}

/* ===== 進行表カード：点数入力・スタッツが入っている試合は、タップで詳細（スコア履歴・アナリティクス）を表示 ===== */
var cdDet=null;
function cdNmSet(x){return String(x||"").split(/[\/／・]/).map(function(s){return s.replace(/\s/g,"")}).filter(Boolean).sort().join("|")}
function cdMatchFor(e,c){if(!c||c.cd||c.by||!c.t)return null;var tm=pgTeams(c.t);if(tm.length<2||cdPh(tm[0])||cdPh(tm[1]))return null;var s0=cdNmSet(tm[0]),s1=cdNmSet(tm[1]),best=null;
 db.ms.forEach(function(m){if(m.ro||!m.log||!m.log.length||!evIn(m,e.id))return;var a=cdNmSet(m.a.join("/")),b=cdNmSet(m.b.join("/")),sw=a==s1&&b==s0;
  if((a==s0&&b==s1)||sw){if(!best||(m.d||0)>(best.m.d||0))best={m:m,sw:sw}}});return best}
/* 点数入力中の試合は、枠も「進行中」にしてスコアを反映（終了したら終了に） */
function cdLiveP(e){var ch=false;cdGr1(e).forEach(function(g){g.rows.forEach(function(r){r.c.forEach(function(c){var L=cdMatchFor(e,c);if(!L)return;var C=calc(L.m),p=c.p=c.p||{s:0,a:"",b:"",w:"",m:""},ga=L.sw?C.g[1]:C.g[0],gb=L.sw?C.g[0]:C.g[1],s=C.over?2:1;
  if(p.s==2&&!C.over&&p.lk!=L.m.id)return;var w=C.over?((C.over==1)!=L.sw?"a":"b"):"";
  if(p.s!=s||p.a!==ga||p.b!==gb||p.lk!=L.m.id||p.w!==w){p.s=s;p.a=ga;p.b=gb;p.lk=L.m.id;p.w=w;ch=true;g.u=Date.now()}})})});
 return ch}
var cdLP9=cdLive;cdLive=function(e){cdLP9(e);if(cdLiveP(e)){var f=cdLvD;sv();cdLvD=f}};
var cdPk0=pgPick;pgPick=function(ri,ci){var e=EVC(),g=e&&pgG(e),c=g&&g.rows[ri]&&g.rows[ri].c[ci],L=c&&cdMatchFor(e,c);if(L){cdDet={ri:ri,ci:ci,an:false};render();return}return cdPk0.apply(this,arguments)};
function cdDetClose(){cdDet=null;render()}
function cdDetInput(){var d=cdDet;cdDet=null;if(d)pgSel=d.ri+","+d.ci;render()}
function cdDetAn(){if(cdDet){cdDet.an=!cdDet.an;render()}}
function cdPct(a,b){return b?a+"/"+b+" ("+Math.round(a*100/b)+"%)":"-"}
function cdStat(m,C){var P=C.pts,o=[0,1].map(function(t){var sv=P.filter(function(x){return x.st==t}),rc=P.filter(function(x){return x.st!=t}),
   gm=C.gl.map(function(g){return{f:P[g.a],w:g.w}}),bk=gm.filter(function(x){return x.f.st!=t}),ky=gm.filter(function(x){return x.f.fin||x.f.bg[0]==x.f.bg[1]});
  return{sp:cdPct(sv.filter(function(x){return x.wt==t}).length,sv.length),rp:cdPct(rc.filter(function(x){return x.wt==t}).length,rc.length),
   kg:cdPct(ky.filter(function(x){return x.w==t}).length,ky.length),bg:cdPct(bk.filter(function(x){return x.w==t}).length,bk.length)}});return o}
function cdDetHtml(e){var d=cdDet,g=d&&pgG(e),c=g&&g.rows[d.ri]&&g.rows[d.ri].c[d.ci],L=c&&cdMatchFor(e,c);if(!L){cdDet=null;return""}
 var m=L.m,C=calc(m),nm=m.a.concat(m.b),over=!!C.over,A=m.a.join("\n"),B=m.b.join("\n"),dt=m.d?new Date(m.d):null,
  tbl=function(rows){return'<table style="width:100%;border-collapse:collapse;font-size:14px">'+rows+"</table>"},
  th='style="padding:6px;font-size:11px;color:#777;font-weight:600;text-align:center;border-bottom:1px solid #e3e3e3"',
  html='<div onclick="if(event.target==this)cdDetClose()" style="position:fixed;inset:0;z-index:60;background:rgba(0,0,0,.45);display:flex;align-items:flex-start;justify-content:center;padding:14px 10px;overflow:auto"><div style="background:#f6f6f6;color:#222;border-radius:18px;width:100%;max-width:560px;padding:14px;box-shadow:0 10px 40px rgba(0,0,0,.4)">';
 html+='<div style="display:flex;justify-content:space-between;align-items:center"><b style="border-left:4px solid #222;padding-left:8px">試合結果</b><button onclick="cdDetClose()" style="border-radius:50%;width:34px;height:34px;padding:0">✕</button></div>';
 html+='<div style="background:#3a3a44;color:#fff;border-radius:14px 14px 0 0;margin-top:10px;padding:12px 14px;display:flex;justify-content:space-between;align-items:center"><div><b style="font-size:16px">'+esc(c.cat||"")+'</b><br><span style="font-size:13px">'+esc(c.rdn||"")+'</span></div><span style="background:'+(over?"#888":"#e0a020")+';border-radius:8px;padding:3px 10px;font-size:12px;font-weight:700">'+(over?"終了":"進行中")+"</span></div>";
 html+='<div style="background:#fff;border-radius:0 0 14px 14px;padding:6px 10px 10px"><div style="display:flex;font-size:11px;color:#777;padding:4px 6px"><span style="flex:1">名前</span><span>ゲーム</span></div>';
 [[m.a,C.g[0],m.sb?"":""],[m.b,C.g[1],m.sb||""]].forEach(function(r,i){html+='<div style="display:flex;align-items:center;padding:8px 6px;border-top:1px solid #eee"><div style="flex:1;line-height:1.5"><b>'+esc(r[0].join("／"))+"</b>"+(r[2]?'<br><span style="font-size:11px;color:#777">'+esc(r[2])+"</span>":"")+'</div><b style="font-size:24px;'+(over&&C.over==i+1?"color:#c33":"")+'">'+r[1]+"</b></div>"});
 html+='<div style="text-align:right;font-size:11px;color:#777;margin-top:4px">'+(dt?(dt.getMonth()+1)+"/"+dt.getDate()+" ":"")+(m.c?"コート"+m.c:"")+(!over?" ／ 現在 "+ptx(C,0)+"-"+ptx(C,1)+"（リアルタイム更新）":"")+"</div></div>";
 html+='<div style="margin:14px 0 6px"><b style="border-left:4px solid #222;padding-left:8px">スコア履歴</b></div>';
 var gl=C.gl.slice(),cur=C.pts.filter(function(x){return x.gi==C.gi}).length;if(cur&&!over)gl.push({a:C.pts.length-cur,b:C.pts.length-1,cur:1});
 gl.forEach(function(G,gi){var rows="",ps=C.pts.slice(G.a,G.b+1),endA=G.cur?null:G.w,gA=ps.length?ps[0].bg[0]:0,gB=ps.length?ps[0].bg[1]:0,last=ps[ps.length-1],fa=gA+(!G.cur&&G.w==0?1:0),fb=gB+(!G.cur&&G.w==1?1:0);
  ps.forEach(function(x,i){var aw=x.wt==0,sa=x.bp[0]+(aw?1:0),sb_=x.bp[1]+(aw?0:1),end=!G.cur&&i==ps.length-1;
   rows+='<tr><td style="padding:8px;text-align:center;color:#777;width:8%">'+(i+1)+'</td><td style="padding:8px;text-align:center;font-weight:700;background:'+(aw?"#dde8ec":"transparent")+';color:'+(aw?"#2a7a8a":"#333")+'">'+(end&&aw?"G":sa)+'</td><td style="padding:8px;text-align:center;font-weight:700;background:'+(!aw?"#fbe3e6":"transparent")+';color:'+(!aw?"#d04a58":"#333")+'">'+(end&&!aw?"G":sb_)+'</td><td style="padding:6px 8px;font-size:12px;line-height:1.35">'+esc(nm[x.sp]||"")+"</td></tr>"});
  html+='<div style="background:#3a3a44;color:#fff;border-radius:12px 12px 0 0;padding:8px 14px;display:flex;justify-content:space-between;margin-top:10px"><b>第'+(gi+1)+'ゲーム'+(G.cur?"（進行中）":"")+"</b><b>"+fa+"-"+fb+"</b></div>"+'<div style="background:#fff;border-radius:0 0 12px 12px;overflow:hidden">'+tbl('<tr><th '+th+'>#</th><th '+th+">"+esc(m.a.join("/"))+"</th><th "+th+">"+esc(m.b.join("/"))+"</th><th "+th+">サーバー</th></tr>"+rows)+"</div>"});
 if(!gl.length)html+='<div class="small" style="padding:10px">まだポイントが入っていません。</div>';
 html+='<div style="text-align:center;margin:14px 0 4px"><button class="on" onclick="cdDetAn()" style="border-radius:20px;padding:10px 20px">'+(d.an?"アナリティクスを閉じる":"アナリティクスはこちら →")+'</button> <button onclick="cdDetInput()" style="border-radius:20px;padding:10px 16px">この枠を直接入力</button></div>';
 if(d.an)html+=cdAnHtml(m,C);
 return html+"</div></div>"}
function cdAnHtml(m,C){var S=cdStat(m,C),P=C.pts,nm=m.a.concat(m.b),h='<div style="margin-top:10px"><b style="border-left:4px solid #222;padding-left:8px">統計データ</b></div><div style="background:#fff;border-radius:12px;padding:10px;margin-top:8px"><div style="display:flex;justify-content:space-between;font-weight:700;font-size:13px"><span>'+esc(m.a.join("／"))+"</span><span>"+esc(m.b.join("／"))+"</span></div>";
 [["サーブポイント獲得率","sp"],["レシーブポイント獲得率","rp"],["キーゲーム獲得率","kg"],["ブレークゲーム獲得率","bg"]].forEach(function(r){h+='<div style="display:flex;justify-content:space-between;align-items:center;border-top:1px solid #eee;padding:8px 0;font-size:14px"><span>'+S[0][r[1]]+'</span><span style="font-size:11px;color:#666;text-align:center;line-height:1.3">'+r[0]+"</span><span>"+S[1][r[1]]+"</span></div>"});
 h+='<div class="small" style="margin-top:4px">キーゲーム＝ゲームカウントが同点（またはファイナル）で始まったゲーム／ブレークゲーム＝相手サーバーのゲーム</div></div>';
 h+='<div style="margin-top:12px"><b style="border-left:4px solid #222;padding-left:8px">選手別スタッツ</b></div><div style="background:#fff;border-radius:12px;padding:6px 10px;margin-top:8px;overflow:auto"><table style="width:100%;border-collapse:collapse;font-size:13px"><tr><th style="text-align:left;padding:6px;color:#777;font-size:11px">選手</th><th style="padding:6px;color:#777;font-size:11px">決定</th><th style="padding:6px;color:#777;font-size:11px">ミス</th><th style="padding:6px;color:#777;font-size:11px">ダブルフォールト</th><th style="padding:6px;color:#777;font-size:11px">サーブ</th></tr>';
 [0,1,2,3].forEach(function(i){var mine=P.filter(function(x){return x.pl==i}),w=mine.filter(function(x){return x.k=="w"}).length,er=mine.filter(function(x){return x.k=="e"}).length,df=mine.filter(function(x){return x.m=="ダブルフォールト"}).length,sv=P.filter(function(x){return x.sp==i}).length;
  h+='<tr style="border-top:1px solid #eee"><td style="padding:7px 6px">'+esc(nm[i]||"")+'</td><td style="text-align:center">'+w+'</td><td style="text-align:center">'+er+'</td><td style="text-align:center">'+df+'</td><td style="text-align:center">'+sv+"</td></tr>"});
 h+="</table></div>";
 /* 合計ポイント推移 */
 var W=520,H=170,n=P.length,df=[0],i,mx=1;for(i=0;i<n;i++){df.push(df[i]+(P[i].wt==0?1:-1));mx=Math.max(mx,Math.abs(df[i+1]))}
 var X=function(k){return 30+(W-40)*k/Math.max(1,n)},Y=function(v){return H/2-(H/2-14)*v/mx},pts="",dots="";
 for(i=0;i<=n;i++){pts+=(i?" ":"")+X(i)+","+Y(df[i]);if(i)dots+='<circle cx="'+X(i)+'" cy="'+Y(df[i])+'" r="3" fill="'+(P[i-1].wt==0?"#2a7a8a":"#d04a58")+'"/>'}
 var gb="";C.gl.forEach(function(g){gb+='<line x1="'+X(g.b+1)+'" x2="'+X(g.b+1)+'" y1="6" y2="'+(H-6)+'" stroke="#ccc" stroke-dasharray="3 3"/>'});
 h+='<div style="margin-top:12px"><b style="border-left:4px solid #222;padding-left:8px">合計ポイント推移</b></div><div style="background:#fff;border-radius:12px;padding:8px;margin-top:8px"><svg viewBox="0 0 '+W+" "+H+'" style="width:100%;height:auto"><line x1="30" x2="'+(W-10)+'" y1="'+H/2+'" y2="'+H/2+'" stroke="#999"/>'+gb+'<polyline points="'+pts+'" fill="none" stroke="#bbb" stroke-width="1.5"/>'+dots+'<text x="4" y="14" font-size="10" fill="#2a7a8a">上＝'+esc(m.a.join("/"))+'が優勢</text><text x="4" y="'+(H-4)+'" font-size="10" fill="#d04a58">下＝'+esc(m.b.join("/"))+'が優勢</text></svg><div class="small">全'+n+'ポイント（点線はゲームの区切り）</div></div>';
 return h}
var cdVP7=vPg;vPg=function(){var h=cdVP7.apply(this,arguments),e=EVC();if(!e||!cdDet)return h;return h+cdDetHtml(e)};

/* ===== 他チームとのイベント共有（ドロー・リーグ・進行表を共同で使う。スタッツは共有しない） ===== */
var cdCo={open:false,data:null,msg:"",busy:false,sel:{}},cdCoBz={},cdCoPend=false;
function cdClone(x){return JSON.parse(JSON.stringify(x==null?null:x))}
function cdCoGet(e){var nd=e.pds&&e.pds.length?e.pds.length:1,pi=e.pdi|0,cur=e.vn||"",vg={},d,act=[];
 for(d=0;d<nd;d++)act.push(e.pds&&e.pds.length?((d==pi?e.pg:e.pds[d].g)||null):(e.pg||null));
 vg[cur]=act;if(e.vx)Object.keys(e.vx).forEach(function(v){if(v!==cur&&(e.vx[v]||[]).some(Boolean))vg[v]=e.vx[v]});
 return cdClone({nm:e.name,date:e.date,place:e.place,dn:e.pds&&e.pds.length?e.pds.map(function(x){return x.n}):null,tn:e.tn||null,lg:e.lg||null,vg:vg})}
function cdCoSet(e,doc){e.tm=true;if(doc.tn)e.tn=cdClone(doc.tn);else delete e.tn;if(doc.lg)e.lg=cdClone(doc.lg);else delete e.lg;
 var vg=cdClone(doc.vg)||{},ks=Object.keys(vg),cur=e.vn||"";if(!(cur in vg))cur=ks.length?ks[0]:"";e.vn=cur;var act=vg[cur]||[];delete vg[cur];e.vx=ks.length>1?vg:undefined;if(!e.vx)delete e.vx;
 if(doc.dn&&doc.dn.length){var pi=Math.min(e.pdi|0,doc.dn.length-1);e.pds=doc.dn.map(function(n,i){return{n:n,g:act[i]||null}});e.pdi=pi;e.pg=act[pi]||undefined}
 else{delete e.pds;delete e.pdi;e.pg=act[0]||undefined}
 if(!e.pg)delete e.pg}
function cdDf(a,b,p,o){if(a===b)return;var ta=typeof a,tb=typeof b,k,i;
 if(a&&b&&ta=="object"&&tb=="object"&&Array.isArray(a)==Array.isArray(b)){
  if(Array.isArray(a)){if(a.length==b.length){for(i=0;i<a.length;i++)cdDf(a[i],b[i],p.concat(i),o);return}o.push({p:p,v:b});return}
  for(k in b){if(!(k in a))o.push({p:p.concat(k),v:b[k]});else cdDf(a[k],b[k],p.concat(k),o)}for(k in a)if(!(k in b))o.push({p:p.concat(k),d:1});return}
 o.push({p:p,v:b})}
function cdCoAp(doc,ops){ops.forEach(function(op){if(!op.p.length){doc=op.v;return}var cur=doc,i;for(i=0;i<op.p.length-1;i++){var s=op.p[i];if(cur[s]===null||typeof cur[s]!=="object")cur[s]=typeof op.p[i+1]=="number"?[]:{};cur=cur[s]}var l=op.p[op.p.length-1];if(op.d){if(Array.isArray(cur))cur[l]=null;else delete cur[l]}else cur[l]=op.v});return doc}
function cdCoBaseGet(sid){try{return JSON.parse(localStorage.getItem(KP+"coB:"+sid)||"null")}catch(x){return null}}
function cdCoBaseSet(sid,d){try{localStorage.setItem(KP+"coB:"+sid,JSON.stringify(d))}catch(x){}}
function cdCoRender(){var a=document.activeElement;if(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)){cdCoPend=true;return}cdCoPend=false;render()}
document.addEventListener("focusout",function(){if(cdCoPend)setTimeout(function(){var a=document.activeElement;if(cdCoPend&&!(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)))cdCoRender()},200)});
function cdCoSync(e){var c=e.co;if(!c||cdCoBz[c.sid]||(window.CTX&&CTX.ro))return;cdCoBz[c.sid]=1;
 var loc=cdCoGet(e),base=cdCoBaseGet(c.sid),ops=[],req;
 if(!base){req=apiJ("/api/coop?a=get&sid="+c.sid+"&since=0","GET").then(function(r){return{rev:r.rev,doc:r.doc,adopt:1}})}
 else{cdDf(base,loc,[],ops);if(ops.length>3000)ops=[{p:[],v:loc}];
  req=ops.length?apiJ("/api/coop","POST",{a:"put",sid:c.sid,ops:ops}):apiJ("/api/coop?a=get&sid="+c.sid+"&since="+(c.rev||0),"GET")}
 req.then(function(r){if(!r.doc){return}var now=cdCoGet(e),late=[],D=r.doc,m;
   if(r.adopt)m=D;else{cdDf(loc,now,[],late);m=late.length?cdCoAp(cdClone(D),late):D}
   var ch=JSON.stringify(m)!=JSON.stringify(now);if(ch)cdCoSet(e,m);
   cdCoBaseSet(c.sid,D);c.rev=r.rev;c.err=0;if(ch||r.adopt){var f=cdLvD;sv();cdLvD=f}if(ch)cdCoRender()})
  .catch(function(x){if(x&&(x.status==404)){delete e.co;cdCo.msg="共有が終了しました："+e.name;sv();render()}else c.err=1})
  .then(function(){delete cdCoBz[c.sid]})}
function cdCoTick(){if(document.visibilityState==="hidden")return;db.ev.forEach(function(e){if(e.co)cdCoSync(e)})}
var cdCoT=null,cdSv8=sv;sv=function(){var r=cdSv8.apply(this,arguments);if(db&&db.ev&&db.ev.some(function(e){return e.co})){clearTimeout(cdCoT);cdCoT=setTimeout(cdCoTick,700)}return r};
setInterval(cdCoTick,3000);
/* 自分に割り当てられた共有イベントを自動で追加 */
var cdCoAd={};
function cdCoImport(r,name){var e={id:"e"+Date.now()+Math.floor(Math.random()*1000),name:name||r.name,date:(r.doc&&r.doc.date)||"",place:(r.doc&&r.doc.place)||"",tm:true,co:{sid:r.sid,role:r.role||"member",rev:r.rev}};cdCoSet(e,r.doc);cdCoBaseSet(r.sid,r.doc);db.ev.unshift(e);return e}
function cdCoAuto(){if(window.CTX&&CTX.ro)return;apiJ("/api/coop?a=list","GET").then(function(d){cdCo.data=d;var have={};db.ev.forEach(function(e){if(e.co)have[e.co.sid]=1});
  (d.mine||[]).forEach(function(c){if(have[c.sid]||cdCoAd[c.sid])return;cdCoAd[c.sid]=1;apiJ("/api/coop?a=get&sid="+c.sid+"&since=0","GET").then(function(r){var e=cdCoImport({sid:c.sid,name:c.name,rev:r.rev,doc:r.doc,role:c.role});cdCo.msg=c.owner+"から「"+c.name+"」が共有されました";sv();render()}).catch(function(){delete cdCoAd[c.sid]})});
  var live={};(d.mine||[]).forEach(function(c){live[c.sid]=1});var gone=false;db.ev.forEach(function(e){if(e.co&&!live[e.co.sid]){delete e.co;gone=true}});if(gone){sv();render()}}).catch(function(){})}
setTimeout(cdCoAuto,2500);setInterval(function(){if(document.visibilityState!=="hidden")cdCoAuto()},20000);
/* 画面 */
function cdCoBtn(){var e=EVC();return'<button onclick="cdCoOpen()" style="margin:6px 0">🤝 '+(e&&e.co?"共有中（他チームと共同編集）":"他チームと共有")+"</button>"}
function cdCoOpen(){cdCo.open=true;cdCo.msg="";render();cdCoLoad()}
function cdCoClose(){cdCo.open=false;render()}
function cdCoLoad(){apiJ("/api/coop?a=list","GET").then(function(d){cdCo.data=d;render()}).catch(function(x){cdCo.msg=x.message;render()})}
function cdCoCreate(){var e=EVC(),code=(document.getElementById("coCode")||{}).value||"";if(!e||cdCo.busy)return;cdCo.busy=true;
 apiJ("/api/coop","POST",{a:"create",name:e.name,doc:JSON.stringify(cdCoGet(e)),code:code}).then(function(r){e.co={sid:r.sid,role:"owner",rev:r.rev};cdCoBaseSet(r.sid,cdCoGet(e));cdCo.msg="共有を始めました。招待コード："+r.code;cdCo.busy=false;sv();cdCoLoad()}).catch(function(x){cdCo.busy=false;cdCo.msg=x.message;render()})}
function cdCoJoin(code){code=String(code||(document.getElementById("coJoin")||{}).value||"").trim();if(!code||cdCo.busy)return;cdCo.busy=true;
 apiJ("/api/coop","POST",{a:"join",code:code}).then(function(r){var ex=db.ev.filter(function(e){return e.co&&e.co.sid==r.sid})[0];if(!ex)ex=cdCoImport({sid:r.sid,name:r.name,rev:r.rev,doc:r.doc,role:"member"});cdCoAd[r.sid]=1;cdCo.busy=false;cdCo.open=false;cdCo.msg="「"+r.name+"」に参加しました";eid=ex.id;tb=0;sv();render()}).catch(function(x){cdCo.busy=false;cdCo.msg=x.message;render()})}
function cdCoSel(id){cdCo.sel[id]=!cdCo.sel[id];render()}
function cdCoAssign(){var e=EVC(),ids=Object.keys(cdCo.sel).filter(function(k){return cdCo.sel[k]});if(!e||!e.co||!ids.length)return;
 apiJ("/api/coop","POST",{a:"assign",sid:e.co.sid,tids:ids}).then(function(){cdCo.sel={};cdCo.msg="選んだチームに追加しました（相手のイベント一覧に自動で出ます）";cdCoLoad()}).catch(function(x){cdCo.msg=x.message;render()})}
function cdCoLeave(){var e=EVC();if(!e||!e.co)return;var own=e.co.role=="owner";if(!confirm(own?"共有を終了します（他チームの共有も終わります。各チームの手元のコピーは残ります）。よろしいですか？":"このイベントの共有から抜けます（手元のイベントは残ります）。よろしいですか？"))return;
 apiJ("/api/coop","POST",{a:"leave",sid:e.co.sid}).then(function(){delete e.co;cdCo.msg="共有をやめました";sv();cdCoLoad()}).catch(function(x){cdCo.msg=x.message;render()})}
function cdCoModal(){if(!cdCo.open)return"";var e=EVC(),d=cdCo.data,h='<div onclick="if(event.target==this)cdCoClose()" style="position:fixed;inset:0;z-index:70;background:rgba(0,0,0,.45);display:flex;align-items:flex-start;justify-content:center;padding:14px 10px;overflow:auto"><div style="background:var(--card,#fff);color:inherit;border-radius:16px;width:100%;max-width:520px;padding:14px"><div style="display:flex;justify-content:space-between;align-items:center"><b>🤝 他チームとの共有</b><button onclick="cdCoClose()" style="border-radius:50%;width:34px;height:34px;padding:0">✕</button></div>';
 if(cdCo.msg)h+='<div class="card" style="margin:8px 0;background:#eef7ee">'+esc(cdCo.msg)+"</div>";
 var mine=d&&e&&e.co?(d.mine||[]).filter(function(c){return c.sid==e.co.sid})[0]:null;
 if(e&&!e.co){h+='<div class="small" style="margin:8px 0">このイベントのドロー・リーグ・進行表を、他のチームと一緒に使います。スタッツ（詳細な記録）は共有されません。ポイントだけの入力と進行状況は、リアルタイムで共有されます。</div><input id="coCode" placeholder="招待コード（空欄なら自動で作ります）" maxlength="32"><button class="blk" onclick="cdCoCreate()">共有を始める</button>'}
 else if(e&&e.co){h+='<div class="small" style="margin:8px 0">共有中です。変更はお互いに数秒で反映されます。'+(e.co.err?" <b>（通信エラー：再試行中）</b>":"")+"</div>";
  if(mine){if(mine.code)h+='<div class="card" style="margin:6px 0">招待コード：<b style="font-size:20px;letter-spacing:2px">'+esc(mine.code)+'</b><div class="small">初めて共有するチームには、このコードを入力してもらいます。</div></div>';
   h+='<div class="small">参加チーム</div><div style="margin:4px 0">'+mine.members.map(function(m){return'<span class="tag" style="display:inline-block;background:#eee;border-radius:12px;padding:3px 10px;margin:2px">'+esc(m.name)+(m.id==(d.me&&d.me.id)?"（自チーム）":"")+"</span>"}).join("")+"</div>";
   var ids={};mine.members.forEach(function(m){ids[m.id]=1});var pr=(d.partners||[]).filter(function(p){return!ids[p.id]});
   if(mine.role=="owner"){h+='<div class="small" style="margin-top:10px">過去に共有したチームに追加（コードは不要）</div>';
    h+=pr.length?pr.map(function(p){return'<label style="display:flex;align-items:center;gap:8px;padding:6px 0"><input type="checkbox" '+(cdCo.sel[p.id]?"checked":"")+' onchange="cdCoSel(\''+p.id+'\')" style="width:auto;margin:0">'+esc(p.name)+"</label>"}).join("")+'<button class="on" onclick="cdCoAssign()">選んだチームに追加</button>':'<div class="small">追加できるチームはまだありません。</div>'}}
  else h+='<div class="small">読み込み中…</div>';
  h+='<div style="margin-top:12px"><button onclick="cdCoLeave()">'+(e.co.role=="owner"?"共有を終了する":"共有から抜ける")+"</button></div>"}
 h+='<hr style="margin:14px 0"><div class="small">他チームの招待コードで参加する</div><div class="row"><input id="coJoin" placeholder="招待コード" maxlength="32"><button class="on" onclick="cdCoJoin()">参加</button></div>';
 return h+"</div></div>"}
var cdVP6=vPg;vPg=function(){var h=cdVP6.apply(this,arguments),e=EVC();if(!e||!e.tm)return h;return cdCoBtn()+h+cdCoModal()};
var cdVEv9=vEv;vEv=function(){var h=cdVEv9.apply(this,arguments);return'<div class="card" style="margin-bottom:8px"><b>🤝 共有イベントに参加</b>'+(cdCo.msg?'<div class="small" style="color:#2a7a2a">'+esc(cdCo.msg)+"</div>":"")+'<div class="small">他チームから教えてもらった招待コードを入れると、そのイベントのドロー・リーグ・進行表を一緒に使えます。2回目以降は、相手が履歴から追加してくれると自動でここに出ます。</div><div class="row"><input id="coJoin" placeholder="招待コード" maxlength="32"><button class="on" onclick="cdCoJoin()">参加</button></div></div>'+h};
var cdUI8=trUI;trUI=function(){var h=cdUI8.apply(this,arguments),e=EVC();return(e&&e.tm?cdCoBtn()+cdCoModal():"")+h};

/* ---- 設定を変えるたびに先頭へ戻らない（同じ画面の再描画では、スクロール位置を保つ） ---- */
var cdScK=null,cdScY=0,cdRn0=render;render=function(){var k=String(eid)+"|"+(typeof tb!="undefined"?tb:"")+"|"+(typeof mid!="undefined"?mid:""),y=window.pageYOffset||document.documentElement.scrollTop||0,keep=(k==cdScK&&y>0);cdRn0.apply(this,arguments);cdScK=k;if(keep){window.scrollTo(0,y);if(Math.abs((window.pageYOffset||0)-y)>2)setTimeout(function(){window.scrollTo(0,y)},0)}};

/* ===== 標準の番号配置（1,64,33,32… の実際の大会表）／成績の引き継ぎ／同じ大会のイベント合体 ===== */
function cdBr(k,b){var r=0,i;for(i=0;i<b;i++){r=r*2+(k&1);k>>=1}return r}
function cdStdNo(P,g){var b=Math.round(Math.log(P/2)/Math.LN2),k=g>>1,v=1+2*cdBr(k,b);return(g&1)?P+1-v:v}
function cdPw2(n){return n>=1&&(n&(n-1))===0}
var cdSc1=cdSlotsC;cdSlotsC=function(R,sh){
 if(R&&R.std&&R.sheets&&cdPw2(R.sheets.length)){var N=R.sheets.length,ix=R.sheets.indexOf(sh);
  if(ix>=0){var n=Math.max(2,R.n|0),P=Math.max(trP2(n),4*N),T=P/N,sl=[],seed={},pos=[],j;
   for(j=0;j<T;j++){var no=cdStdNo(P,ix*T+j);sl.push(no<=n?no-1:-1)}
   sl.forEach(function(v,i){if(v>=0&&sl[i^1]===-1){seed[v]="シード";pos.push(i)}});
   return{sl:sl,seed:seed,P:T,pos:pos}}}
 return cdSc1(R,sh)};
function cdStd(v){var R=trR();if(!R)return;if(v){if(!R.sheets){R.sheets=cdMk(R,1)}R.std=1;if(!cdPw2(R.sheets.length))R.sheets=cdMk(R,1)}else delete R.std;
 R.ures={};(R.sheets||[]).forEach(function(z){z.res={}});trS=null;sv();render()}
var cdShU1=trShUI;trShUI=function(L){var R=trR();
 if(R&&R.std&&R.sheets)return'<h3>ページ数（1・2・4・8）</h3>'+trNum("trShN",R.sheets.length,1,8)+(cdPw2(R.sheets.length)?"":'<div class="small" style="color:#c0392b">標準の配置は、ページ数が1・2・4・8のときに使えます。</div>')+'<div class="small">各ページは左右に分かれ、ページの勝者が「上位ブロック」に進みます。</div>';
 return cdShU1.apply(this,arguments)};
/* 成績の引き継ぎ: 選んだ大会の順位（負けた相手の順位順）でエントリー番号を並べ替える */
var cdSrcE="",cdSrcL=0,cdCarMsg="";
function cdKey(s){return String(s||"").trim().split(/[\s　]+/)[0].replace(/[\s　]/g,"")}
function cdRankOf(se,R){var N=R.sheets?R.sheets.length:0,ms=[],champ=null,eid0=eid;
 try{eid=se.id;var list=[];if(!N)list.push([R,0]);else{var i;for(i=0;i<N;i++)list.push([cdVirt(R,i),0]);if(N>1)list.push([cdVirt(R,N),1000])}
  list.forEach(function(z,ix){var V=z[0],C=trCalc(se,V);if(ix==list.length-1)champ=C.champ!=null?C.nm(C.champ):null;
   C.lv.forEach(function(row,r){row.forEach(function(o){if(o.auto||o.w==null||!(o.a>=0)||!(o.b>=0))return;var w=o.w==0?o.a:o.b,l=o.w==0?o.b:o.a;ms.push({k:z[1]+r,w:C.nm(w),l:C.nm(l)})})})})}
 finally{eid=eid0}
 var order=champ!=null?[champ]:[],keys=[];ms.forEach(function(m){if(keys.indexOf(m.k)<0)keys.push(m.k)});keys.sort(function(a,b){return b-a});
 keys.forEach(function(k){var ls=ms.filter(function(m){return m.k==k&&order.indexOf(m.l)<0});
  ls=ls.map(function(m,i){var rk=order.indexOf(m.w);return{m:m,rk:rk<0?1e9:rk,i:i}}).sort(function(a,b){return a.rk-b.rk||a.i-b.i});
  ls.forEach(function(x){if(order.indexOf(x.m.l)<0)order.push(x.m.l)})});
 /* 優勝者が未確定でも、勝ち上がっている名前は先頭に近い方へ */
 return order}
function cdSrcSet(k,v){if(k=="e"){cdSrcE=v;cdSrcL=0}else cdSrcL=+v||0;cdCarMsg="";render()}
function cdCarry(){var e=EVC(),R=trR(),se=db.ev.find(function(x){return x.id==cdSrcE});if(!e||!R||!se||!se.tn||!se.tn.ls[cdSrcL]){cdCarMsg="引き継ぐ大会を選んでください";render();return}
 var sr=se.tn.ls[cdSrcL],rk=cdRankOf(se,sr),ent=(R.ent||[]).slice(),af=(R.af||[]).slice(),used={},no=[],i;
 if(!rk.length){cdCarMsg="選んだ大会には、まだ順位が決まった結果がありません";render();return}
 rk.forEach(function(nm){var k=cdKey(nm);if(!k)return;for(i=0;i<ent.length;i++)if(!used[i]&&cdKey(ent[i])==k){used[i]=1;no.push(i);return}});
 if(!no.length){cdCarMsg="今の出場者と同じ名前が見つかりませんでした";render();return}
 var hasRes=(R.res&&Object.keys(R.res).length)||(R.sheets||[]).some(function(z){return z.res&&Object.keys(z.res).length});
 if(hasRes&&!confirm("エントリー番号を成績順に並べ替えると、今入れている結果が消えます。よろしいですか？"))return;
 var rest=[];for(i=0;i<ent.length;i++)if(!used[i])rest.push(i);var ord=no.concat(rest);
 R.ent=ord.map(function(q){return ent[q]});R.af=ord.map(function(q){return af[q]||""});R.res={};R.ures={};(R.sheets||[]).forEach(function(z){z.res={};delete z.sn;delete z.sp});delete R.lk;trS=null;
 cdCarMsg="成績順に"+no.length+"組を1番から並べました（残り"+rest.length+"組は続きの番号）";sv();render()}
function cdStdUI(L){var R=trR(),std=!!(R&&R.std),h='<h3>ドローの並び方</h3><div class="ch"><button class="'+(std?"":"on")+'" onclick="cdStd(0)">自動（人数に合わせる）</button><button class="'+(std?"on":"")+'" onclick="cdStd(1)">標準の番号配置（1,64,33,32…）</button></div>';
 if(!std)return h+'<div class="small">「標準の番号配置」にすると、エントリー番号がそのまま実際の大会表の場所に入り、順番は勝手に変わりません。人数が足りない番号は不戦勝（BYE）になり、番号の小さい人から不戦勝になります。</div>';
 var evs=db.ev.filter(function(x){return x.id!=eid&&x.tn&&x.tn.ls&&x.tn.ls.length}),se=db.ev.find(function(x){return x.id==cdSrcE});
 h+='<div class="small">エントリー番号＝表の場所です。シードは、番号の小さい順に、各ブロックの端と端から埋まります（ページが複数枚のときも同じ）。</div><h3>これまでの大会の成績を引き継ぐ</h3><div class="small">選んだ大会の成績順（同じ順位は、負けた相手の順位順）に、エントリー番号の1番から並べます。</div>';
 h+='<select style="width:100%" onchange="cdSrcSet(\'e\',this.value)"><option value="">大会を選ぶ</option>'+evs.map(function(x){return'<option value="'+esc(x.id)+'"'+(x.id==cdSrcE?" selected":"")+">"+esc(x.name)+"（"+esc(x.date||"")+"）</option>"}).join("")+"</select>";
 if(se&&se.tn&&se.tn.ls.length)h+='<select style="width:100%;margin-top:4px" onchange="cdSrcSet(\'l\',this.value)">'+se.tn.ls.map(function(l,i){return'<option value="'+i+'"'+(i==cdSrcL?" selected":"")+">"+esc(l.nm)+"</option>"}).join("")+"</select>";
 h+='<div class="row" style="margin-top:6px"><button class="on" onclick="cdCarry()">成績順に並べて引き継ぐ</button></div>'+(cdCarMsg?'<div class="small" style="margin-top:4px">'+esc(cdCarMsg)+"</div>":"");return h}
var cdUIs=trUI;trUI=function(){var h=cdUIs.apply(this,arguments),L=trL();if(!L)return h;var R=trR(),a='<h3>シード（エントリー番号で指定）</h3>',i=h.indexOf(a);if(i<0)return h;
 var m='onchange="cdSn(this.value)">',j=h.indexOf(m,i);
 if(R&&R.std&&j>=0){var end=j+m.length,sp=cdSpUI(L);if(sp&&h.indexOf(sp,end)==end)end+=sp.length;h=h.slice(0,i)+h.slice(end);i=h.indexOf("<h3>出場者（名前と所属は別々に）</h3>");if(i<0)i=h.length}
 return h.slice(0,i)+cdStdUI(L)+h.slice(i)};
/* 同じ大会（同名を含む同じ年度）のイベントを1つに合体 */
function cdMgCand(e){var nm=String(e.name||"").normalize("NFKC").replace(/\s/g,"").toLowerCase(),fy=cdFy(e.date),g=cdGroups()[e.id]||[];if(!nm)return[];
 return db.ev.filter(function(x){if(x.id==e.id||x.sh)return false;if(cdFy(x.date)!==fy)return false;var n=String(x.name||"").normalize("NFKC").replace(/\s/g,"").toLowerCase();if(!n)return false;
  return n.indexOf(nm)>=0||nm.indexOf(n)>=0||g.some(function(z){return z.e.id==x.id})})}
function cdMgBar(e){if(CTX&&CTX.ro)return"";var c=cdMgCand(e);if(!c.length)return"";
 return'<div class="card" style="border:2px solid var(--ac)"><b>🧩 同じ大会のイベントを1つに合体</b><div class="small" style="margin:4px 0">同じ年度で名前が重なるイベントです。合体すると、試合・ドロー・リーグ・進行表がこのイベントに集まり、元のイベントは消えます。</div>'+c.map(function(x){return'<div class="row" style="align-items:center;margin:3px 0"><span style="flex:1">'+esc(x.name)+'<span class="small">（'+esc(x.date||"")+"）</span></span><button onclick=\"cdMerge('"+esc(x.id)+"')\">合体する</button></div>"}).join("")+"</div>"}
function cdMerge(id){var e=EVC(),s=db.ev.find(function(x){return x.id==id});if(!e||!s||s===e)return;
 if(!confirm("「"+s.name+"」を「"+e.name+"」に合体します。\n試合・ドロー・リーグがこのイベントに移り、「"+s.name+"」は消えます。元には戻せません。よろしいですか？"))return;
 db.ms.forEach(function(m){if(m.ev==s.id)m.ev=e.id});
 var cl=function(x){return JSON.parse(JSON.stringify(x))},have=function(a,n){return a.some(function(z){return z.nm==n})};
 if(s.tn&&s.tn.ls&&s.tn.ls.length){var T=trG(e);s.tn.ls.forEach(function(L){L=cl(L);if(have(T.ls,L.nm))L.nm=L.nm+"（"+s.name+"）";T.ls.push(L)})}
 if(s.lg&&s.lg.ls&&s.lg.ls.length){var G=lgG(e);s.lg.ls.forEach(function(L){L=cl(L);if(have(G.ls,L.nm))L.nm=L.nm+"（"+s.name+"）";G.ls.push(L)})}
 if(s.pds&&s.pds.length&&!(e.pds&&e.pds.length))e.pds=cl(s.pds);
 if(!e.place&&s.place)e.place=s.place;
 db.ev=db.ev.filter(function(x){return x.id!=s.id});delete e.uni;
 try{evUm=null}catch(x){}try{cdGc.s=null}catch(x){}
 sv();render()}
var cdMgV=vDr;vDr=function(){var e=EVC();return(e?cdMgBar(e):"")+cdMgV.apply(this,arguments)};

/* ===== 所属（チーム）のカテゴリ・都道府県／学連（全チーム共通） ===== */
var ORGC=["中学校","高校","大学","実業団","クラブチーム"],
 ORGP=["北海道","青森県","岩手県","宮城県","秋田県","山形県","福島県","茨城県","栃木県","群馬県","埼玉県","千葉県","東京都","神奈川県","新潟県","富山県","石川県","福井県","山梨県","長野県","岐阜県","静岡県","愛知県","三重県","滋賀県","京都府","大阪府","兵庫県","奈良県","和歌山県","鳥取県","島根県","岡山県","広島県","山口県","徳島県","香川県","愛媛県","高知県","福岡県","佐賀県","長崎県","熊本県","大分県","宮崎県","鹿児島県","沖縄県"],
 ORGG=["北海道学生連盟","東北学生連盟","関東学生連盟","北信越学生連盟","東海学生連盟","関西学生連盟","中国学生連盟","四国学生連盟","九州学生連盟"],
 ORG={m:{},ok:0,me:null};
function orgKey(n){return String(n||"").normalize("NFKC").replace(/\s+/g,"").toLowerCase().slice(0,60)}
function orgGet(n){return ORG.m[orgKey(n)]||null}
function orgLabel(o){if(!o)return"";return o.c=="大学"?"大学・"+o.p:o.c=="高校"?"高校・"+o.p+"（高体連）":o.c+"・"+o.p}
function orgLoad(){if(!CTX||CTX.k=="share"||CTX.k=="admin")return;apiJ("/api/orgs","GET").then(function(d){ORG.m={};(d.orgs||[]).forEach(function(o){ORG.m[orgKey(o.n)]=o});ORG.me=d.me||null;ORG.ok=1;try{menuR()}catch(x){}}).catch(function(){})}
var orgIS0=initSync;initSync=function(){var r=orgIS0.apply(this,arguments);setTimeout(orgLoad,300);return r};
function orgOpts(c,sel){var l=c=="大学"?ORGG:ORGP;return'<option value="">'+(c=="大学"?"学連を選ぶ":"都道府県を選ぶ")+"</option>"+l.map(function(x){return'<option value="'+x+'"'+(x==sel?" selected":"")+">"+x+"</option>"}).join("")}
function orgFields(id,cat,pref){return'<div class="ch" id="'+id+'-c">'+ORGC.map(function(c){return'<button type="button" class="'+(c==cat?"on":"")+'" data-v="'+c+'" onclick="orgCat(\''+id+"',this.dataset.v)\">"+c+"</button>"}).join("")+'</div><select id="'+id+'-p" style="width:100%;margin-top:4px">'+orgOpts(cat,pref)+'</select><div class="small" id="'+id+'-n">'+(cat=="高校"?"高校は都道府県で選び、高体連としても扱います。":cat=="大学"?"大学は都道府県ではなく学連で分けます。":"")+"</div>"}
function orgCat(id,c){var b=document.getElementById(id+"-c"),p=document.getElementById(id+"-p"),n=document.getElementById(id+"-n");if(!b||!p)return;[].forEach.call(b.children,function(x){x.className=x.dataset.v==c?"on":""});b.dataset.v=c;p.innerHTML=orgOpts(c,"");if(n)n.textContent=c=="高校"?"高校は都道府県で選び、高体連としても扱います。":c=="大学"?"大学は都道府県ではなく学連で分けます。":""}
function orgRead(id){var b=document.getElementById(id+"-c"),p=document.getElementById(id+"-p");return{cat:(b&&b.dataset.v)||"",pref:p?p.value:""}}
function orgSave(name,v,done,fail){apiJ("/api/orgs","POST",{name:name,cat:v.cat,pref:v.pref}).then(function(d){ORG.m[orgKey(name)]={n:name,c:v.cat,p:v.pref};if(orgKey(name)==orgKey(OUR))ORG.me={cat:v.cat,pref:v.pref};done&&done(d)}).catch(function(e){fail&&fail(e)})}
/* 新規作成画面にカテゴリ・都道府県を追加 */
var orgSL0=showLogin;showLogin=function(){orgSL0.apply(this,arguments);var n=document.getElementById("tnn");if(n&&!document.getElementById("tno-c"))n.insertAdjacentHTML("afterend","<label>カテゴリ</label>"+orgFields("tno","",""))};
function tnDo(){var n=document.getElementById("tnn").value.trim(),c=document.getElementById("tnc").value.trim(),m=document.getElementById("tnm"),b=document.getElementById("tnb"),o=orgRead("tno");if(!n){m.textContent="チーム名を入力してください";return}
 if(!o.cat||!o.pref){m.textContent=o.cat=="大学"?"カテゴリと学連を選んでください":"カテゴリと都道府県を選んでください";return}
 var k=document.getElementById("lk");ssSet("st3tmp",k&&k.checked?null:"1");b.disabled=true;m.textContent="作成中…";
 apiJ("/api/auth","POST",{register:true,name:n,code:c,cat:o.cat,pref:o.pref},"").then(function(d){lsSet("st3own",JSON.stringify({tok:d.token,tid:d.team.id,name:d.team.name}));ssSet("st3ctx",null);alert("チームを作成しました。\n\nチーム名: "+d.team.name+"\nチームコード: "+d.code+"\n\nこのコードをチームのみなさんに伝えてください（忘れないよう控えておいてください）。");location.reload()}).catch(function(e){b.disabled=false;m.textContent=e.message||"作成できませんでした"})}
/* 自チームの所属を編集（メニュー）／未登録の所属をまとめて登録 */
function orgModalClose(){var x=document.getElementById("orgmd");if(x)x.remove()}
function orgModal(h){orgModalClose();var d=document.createElement("div");d.id="orgmd";d.style.cssText="position:fixed;inset:0;z-index:90;background:rgba(0,0,0,.45);overflow:auto;padding:14px";d.innerHTML='<div class="card" style="max-width:520px;margin:20px auto">'+h+'<button style="width:100%;margin-top:8px" onclick="orgModalClose()">閉じる</button></div>';document.body.appendChild(d)}
function orgOwnOpen(){var me=ORG.me||{};mnu=false;try{menuR()}catch(x){}
 orgModal('<b>🏷 チームの所属</b><div class="small" style="margin:4px 0">「'+esc(OUR)+'」のカテゴリと、都道府県（大学は学連）です。ほかのチームが記録するときにも、同じ所属で表示されます。</div>'+orgFields("org-me",me.cat||"",me.pref||"")+'<button class="blk" style="margin-top:8px" onclick="orgOwnSave()">保存</button><div id="org-me-m" class="small" style="margin-top:4px"></div>')}
function orgOwnSave(){var v=orgRead("org-me"),m=document.getElementById("org-me-m");if(!v.cat||!v.pref){m.style.color="var(--r)";m.textContent="カテゴリと"+(v.cat=="大学"?"学連":"都道府県")+"を選んでください";return}
 m.textContent="保存中…";orgSave(OUR,v,function(){orgModalClose();render()},function(e){m.style.color="var(--r)";m.textContent=e.message||"保存できませんでした"})}
var orgMn0=menuR;menuR=function(){orgMn0.apply(this,arguments);var p=document.getElementById("mp");if(!p||!p.innerHTML||!CTX||CTX.k=="admin"||CTX.k=="adm"||CTX.k=="view")return;
 var t='<button style="width:100%;margin-top:8px" onclick="orgOwnOpen()">🏷 チームの所属'+(ORG.me&&ORG.me.cat?"："+esc(orgLabel({c:ORG.me.cat,p:ORG.me.pref})):"を設定する（未設定）")+"</button>",k='<button style="width:100%;margin-top:8px" onclick="logout()">',i=p.innerHTML.lastIndexOf(k);if(i>=0)p.innerHTML=p.innerHTML.slice(0,i)+t+p.innerHTML.slice(i)};
/* 試合の記録: チーム名を入れたら、カテゴリ・都道府県も選ぶ（登録済みの名前は自動で表示） */
function orgBox(k){var n=String(fm[k]||"").trim();if(!n||!ORG.ok)return"";var o=orgGet(n)||(orgKey(n)==orgKey(OUR)&&ORG.me&&ORG.me.cat?{c:ORG.me.cat,p:ORG.me.pref}:null);
 if(o)return'<div class="small" style="margin:2px 0 6px">🏷 '+esc(orgLabel(o))+"</div>";
 return'<div class="card" style="margin:4px 0 8px;padding:8px;border:2px solid var(--ac)"><div class="small"><b>「'+esc(n)+'」</b>はまだ登録されていません。カテゴリと'+"都道府県（大学は学連）を選んでください（ほかのチームにも共通で使われます）。</div>"+orgFields("orgb-"+k,"","")+'<button style="margin-top:6px" onclick="orgBoxSave(\''+k+'\')">この所属を登録</button><div class="small" id="orgb-'+k+'-m"></div></div>'}
function orgBoxSave(k){var v=orgRead("orgb-"+k),m=document.getElementById("orgb-"+k+"-m"),n=String(fm[k]||"").trim();if(!v.cat||!v.pref){m.style.color="var(--r)";m.textContent="カテゴリと"+(v.cat=="大学"?"学連":"都道府県")+"を選んでください";return}
 m.textContent="登録中…";orgSave(n,v,function(){render()},function(e){m.style.color="var(--r)";m.textContent=e.message||"登録できませんでした";if(e.org){ORG.m[orgKey(n)]={n:n,c:e.org.c,p:e.org.p};render()}})}
var orgInp0=inp;inp=function(k,ph){var h=orgInp0.apply(this,arguments);if(k=="sa"||k=="sb")h=h.replace('oninput="fm[\''+k+"']=this.value\"",'oninput="fm[\''+k+"']=this.value\" onchange=\"orgRef('"+k+"')\"")+'<div id="orgx-'+k+'">'+orgBox(k)+"</div>";return h};
function orgRef(k){var x=document.getElementById("orgx-"+k);if(x)x.innerHTML=orgBox(k)}
function orgGate(){if(!ORG.ok||CTX&&CTX.ro)return true;var own=fm.mine!="他チーム",ks=own?["sb"]:["sa","sb"],bad=null;ks.forEach(function(k){var n=String(fm[k]||"").trim();if(n&&!bad&&!orgGet(n)&&orgKey(n)!=orgKey(OUR))bad=n});
 if(bad){alert("「"+bad+"」のカテゴリと都道府県（大学は学連）を選んで「この所属を登録」を押してください。");return false}return true}
var orgMk0=mk;mk=function(){if(!orgGate())return;return orgMk0.apply(this,arguments)};
var orgTg0=trGo;trGo=function(){if(!orgGate())return;return orgTg0.apply(this,arguments)};
var orgTz0=tzGo;tzGo=function(){if(!orgGate())return;return orgTz0.apply(this,arguments)};

/* ===== 打った位置と落下点から、コース・サイドアウト／バックアウトを自動で判定 ===== */
function lzCourse(hp,lp){var a=lzXY(hp),b=lzXY(lp),far=a[1]<230,hx=far?320-a[0]:a[0],lx=far?320-b[0]:b[0],dx=lx-hx;
 if(Math.abs(dx)<60)return lx>=213?"右ストレート":lx<=107?"左ストレート":"センター";return dx<0?"クロス":"逆クロス"}
function lzOut(lp){return/^ob/.test(lp||"")?"バックアウト":/^os/.test(lp||"")?"サイドアウト":""}
function lzAuto(d){if(!d)return;var hp=LZM[d.hp]?d.hp:"",lp=LZM[d.lp]?d.lp:"";
 if(hp&&lp){if(!d.c||d.cAuto){d.c=lzCourse(hp,lp);d.cAuto=1}}else if(d.cAuto){delete d.c;d.cAuto=0}
 var w=d.k=="e"?lzOut(lp):"";if(w){if(!d.m||d.mAuto){d.m=w;d.mAuto=1}}else if(d.mAuto){delete d.m;d.mAuto=0}}
function lzPre(d,k,v,tog,off){var old=d[k];d[k]=tog&&old===v?off:v;lzAuto(d);d[k]=old}
var lzSd0=sd;sd=function(k,v){var m=cm(),d=m&&m.dr;if(d){if(k=="hp"||k=="lp"||k=="k")lzPre(d,k,v,k!="k",null);if(k=="c")d.cAuto=0;if(k=="m")d.mAuto=0}return lzSd0.apply(this,arguments)};
var lzEe0=ee;ee=function(k,v){var d=pe&&pe.d;if(d){if(k=="hp"||k=="lp"||k=="k")lzPre(d,k,v,k!="k","");if(k=="c")d.cAuto=0;if(k=="m")d.mAuto=0}return lzEe0.apply(this,arguments)};
var lzLs0=landSel;landSel=function(cur,fn){var h=lzLs0.apply(this,arguments),d=lzDraft(fn)||{};
 if(d.cAuto||d.mAuto)h+='<div class="small" style="text-align:center;color:var(--ac)">✔ 自動判定: '+(d.cAuto?"コース「"+esc(d.c)+"」":"")+(d.mAuto?(d.cAuto?"　":"")+"ミス「"+esc(d.m)+"」":"")+"（上の項目で選び直せます）</div>";return h};
/* ===== 画面サイズ（スマホ・タブレット）と、ライト／ダークに合わせた見やすさ ===== */
(function(){var s=document.createElement("style");s.id="app-shell-resp";
 var DK='[style*="background:#fff;"],[style*="background:#ffffff"],[style$="background:#fff"]{background:var(--card)!important;color:var(--tx)!important}[style*="background:#eee"]{background:var(--bd)!important;color:var(--tx)!important}[style*="color:#222"],[style*="color:#333"],[style*="color:#111"],[style*="color:#1b1b1b"]{color:var(--tx)!important}[style*="color:#777"],[style*="color:#666"],[style*="color:#555"]{color:var(--sub)!important}[style*="color:#1f5f7a"],[style*="color:#2e6b3a"],[style*="color:#2a7a2a"]{color:var(--ac)!important}[style*="background:#fff4d6"]{background:#4a3e1c!important;color:#f0d38a!important}button.blk{background:#e9ede7;color:#111}.tabs button.on{color:#fff}';
 s.textContent=':root{color-scheme:light dark}:root[data-theme="light"]{color-scheme:light}:root[data-theme="dark"]{color-scheme:dark}'+
 '@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) :is(body,main){}'+DK.split("}").filter(Boolean).map(function(r){return":root:not([data-theme=\"light\"]) "+r.split(",").join(",:root:not([data-theme=\"light\"]) ")+"}"}).join("")+'}'+
 DK.split("}").filter(Boolean).map(function(r){return':root[data-theme="dark"] '+r.split(",").join(',:root[data-theme="dark"] ')+"}"}).join("")+
 '.ch button{min-height:44px}svg[viewBox="-8 -18 336 496"]{max-width:min(100%,320px)!important}'+
 '@media (min-width:700px){main{max-width:860px;padding:14px}body{font-size:16px}.ch button{padding:13px 18px;font-size:16px}h3{font-size:15px}.grid{grid-template-columns:repeat(auto-fill,minmax(125px,1fr))}svg[viewBox="-8 -18 336 496"]{max-width:min(100%,400px)!important}table{font-size:14px}.board .g{font-size:36px}.board .p{font-size:28px}.card{padding:14px}.tabs button{padding:13px 14px}}'+
 '@media (min-width:1100px){main{max-width:1040px}svg[viewBox="-8 -18 336 496"]{max-width:min(100%,440px)!important}}'+
 '@media (max-width:380px){body{font-size:14px}main{padding:7px}.ch button{padding:9px 10px;font-size:14px}.board .g{font-size:26px}.board .p{font-size:20px;min-width:48px}.grid{grid-template-columns:repeat(auto-fill,minmax(82px,1fr))}.card{padding:9px}header{padding:8px 10px}}'+
 '@media (orientation:landscape) and (max-height:500px){header{padding:6px 12px}.ch button{padding:9px 12px;min-height:38px}svg[viewBox="-8 -18 336 496"]{max-width:230px!important}}';
 document.head.appendChild(s)})();

/* 在学中（卒業していない・社会人でもない）の選手は、手動設定や出身にかかわらず現役側に置く */
var ogIs0=ogIs;ogIs=function(k){var a=AL(k);if(obOwnKey(a)){var o=ogPf(a);if(o.lv&&o.lv!="社会人"&&!/卒業/.test(pfGr(o)||""))return false}return ogIs0.apply(this,arguments)};

/* ===== トーナメント → 決勝リーグ（出場枠が多いときは、次の回戦の敗者の順位決定戦で決める） ===== */
function cdLgPlan(N){var D=1;while(D*2<=N)D*=2;return{D:D,r:N-D}}
function cdLgText(N){var p=cdLgPlan(N);if(!(N>=1))return"";return p.r>0?"出場"+N+"組: ベスト"+p.D+"の"+p.D+"組は直接進みます。残り"+p.r+"組は、ベスト"+p.D+"を決める回戦で負けた"+p.D+"組の順位決定戦（上位"+p.r+"組）で決めます。":"出場"+N+"組: ベスト"+p.D+"がそのまま進みます。"}
function cdLgPrev(){var n=document.getElementById("cdlgn"),x=document.getElementById("cdlgx");if(n&&x)x.textContent=cdLgText(Math.round(+n.value)||0)}
function cdLgFromTn(){var e=EVC(),G=lgG(e),T=e.tn,ti=T.i|0,sel=document.getElementById("cdlgsel"),N=Math.round(+(document.getElementById("cdlgn")||{}).value)||0;if(!(N>=2)){alert("出場する組数を2以上で入れてください");return}if(N>40)N=40;
 var li=sel?+sel.value:-1,L=G.ls[li];if(!L){L=lgNew(G.ls.length);L.nm="決勝リーグ";G.ls.push(L)}
 var pl=cdLgPlan(N),D=pl.D,r=pl.r,lk=[],i;
 if(r>0){var src=T.ls[ti],nm=src.nm+" 順位決定戦",pi=-1;T.ls.forEach(function(z,j){if(z.nm==nm)pi=j});
  if(pi<0){T.ls.push({nm:nm,kind:src.kind,n:Math.max(2,D),c:0,m:0,ent:[],res:{}});pi=T.ls.length-1;T.ls[pi].res={}}
  var P=T.ls[pi];P.n=Math.max(2,D);P.lk=[];for(i=0;i<D;i++)P.lk.push({tn:ti,s:D+i});
  for(i=0;i<D;i++)lk.push({tn:ti,s:i});for(i=0;i<r;i++)lk.push({tn:pi,s:i})}
 else for(i=0;i<N;i++)lk.push({tn:ti,s:i});
 L.lk=lk;while(L.t.length<N)L.t.push("");L.t.length=Math.max(2,N);L.r={};cdLkSync(e);sv();render()}
var cdUI13=trUI;trUI=function(){var h=cdUI13.apply(this,arguments),e=EVC(),R=trR();if(!R||!e||!e.tn)return h;
 var s='<div class="small" id="cdlgx" style="margin:4px 0">'+esc(cdLgText(4))+"</div>";
 var a=h.indexOf('<div class="row" style="align-items:center"><span class="small">そのうち直接進めるのは');
 if(a>=0){var b=h.indexOf("</div>",a)+6;h=h.slice(0,a)+s+h.slice(b);return h.replace('id="cdlgn" type="number" inputmode="numeric" value="4"','id="cdlgn" type="number" inputmode="numeric" value="4" oninput="cdLgPrev()"')}
 if(!((e.lg&&e.lg.ls)||[]).length){var x='<h3>決勝リーグへ進む</h3><div class="small">このトーナメントの上位から、決勝リーグを作ります（試合が終わると名前が自動で入ります）。</div><div class="row" style="align-items:center"><span>出場</span><input id="cdlgn" type="number" inputmode="numeric" value="4" oninput="cdLgPrev()" style="width:4em;text-align:center"><span>組</span><button class="on" onclick="cdLgFromTn()">決勝リーグを作る</button></div>'+s,i=h.indexOf("<h3>出場者（名前と所属は別々に）</h3>");return i<0?h+x:h.slice(0,i)+x+h.slice(i)}
 return h};
/* ===== 進行表: 詰めずに空けて配置（空き行を下に出す／行の＋－） ===== */
try{var cdGs=JSON.parse(localStorage.getItem("cdPS")||"null");if(cdGs&&cdGs.gap)cdPS.gap=1}catch(x){}
function cdPSset(k,v){cdPS[k]=v;try{localStorage.setItem("cdPS",JSON.stringify({fin:cdPS.fin,ord:cdPS.ord,gap:cdPS.gap?1:0}))}catch(x){}render()}
var cdPSb0=cdPSbar;cdPSbar=function(){var h=cdPSb0.apply(this,arguments);return h.replace('<div class="small" style="margin-top:8px">コート順','<div style="display:flex;justify-content:space-between;align-items:center;margin-top:12px"><span>空けて配置</span><button class="'+(cdPS.gap?"on":"")+'" onclick="cdPSset(\'gap\','+(cdPS.gap?0:1)+')" style="min-width:64px">'+(cdPS.gap?"ON":"OFF")+'</button></div><div class="small">ONにすると、カードを動かせる空き行を下に出し、各行に「＋（空行を入れる）」「－（空行を詰める）」が出ます。</div><div class="small" style="margin-top:8px">コート順')};
function cdCmPut(e,c,o){if(!c||!c.mk)return;var R=cdRof(e,c.ti!=null?c.ti:(e.tn.i|0));if(!R)return;R.cm=R.cm||{};var m=R.cm[c.mk];if(!m)R.cm[c.mk]={c:c.cn,o:o};else{m.c=c.cn;m.o=o}}
function cdRowShift(gi,ri,d){var e=EVC(),g=cdGrids(e)[gi];if(!g||!g.ft||(CTX&&CTX.ro))return;
 if(d<0&&g.rows[ri]&&g.rows[ri].c.some(function(c){return c.mk||String(c.t||"").trim()})){alert("カードがある行は詰められません");return}
 g.rows.forEach(function(r,k){if(k<=ri&&!(d>0&&k==ri))return;r.c.forEach(function(c){if(c.mk)cdCmPut(e,c,c.o+d)})});
 if(d>0)g.rows[ri].c.forEach(function(c){});cdBuildV(e,g.v||"",true);pgSel=null;sv();render()}
var cdMv1=cdMove;cdMove=function(gi,ri,ci,gj,rj,cj){var e=EVC(),gs=cdGrids(e),g=gs[gi];
 if(g&&g.ft&&gj==gi&&rj>=g.rows.length&&g.rows.length){var A=g.rows[ri]&&g.rows[ri].c[ci];if(!A||!A.mk)return;var lo=g.rows[g.rows.length-1].c[0].o;cdCmPut(e,Object.assign({},A,{cn:g.cols[cj]}),lo+(rj-g.rows.length+1));cdBuildV(e,g.v||"",true);pgSel=null;sv();render();return}
 return cdMv1.apply(this,arguments)};
var cdPC9=cdPgCards;cdPgCards=function(e,g){if(!cdPS.gap||!g.ft||!cdPS.fin||cdPS.ord!="m"||(CTX&&CTX.ro)||!g.rows.length)return cdPC9.apply(this,arguments);
 var lo=g.rows[g.rows.length-1].c[0].o||g.rows.length,rows=g.rows.slice(),k;for(k=1;k<=2;k++)rows.push({l:String(g.rows.length+k),c:g.cols.map(function(cn){return{t:"",cn:cn,o:lo+k}})});
 var g2=Object.assign({},g,{rows:rows,_src:g._src||g}),gi=cdGrids(e).indexOf(g._src||g),h=cdPC9(e,g2),n=0;
 return h.replace(/(<th style="background:#2f3140;color:#fff;padding:8px;font-size:15px">)([^<]*)(<\/th>)/g,function(m,a,l,z){var ri=n++,real=ri<g.rows.length,blank=real?g.rows[ri].c.every(function(c){return!c.mk&&!String(c.t||"").trim()}):true;
  return a+l+(real?'<div style="white-space:nowrap;margin-top:4px"><button style="padding:1px 7px;font-size:12px" title="この行の上に空行を入れる" onclick="cdRowShift('+gi+","+ri+',1)">＋</button>'+(blank?'<button style="padding:1px 7px;font-size:12px" title="この空行を詰める" onclick="cdRowShift('+gi+","+ri+',-1)">－</button>':"")+"</div>":'<div class="small" style="color:#ccc">空き</div>')+z})};

/* ===== 予選リーグ → 決勝（順位）トーナメント: 「◯◯リーグ◯位」を出場番号ごとに自由に割り当てる ===== */
function cdLkVal(q){return!q?"":q.tn!=null?"t":q.g+":"+q.r}
function cdLkSet(i,v){var e=EVC(),R=trR();if(!R||!e||v=="t")return;R.lk=R.lk||[];while(R.lk.length<=i)R.lk.push(null);
 if(v==="")R.lk[i]=null;else{var p=v.split(":");R.lk[i]={g:+p[0],r:+p[1]}}
 R.ent=R.ent||[];if(!R.lk[i]&&String(R.ent[i]||"").match(/(リーグ\d+位|優勝|準優勝|敗者\d*)$/))R.ent[i]="";
 try{cdLkSync(e)}catch(x){}sv();render()}
function cdLkInit(){var R=trR();if(!R)return;R.lk=[];var n=Math.max(2,R.n|0),i;for(i=0;i<n;i++)R.lk.push(null);sv();render()}
function cdLkUI(e,R){var G=(e.lg&&e.lg.ls)||[];if(!G.length||CTX&&CTX.ro)return"";
 if(!R.lk)return'<div class="small" style="margin:6px 0"><button onclick="cdLkInit()">リーグ順位を、出場番号ごとに自分で割り当てる</button></div>';
 var n=Math.max(R.lk.length,R.n|0),i,rows="",seen={},dup={};R.lk.forEach(function(q){var v=cdLkVal(q);if(v&&v!="t"){if(seen[v])dup[v]=1;seen[v]=1}});
 for(i=0;i<n;i++){var q=R.lk[i]||null,cur=cdLkVal(q),opt='<option value="">手入力（連携しない）</option>',nm=String((R.ent||[])[i]||"");
  G.forEach(function(L,g){var m=Math.max(L.t.length,2),r;for(r=1;r<=m;r++){var v=g+":"+r;opt+='<option value="'+v+'"'+(cur==v?" selected":"")+">"+esc(L.nm)+r+"位</option>"}});
  if(cur=="t")opt+='<option value="t" selected>トーナメントの勝ち上がり（そのまま）</option>';
  rows+='<div class="row" style="align-items:center;margin:3px 0"><span style="min-width:2.2em;text-align:right">'+(i+1)+'</span><select style="flex:1;min-width:0'+(dup[cur]?";border:2px solid #d9605a":"")+'" onchange="cdLkSet('+i+',this.value)">'+opt+'</select><span class="small" style="min-width:5em;max-width:9em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+esc(nm)+"</span></div>"}
 return'<h3>リーグ順位の割り当て（組み合わせを変える）</h3><div class="small">出場番号ごとに、どのリーグの何位が入るかを選びます。リーグの順位が決まると、名前が自動で入ります。'+(Object.keys(dup).length?'<b style="color:#d9605a">　同じ順位が2か所に入っています。</b>':"")+"</div>"+rows};
var cdUI14=trUI;trUI=function(){var h=cdUI14.apply(this,arguments),e=EVC(),R=trR();if(!R||!e)return h;var x=cdLkUI(e,R);if(!x)return h;var a=h.indexOf("<h3>出場者（名前と所属は別々に）</h3>");return a<0?h+x:h.slice(0,a)+x+h.slice(a)};

/* ===== リーグ戦も進行表に入れる（予選リーグが全部終わってから、決勝・順位トーナメントを始める） ===== */
function cdRof(e,ti){if(typeof ti=="string"&&ti.charAt(0)=="L")return(e.lg&&e.lg.ls||[])[+ti.slice(1)]||null;return e.tn&&e.tn.ls?e.tn.ls[ti]:null}
function cdIsLg(R){return!!(R&&Array.isArray(R.t)&&R.r!==undefined&&!R.sheets&&R.n==null)}
function cdLgMs(L){var n=L.t.length,ts=[],i;for(i=0;i<n;i++)ts.push(i);if(n%2)ts.push(-1);var m=ts.length,RR=m-1,out=[],no=0,r,k;
 for(r=0;r<RR;r++){for(k=0;k<m/2;k++){var a=ts[k],b=ts[m-1-k];if(a>=0&&b>=0){var x=Math.min(a,b),y=Math.max(a,b);out.push({key:x+"-"+y,C:{lg:1,L:L,R:RR,pair:[x,y]},r:r,k:out.length,o:{no:++no,w:null,sa:null,sb:null,a:x,b:y},si:null})}}ts.splice(1,0,ts.pop())}
 return out}
var cdAM0=cdAllMs;cdAllMs=function(e,R){return cdIsLg(R)?cdLgMs(R):cdAM0.apply(this,arguments)};
var cdSd0=cdSide;cdSide=function(C,r,k,s){if(C&&C.lg){var q=C.pair[s],nm=String(C.L.t[q]||"").trim();return nm||("チーム"+(q+1))}return cdSd0.apply(this,arguments)};
var cdIf0=cdInfo;cdInfo=function(z,R){if(z&&z.C&&z.C.lg)return{cat:R.nm,rdn:"第"+(z.r+1)+"節（第"+z.o.no+"試合）"};return cdIf0.apply(this,arguments)};
function cdLgDone(L){var n=L.t.length,i,j;for(i=0;i<n;i++)for(j=i+1;j<n;j++){var c=null;try{c=lgGet(L,i,j)}catch(x){}if(!c||c[0]==null||c[1]==null)return false}return true}
function cdLgAll(e){var a=((e.lg&&e.lg.ls)||[]).filter(function(L){return L.pg&&L.cm&&Object.keys(L.cm).length});return a}
function cdLgPgSet(li,v){var e=EVC(),L=lgG(e).ls[li];L.pg=v?1:0;sv();render()}
function cdLgCl(v){var e=EVC();lgG(e).ls.forEach(function(L){L.cl=v});sv();render()}
function cdLgAuto(){var e=EVC(),G=lgG(e),fl=G.ls.filter(function(L){return L.pg});if(!fl.length){alert("進行表に入れるリーグを選んでください");return}
 var cs=cdCl(fl[0]),all=[];G.ls.forEach(function(L){L.cm=undefined;delete L.cm});
 fl.forEach(function(L,g){cdLgMs(L).forEach(function(z){all.push({L:L,z:z})})});all.sort(function(a,b){return a.z.r-b.z.r||G.ls.indexOf(a.L)-G.ls.indexOf(b.L)||a.z.k-b.z.k});
 var mx=0;all.forEach(function(x,i){x.L.cm=x.L.cm||{};var o=Math.floor(i/cs.length)+1;x.L.cm[x.z.key]={c:cs[i%cs.length],o:o};mx=Math.max(mx,o)});
 /* リーグのあとに、リーグとつながるトーナメントを並べる */
 (e.tn&&e.tn.ls||[]).forEach(function(R){if(!R.lk||!R.lk.some(Boolean)||!R.cm)return;var ks=Object.keys(R.cm);if(!ks.length)return;var mn=Math.min.apply(null,ks.map(function(k){return R.cm[k].o||1})),d=mx+1-mn;ks.forEach(function(k){R.cm[k].o=(R.cm[k].o||1)+d})});
 try{cdBuildAll(e,true)}catch(x){}sv();render()}
var cdLgV0=vLg;vLg=function(){var h=cdLgV0.apply(this,arguments),e=EVC();if(!e||CTX&&CTX.ro)return h;var G=lgG(e);if(!G.ls.length)return h;
 var x='<div class="card" style="margin-top:10px"><b>🗓 リーグ戦を進行表に入れる</b><div class="small" style="margin:4px 0">入れるリーグを選んで「自動で割り振る」を押すと、総当たりの試合が進行表に並びます。予選リーグとつながるトーナメントは、リーグの全試合のあとに並びます（リーグが全部終わるまで、トーナメントの試合は始められません）。</div>'+G.ls.map(function(L,i){return'<label style="display:flex;align-items:center;gap:8px;margin:4px 0"><input type="checkbox" '+(L.pg?"checked ":"")+'onchange="cdLgPgSet('+i+',this.checked)" style="width:22px;height:22px"><span>'+esc(L.nm)+"（"+L.t.length+"チーム・"+(L.t.length*(L.t.length-1)/2)+"試合）</span></label>"}).join("")+'<div class="row" style="align-items:center;margin-top:6px"><span class="small">コート</span><input value="'+esc(String(G.ls[0].cl||"A,B,C,D"))+'" onchange="cdLgCl(this.value)" placeholder="A,B,C,D" style="flex:1"></div><div class="row" style="margin-top:6px"><button class="on" onclick="cdLgAuto()">自動で割り振って進行表に反映</button></div></div>';return h+x};
var cdPk1=pgPick;pgPick=function(ri,ci){var e=EVC(),g=e&&pgG(e),c=g&&g.rows[ri]&&g.rows[ri].c[ci];
 if(c&&c.mk&&typeof c.ti!="string"&&e.lg&&e.lg.ls){var R=cdRof(e,c.ti!=null?c.ti:(e.tn.i|0)),fl=cdLgAll(e);if(R&&R.lk&&R.lk.some(Boolean)&&fl.some(function(L){return!cdLgDone(L)})){alert("予選リーグが全試合終わってから、決勝・順位トーナメントを始めます。\n（リーグの結果が全部入ると、始められます）");return}}
 return cdPk1.apply(this,arguments)};


/* ===== 団体戦の形式をドローごとに選ぶ（複単複＝D1・S1・D2／全部ダブルス＝D1・D2・D3 など） ===== */
var cdKd0=cdKinds;cdKinds=function(e,R){var f=R&&R.fk?String(R.fk).toUpperCase().replace(/[^DS]/g,""):"";if(f)return f.toLowerCase().split("");return cdKd0.apply(this,arguments)};
function cdFkSet(v){var e=EVC(),R=trR();if(!e||!R)return;v=String(v||"").toUpperCase().replace(/[^DS]/g,"");if(v)R.fk=v;else delete R.fk;var n=cdSubN(e,R);
 Object.keys(R.cm||{}).forEach(function(k){var m=R.cm[k];if(k.indexOf("#")>0){var q=+k.split("#")[1];if(q>=n)delete R.cm[k];return}if(m&&m.n>0&&n>1)m.n=n});
 sv();render()}
var cdUI15=trUI;trUI=function(){var h=cdUI15.apply(this,arguments),e=EVC(),R=trR();if(!R||!e||R.kind!="団体"||CTX&&CTX.ro)return h;
 var cur=cdKinds(e,R).map(function(k){return k.toUpperCase()}).join(""),pr=[["DSD","複単複（D1・S1・D2）"],["DDD","ダブルスのみ3本（D1・D2・D3）"],["DD","ダブルス2本（D1・D2）"],["DSDSD","複単複単複（D1・S1・D2・S2・D3）"],["SDS","単複単（S1・D1・S2）"]];
 var x='<h3>団体戦の形式（進行表の表示が変わります）</h3><div class="ch">'+pr.map(function(q){return'<button class="'+(cur==q[0]?"on":"")+'" onclick="cdFkSet(\''+q[0]+'\')">'+q[1]+"</button>"}).join("")+'</div><label>自由に指定（D=ダブルス S=シングルス。例 DSDSD）</label><input value="'+esc(cur)+'" onchange="cdFkSet(this.value)">';
 var a=h.indexOf("<h3>出場者（名前と所属は別々に）</h3>");return a<0?h+x:h.slice(0,a)+x+h.slice(a)};

/* ===== 選手名の入力: 履歴・登録済みの選手を候補に出す（入力した文字に合うものが絞り込まれる） ===== */
function cdPPool(team){var seen={},own=[],oth=[],add=function(n,s){n=String(n||"").trim();if(!n)return;var k=s+"|"+n;if(seen[k])return;seen[k]=1;(trSame(s,team)?own:oth).push({n:n,s:s})};
 try{var o=plist(db.ms);Object.keys(o).sort(function(a,b){return o[b].r.length-o[a].r.length}).forEach(function(k){add(o[k].n,o[k].s)})}catch(x){}
 Object.keys(db.pf||{}).forEach(function(k){var i=k.indexOf("|");if(i>0)add(k.slice(i+1),k.slice(0,i))});
 return own.concat(oth).slice(0,600)}
var cdPI0=inp;inp=function(k,ph){var h=cdPI0.apply(this,arguments);if(!/^[ab][01]$/.test(k))return h;
 var team=k.charAt(0)=="a"?((fm.mine!="他チーム")?OUR:fm.sa):fm.sb,pool=cdPPool(team),id="cdpn-"+k;
 return h.replace("<input ",'<input list="'+id+'" autocomplete="off" ')+'<datalist id="'+id+'">'+pool.map(function(q){return'<option value="'+esc(q.n)+'" label="'+esc(q.s)+'">'}).join("")+"</datalist>"};



/* ===== 2回戦から戦う2ペア（◯と◯が初戦で当たる。他の山より1試合少ない） ===== */
function cdPrList(sh){return(sh&&sh.pr||[]).filter(function(q){return q&&q[0]>0&&q[1]>0&&q[0]!=q[1]})}
function cdPrUI(L){var sh=L._sh;if(!sh)return"";var I='type="number" inputmode="numeric" style="width:4.2em;text-align:center;margin:0;padding:6px"',pr=sh.pr||[];
 return'<details style="margin-top:6px"'+(pr.length?" open":"")+'><summary class="small">2回戦から戦う2ペアを指定（◯と◯が初戦で当たる）</summary><div class="small" style="margin:4px 0">指定した2ペアは1回戦がなく、2回戦でお互いに当たります。勝つと次は、隣の山で2回戦を勝った相手との3回戦になります（他の山より試合が1つ少なくなります）。</div>'+
 pr.map(function(q,i){return'<div class="row" style="align-items:center;margin-top:4px"><input '+I+' value="'+(q[0]||"")+'" onchange="cdPrSet('+i+',0,this.value)"><span>と</span><input '+I+' value="'+(q[1]||"")+'" onchange="cdPrSet('+i+',1,this.value)"><span class="small">番</span><button onclick="cdPrDel('+i+')" style="padding:6px 10px">削除</button></div>'}).join("")+'<div class="row" style="margin-top:6px"><button onclick="cdPrAdd()">＋ 2ペアを追加</button></div></details>'}
function cdPrChg(f){var L=trL();if(!L||!L._sh)return;var sh=L._sh;sh.pr=sh.pr||[];f(sh.pr);if(!sh.pr.length)delete sh.pr;sh.res={};if(L._r)L._r.ures={};trS=null;sv();render()}
function cdPrAdd(){cdPrChg(function(a){a.push([0,0])})}
function cdPrDel(i){cdPrChg(function(a){a.splice(i,1)})}
function cdPrSet(i,c,v){cdPrChg(function(a){if(a[i])a[i][c]=Math.round(+v)||0})}
/* どんな場合でも、枠に入る順番はエントリー番号順（左半分・右半分それぞれ）。変えられるのは「BYEの位置・2人/3人/4人のかたまりの並び」だけ。
   シードは、BYEのある3人のかたまりの端に置く（相手の2ペアがシードの下の番号か上の番号かは sh.sd[番号]='d'/'u' で指定）。
   2回戦から戦う2ペア(sh.pr)は2人のかたまり [a,-,b,-]。 */
function cdSdSide(sh,n){return sh&&sh.sd&&sh.sd[n]||""}
function cdLayHalf(sh,h,Hh,S0,a0){var lo=h*Hh,U=Hh/4,q,n=0,def=[],dori=[];
 for(q=0;q<U;q++){var c=0,i;for(i=0;i<4;i++)if(S0.sl[lo+q*4+i]>=0)c++;def.push(c);n+=c;dori.push(S0.sl[lo+q*4+1]===-1&&c==3?"f":"l")}
 var seeds={};(sh.sn||[]).forEach(function(v){if(v>=a0&&v<a0+n)seeds[v]=1});var prs={};cdPrList(sh).forEach(function(z){var a=Math.min(z[0],z[1]),b=Math.max(z[0],z[1]);if(b==a+1&&a>=a0&&b<a0+n)prs[a]=1});
 var INF=1e9,best=[],pick=[];for(q=0;q<=U;q++){best.push([]);pick.push([])}
 best[0][0]=0;
 for(q=0;q<U;q++){for(var c0=0;c0<=n;c0++){if(best[q][c0]==null)continue;
  for(var sz=0;sz<=4;sz++){if(c0+sz>n)continue;var oris=sz==3?["f","l"]:["x"];
   oris.forEach(function(o){var ok=true,lo2=a0+c0,hi=lo2+sz-1,v;
    for(v=lo2;v<=hi&&ok;v++){if(seeds[v]){if(sz!=3){ok=false;break}var sd=cdSdSide(sh,v);if(o=="f"){if(v!=lo2||sd=="u")ok=false}else{if(v!=hi||sd=="d")ok=false}}
     if(prs[v]){if(!(sz==2&&v==lo2))ok=false}else if(sz==2&&v==lo2&&false)ok=false;
     if(prs[v-1]&&v-1>=lo2-0&&false)ok=false}
    if(ok&&sz==2){/* 2回戦から戦う2ペア以外の2人かたまりは自由 */}
    /* 2ペア指定の2人目が別のかたまりに入るのを防ぐ */
    for(v=lo2;v<=hi&&ok;v++)if(prs[v-1]&&v==lo2)ok=false;
    if(!ok)return;
    var cost=Math.abs(sz-def[q])*10+(sz==3&&o!=dori[q]?1:0),t=best[q][c0]+cost;
    if(best[q+1][c0+sz]==null||t<best[q+1][c0+sz]){best[q+1][c0+sz]=t;pick[q+1][c0+sz]=[c0,sz,o]}})}}}
 if(best[U][n]==null)return null;
 var res=[],c1=n;for(q=U;q>=1;q--){var pk=pick[q][c1];res[q-1]={c:pk[0],sz:pk[1],o:pk[2]};c1=pk[0]}
 var out=[];res.forEach(function(r,qi){var e=function(k){return a0+r.c+k},sl4;
  if(r.sz==4)sl4=[e(0),e(1),e(2),e(3)];else if(r.sz==3)sl4=r.o=="f"?[e(0),-1,e(1),e(2)]:[e(0),e(1),e(2),-1];else if(r.sz==2)sl4=[e(0),-1,e(1),-1];else if(r.sz==1)sl4=[e(0),-1,-1,-1];else sl4=[-1,-1,-1,-1];
  sl4.forEach(function(v){out.push(v>=0?v-1:-1)})});
 return out}
var cdPr0=cdSlots;cdSlots=function(R,sh){var S=cdPr0.apply(this,arguments);try{if(!S||!S.sl||R.std)return S;var T=S.sl.length,Hh=T/2,sl=[],h,ok=true;
 for(h=0;h<2;h++){var a0=sh[h?"r":"l"][0],o=cdLayHalf(sh,h,Hh,S,a0);if(!o){ok=false;break}o.forEach(function(v){sl.push(v)})}
 if(!ok){sl=S.sl.slice();for(h=0;h<2;h++){var lo2=h*Hh,es=[],ps=[],i3;for(i3=0;i3<Hh;i3++)if(sl[lo2+i3]>=0){es.push(sl[lo2+i3]);ps.push(i3)}es.sort(function(x,y){return x-y});ps.forEach(function(p3,j){sl[lo2+p3]=es[j]})}}
 var seed={},pos2=[];sl.forEach(function(v,i){if(v>=0&&sl[i^1]===-1){seed[v]="シード";pos2.push(i)}});
 return Object.assign({},S,{sl:sl,seed:seed,pos:pos2})}catch(e){return S}};

/* ===== マイページ（自チームの選手ごとの個人ページ。スタッツ・戦績・プロフィール・成長グラフ） ===== */
var mpk=null;
function mpOwn(){var o={};try{var l=plist(db.ms);Object.keys(l).forEach(function(k){if(trSame(l[k].s,OUR))o[k]=l[k]})}catch(x){}return o}
function mpList(){db.mp=db.mp||{};return db.mp}
function mpAdd(k){if(CTX&&CTX.ro)return;var i=k.indexOf("|"),s=k.slice(0,i),n=k.slice(i+1);if(!trSame(s,OUR))return;mpList()[k]={n:n,s:s,d:Date.now()};mpk=k;sv();render()}
function mpDel(k){if(CTX&&CTX.ro)return;if(!confirm("マイページから外しますか？（試合の記録は消えません）"))return;delete mpList()[k];if(mpk==k)mpk=null;sv();render()}
function mpNew(){if(CTX&&CTX.ro)return;var el=document.getElementById("mpnm"),n=el?el.value.replace(/[\s　]+/g,""):"";if(!n){alert("名前を入力してください");return}var k=OUR+"|"+n;mpList()[k]={n:n,s:OUR,d:Date.now()};pfRaw(k);mpk=k;sv();render()}
function mpOpen(k){mpk=mpk==k?null:k;render()}
function mpOne(k,own){var p=own[k],m=mpList()[k];if(!m)return"";var cur=mpk==k,h='<div class="card" style="margin:8px 0;'+(cur?"border-color:var(--ac)":"")+'"><div class="row" style="align-items:center;justify-content:space-between"><b style="font-size:17px;cursor:pointer" onclick="mpOpen(\''+esc(k).replace(/'/g,"\\'")+'\')">'+(cur?"▼ ":"▶ ")+esc(m.n)+'</b><span class="small">'+(p?p.r.length+"試合":"記録なし")+"</span></div>";
 if(cur){if(p)h+=plDetail(k);else h+=pfBox({k:k,s:m.s,n:m.n,r:[]})+'<div class="small" style="margin-top:6px">まだ試合の記録がありません。自チームの試合でこの選手の名前を入力して記録すると、スタッツや戦績がここに表示されます。</div>';
  if(!(CTX&&CTX.ro))h+='<div style="margin-top:8px"><button onclick="mpDel(\''+esc(k).replace(/'/g,"\\'")+'\')">マイページから外す</button></div>'}
 return h+"</div>"}
function vMp(){var own=mpOwn(),mp=mpList(),ro=CTX&&CTX.ro,ks=Object.keys(mp).filter(function(k){return trSame(mp[k].s,OUR)}),
 cand=Object.keys(own).filter(function(k){return!mp[k]}).sort(function(a,b){return own[b].r.length-own[a].r.length});
 var h='<div class="card"><b>🙋 マイページ</b><div class="small" style="margin-top:4px">'+esc(OUR)+'の選手ごとの個人ページです。スタッツ・戦績・プロフィール・成長グラフを見られます。追加できるのは自チームの選手だけです。</div></div>';
 h+=ks.length?ks.map(function(k){return mpOne(k,own)}).join(""):'<div class="card small">まだマイページがありません。下から選手を追加してください。</div>';
 if(!ro){h+='<div class="card"><b>記録のある選手から追加</b>'+(cand.length?'<div class="ch" style="margin-top:6px">'+cand.map(function(k){return'<button onclick="mpAdd(\''+esc(k).replace(/'/g,"\\'")+'\')">＋ '+esc(own[k].n)+'（'+own[k].r.length+'試合）</button>'}).join("")+"</div>":'<div class="small">追加できる選手はいません（自チームの試合に出た選手が、ここに出ます）。</div>')+"</div>"+
  '<div class="card"><b>記録がない選手を新しく作る</b><div class="small" style="margin:4px 0">名前を入れて作成し、そのあとプロフィール（利き手・ポジション・学年・出身など）を入力します。</div><div class="row"><input id="mpnm" placeholder="選手の名前" style="flex:1"><button class="on" onclick="mpNew()">作成</button></div></div>'}
 return h}
var mpTB0=TABL;TABL=function(e){var l=mpTB0.apply(this,arguments);l.push(["🙋 マイページ",vMp,"mp"]);return l};

/* ---- 結果のみでも出る勝率推移 / 使い始めた日 前後比較 ---- */
function sdStr(){var c=db.pf&&db.pf["__cfg"];return c&&c.sd||""}
var sdCur=null;
function sdTs(k){k=k||sdCur;var c=k&&db.pf&&db.pf[k],s=c&&c.sd||sdStr();if(!s)return 0;var t=new Date(s+"T00:00:00").getTime();return t||0}
function sdSet(v){db.pf=db.pf||{};var c=db.pf["__cfg"]=db.pf["__cfg"]||{};if(v)c.sd=v;else delete c.sd;sv();rr()}
function sdSetP(k,v){var c=pfRaw(k);if(v)c.sd=v;else delete c.sd;sv();rr()}
function sdSetterP(k){var c=db.pf&&db.pf[k],s=c&&c.sd||"",g=sdStr();return'<div class="small" style="margin:6px 0" onclick="event.stopPropagation()"><b>📅 この選手の使い始めた日</b>'+(s?"":"（未設定→チーム共通"+(g?" "+g:"なし")+"を使用）")+'<div class="row" style="margin-top:3px" data-k="'+esc(k)+'"><input type="date" class="sdP" value="'+esc(s)+'" style="flex:1"><button class="on" onclick="sdSetP(this.parentNode.dataset.k,this.parentNode.querySelector(\'.sdP\').value)">設定</button>'+(s?'<button onclick="sdSetP(this.parentNode.dataset.k,\'\')">解除</button>':"")+"</div></div>"}
function sdRows(r){return r.slice().sort(function(x,y){return cmpM(x.m,y.m)}).map(function(q){var c=calc(q.m);return{d:mDate(q.m),q:q,win:c.over?(c.over==q.t+1?1:0):null}}).filter(function(x){return x.win!=null})}
function sdWL(a){var w=0;a.forEach(function(x){w+=x.win});return[w,a.length-w]}
function sdPct(a){return a.length?Math.round(a.filter(function(x){return x.win}).length/a.length*100)+"%":"-"}
function sdMonthly(rows){var o={},ks=[];rows.forEach(function(x){var d=new Date(x.d),k=d.getFullYear()+"/"+(d.getMonth()+1);if(!o[k]){o[k]=[0,0];ks.push(k)}o[k][x.win?0:1]++});
 return ks.length?'<div style="margin:6px 0">'+ks.map(function(k){var w=o[k][0],t=w+o[k][1],p=Math.round(w/t*100);return'<div style="display:flex;align-items:center;gap:6px;font-size:12px;margin:2px 0"><span style="width:58px">'+k+'</span><span style="flex:1;background:var(--bg);border-radius:4px;height:10px"><span style="display:block;width:'+p+'%;height:10px;background:var(--ac);border-radius:4px"></span></span><span style="width:96px;text-align:right">'+w+"勝"+(t-w)+"敗 "+p+"%</span></div>"}).join("")+"</div>":""}
function sdCmpH(rows,pn){var ts=sdTs();if(!ts)return'<div class="small" style="margin:6px 0">「使い始めた日」を設定すると、その前後で勝率を比べられます。</div>';
 var b=rows.filter(function(x){return x.d<ts}),a=rows.filter(function(x){return x.d>=ts});
 var pp=function(z){if(!pn)return"";var P=[];z.forEach(function(x){P=P.concat(persp(calc(x.q.m).pts,x.q.t))});if(!P.length)return"";var v=pm1(P,pn);return v.n>=8&&v["ポイント率"]!=null?Math.round(v["ポイント率"]*100)+"%":"-"};
 var col=function(t,z){var w=sdWL(z),pt=pp(z);return'<div style="flex:1;text-align:center;background:var(--bg);border-radius:8px;padding:6px"><div class="small">'+t+'</div><div style="font-size:20px;font-weight:700">'+sdPct(z)+'</div><div class="small">'+w[0]+"勝"+w[1]+"敗（"+z.length+"試合）"+(pt?"<br>ポイント率 "+pt:"")+"</div></div>"};
 var d="";if(a.length&&b.length){var df=Math.round((a.filter(function(x){return x.win}).length/a.length-b.filter(function(x){return x.win}).length/b.length)*100);d='<div style="text-align:center;font-size:13px;margin-top:4px;color:var(--'+(df>0?"g":df<0?"r":"sub")+')">'+(df>0?"↑ +":df<0?"↓ ":"→ ")+df+"pt"+(df>0?"（上昇）":df<0?"（下降）":"（変化なし）")+"</div>"}
 return'<div class="row" style="gap:6px;margin:6px 0">'+col("使い始め前（"+sdStr()+"より前）",b)+col("使い始め以降",a)+"</div>"+d}
function sdChart(rows){if(rows.length<2)return'<div class="small" style="margin:6px 0">勝率の推移：2試合以上の結果で表示されます</div>';
 var w=300,h=90,n=rows.length,cum=[],W=0;rows.forEach(function(x,i){W+=x.win;cum.push(W/(i+1))});
 var X=function(i){return 14+i/(n-1)*(w-28)},Y=function(v){return h-12-v*(h-26)},ts=sdTs(),mk="";
 if(ts){var j=-1;rows.forEach(function(x,i){if(j<0&&x.d>=ts)j=i});if(j>0){var mx=(X(j-1)+X(j))/2;mk='<line x1="'+mx.toFixed(1)+'" x2="'+mx.toFixed(1)+'" y1="4" y2="'+(h-8)+'" stroke="var(--r)" stroke-dasharray="3 3"/><text x="'+(mx+3).toFixed(1)+'" y="12" font-size="9" fill="var(--r)">使い始め</text>'}}
 return'<div style="margin:8px 0"><div style="font-size:13px"><b>累積勝率</b> <span class="small">（結果だけで算出）</span></div><svg viewBox="-34 0 334 '+h+'" style="width:100%;background:var(--bg);border-radius:8px"><line x1="14" x2="'+(w-14)+'" y1="'+Y(.5).toFixed(1)+'" y2="'+Y(.5).toFixed(1)+'" stroke="var(--sub)" stroke-dasharray="2 4"/><polyline points="'+cum.map(function(v,i){return X(i).toFixed(1)+","+Y(v).toFixed(1)}).join(" ")+'" fill="none" stroke="var(--ac)" stroke-width="2"/>'+cum.map(function(v,i){return'<circle cx="'+X(i).toFixed(1)+'" cy="'+Y(v).toFixed(1)+'" r="3" fill="var(--ac)"><title>'+esc(new Date(rows[i].d).toLocaleDateString("ja-JP")+" 累積"+Math.round(v*100)+"%")+"</title></circle>"}).join("")+mk+'<text x="-30" y="'+(Y(1)+3)+'" font-size="9" fill="var(--sub)">100%</text><text x="-30" y="'+(Y(.5)+3)+'" font-size="9" fill="var(--sub)">50%</text><text x="-30" y="'+(Y(0)+3)+'" font-size="9" fill="var(--sub)">0%</text><text x="'+(w-14)+'" y="'+(h-1)+'" font-size="9" text-anchor="end" fill="var(--tx)">最新 '+Math.round(cum[n-1]*100)+"%</text></svg></div>"}
function sdBlock(rows,pn,title){if(!rows.length)return"";return'<div onclick="event.stopPropagation()"><h3>'+title+'</h3><div class="small">対戦結果だけで出せる成績です（詳細入力がなくても表示）。</div>'+sdChart(rows)+sdMonthly(rows)+'<b style="font-size:13px">📅 使い始めた日での比較</b>'+sdCmpH(rows,pn)+"</div>"}
function sdSetter(){var s=sdStr();return'<div class="card" onclick="event.stopPropagation()"><b>📅 このデータを使い始めた日</b><div class="small" style="margin:3px 0">スグライブで記録を取り始めた日を入れると、その前後で成績を比べ、各グラフにも線が入ります。</div><div class="row"><input type="date" id="sdIn" value="'+esc(s)+'" style="flex:1"><button class="on" onclick="sdSet(document.getElementById(\'sdIn\').value)">設定</button>'+(s?'<button onclick="sdSet(\'\')">解除</button>':"")+"</div></div>"}
/* 選手詳細: 結果のみの推移＋前後比較 */
var sdPd0=plDetail;plDetail=function(k,l){sdCur=k;var h;try{h=sdPd0.apply(this,arguments);if(!h||(typeof SHARE!="undefined"&&SHARE))return h;var p=plist(l||L())[k];if(!p)return h;var blk=sdSetterP(k)+sdBlock(sdRows(p.r),p.n,"📈 勝率の推移・使い始め前後");return/<\/div>$/.test(h)?h.replace(/<\/div>$/,blk+"</div>"):h+blk}catch(e){return h}finally{sdCur=null}};
/* 選手一覧: 勝率と前後の勝率 */
var sdPh0=plHtml;plHtml=function(){var h=sdPh0.apply(this,arguments);try{var t=document.createElement("div");t.innerHTML=h;var o=plist(L());
 [].forEach.call(t.querySelectorAll(".card[data-k]"),function(c){var p=o[c.getAttribute("data-k")];if(!p)return;var rows=sdRows(p.r);if(!rows.length)return;var s="勝率 "+sdPct(rows),ts=sdTs(c.getAttribute("data-k"));
  if(ts){var b=rows.filter(function(x){return x.d<ts}),a=rows.filter(function(x){return x.d>=ts});s+="　使い始め前 "+sdPct(b)+"（"+b.length+"）→ 以降 "+sdPct(a)+"（"+a.length+"）"}
  var sm2=c.querySelector(".small");if(sm2)sm2.insertAdjacentHTML("afterend",'<div class="small" style="color:var(--ac)">'+s+"</div>")});return t.innerHTML}catch(e){return h}};
/* スタッツ: チーム全体の結果のみ推移 */
var sdVs0=vStat;vStat=function(){var h=sdVs0.apply(this,arguments);if(typeof SHARE!="undefined"&&SHARE)return h;try{var rows=[];L().forEach(function(m){[0,1].forEach(function(t){if((t?m.sb:SA(m))!=OUR)return;var c=calc(m);if(c.over)rows.push({m:m,t:t})})});var rs=sdRows(rows);return sdSetter()+(rs.length?'<div class="card">'+sdBlock(rs,null,"📈 "+esc(OUR)+" 勝率の推移")+"</div>":"")+h}catch(e){return h}};
/* 全グラフに使い始めの線 */
var sdSp0=spark;spark=function(t,a){var h=sdSp0.apply(this,arguments);var ts=sdTs();if(!ts||!a||a.length<2)return h;var j=-1;a.forEach(function(x,i){if(j<0&&x.d>=ts)j=i});if(j<1)return h;var n=a.length,x=14+((j-1)+j)/2/(n-1)*272;
 return h.replace("</svg>",'<line x1="'+x.toFixed(1)+'" x2="'+x.toFixed(1)+'" y1="2" y2="84" stroke="var(--r)" stroke-dasharray="3 3"/><text x="'+(x+3).toFixed(1)+'" y="20" font-size="8" fill="var(--r)">使い始め</text></svg>')};

/* ---- 結果のみ・簡易入力(採点票)でも棄権(R)ボタン ---- */
function rqSet(id,i){var m=db.ms.find(function(x){return x.id==id});if(!m||(CTX&&CTX.ro))return;if(cf!=id+"q"+i){cf=id+"q"+i;render();return}cf=null;m.rt=i;m.e=Date.now();sv();render()}
function rqClr(id){var m=db.ms.find(function(x){return x.id==id});if(!m)return;m.rt=null;if(!m.ro&&typeof fixEnd=="function")fixEnd(m);sv();render()}
function rqRow(m){if(m.rt===0||m.rt===1)return'<div class="card"><b>🏳 '+esc((m.rt==0?m.a:m.b).filter(Boolean).join("・"))+' 棄権（R）</b> <button style="padding:6px 10px" onclick="rqClr(\''+m.id+'\')">棄権を取り消す</button></div>';
 var b=function(i){return'<button style="padding:7px 9px;font-size:13px" onclick="rqSet(\''+m.id+"',"+i+')">'+(cf==m.id+"q"+i?"もう一度で棄権確定":"🏳 "+(i?"B":"A")+"側 棄権(R)")+"</button>"};return'<div class="row" style="flex-wrap:wrap;margin:6px 0;gap:5px">'+b(0)+b(1)+"</div>"}
var rqMb0=mbar;mbar=function(m){var h=rqMb0.apply(this,arguments);if(m&&(m.ro||m.sm)&&!(CTX&&CTX.ro)){return h+rqRow(m)}return h};
var rqSh0=shSheet;shSheet=function(m){var h=rqSh0.apply(this,arguments);return m&&!shRo()?h+rqRow(m):h};

/* ---- グラフの拡大縮小・スライド／イベント日付の表示 ---- */
(function(){var st=document.createElement("style");st.textContent="svg.zm{touch-action:pan-y;cursor:grab}";document.head.appendChild(st)})();
function zmWrap(h){if(h.indexOf("<svg ")<0)return h;return h.replace("<svg ",'<div style="position:relative"><svg class="zm" ').replace("</svg>",'</svg><div style="position:absolute;right:4px;top:4px;display:flex;gap:3px"><button type="button" style="padding:1px 8px;font-size:14px;min-width:0;opacity:.85" onclick="event.stopPropagation();zmBtn(this,1.6)">＋</button><button type="button" style="padding:1px 8px;font-size:14px;min-width:0;opacity:.85" onclick="event.stopPropagation();zmBtn(this,0.625)">－</button><button type="button" style="padding:1px 8px;font-size:12px;min-width:0;opacity:.85" onclick="event.stopPropagation();zmBtn(this,0)">↺</button></div></div>')}
var zmP={};
function zmVb(s){return s.getAttribute("viewBox").split(" ").map(Number)}
function zmSet(s,x,y,w){if(!s._o)s._o=zmVb(s);var O=s._o;w=Math.min(O[2],Math.max(O[2]/8,w));var h=w*O[3]/O[2];x=Math.min(O[0]+O[2]-w,Math.max(O[0],x));y=Math.min(O[1]+O[3]-h,Math.max(O[1],y));s.setAttribute("viewBox",[x,y,w,h].map(function(r){return r.toFixed(1)}).join(" "))}
function zmZoom(s,f,cx,cy){var v=zmVb(s),w=v[2]/f;zmSet(s,cx-(cx-v[0])/f*(v[2]/w*1/(v[2]/w)),cy-(cy-v[1])/f,w)}
function zmPt(s,x,y){var r=s.getBoundingClientRect(),v=zmVb(s);return[v[0]+(x-r.left)/r.width*v[2],v[1]+(y-r.top)/r.height*v[3]]}
function zmBtn(b,f){var s=b.parentNode.parentNode.querySelector("svg.zm");if(!s)return;if(!s._o)s._o=zmVb(s);var O=s._o;if(!f){s.setAttribute("viewBox",O.join(" "));return}var v=zmVb(s);zmZoom(s,f,v[0]+v[2]/2,v[1]+v[3]/2)}
document.addEventListener("pointerdown",function(e){var s=e.target.closest&&e.target.closest("svg.zm");if(!s)return;zmP[e.pointerId]={s:s,x:e.clientX,y:e.clientY};try{s.setPointerCapture(e.pointerId)}catch(x){}});
document.addEventListener("pointermove",function(e){var p=zmP[e.pointerId];if(!p)return;var s=p.s,ids=Object.keys(zmP).filter(function(k){return zmP[k].s==s});
 if(ids.length>=2){var a=zmP[ids[0]],b=zmP[ids[1]],d0=Math.hypot(a.x-b.x,a.y-b.y);zmP[e.pointerId].x=e.clientX;zmP[e.pointerId].y=e.clientY;var d1=Math.hypot(a.x-b.x,a.y-b.y);if(d0>5&&d1>5){var c=zmPt(s,(a.x+b.x)/2,(a.y+b.y)/2);zmZoom(s,d1/d0,c[0],c[1])}e.preventDefault();return}
 var r=s.getBoundingClientRect(),v=zmVb(s),dx=(e.clientX-p.x)/r.width*v[2],dy=(e.clientY-p.y)/r.height*v[3];p.x=e.clientX;p.y=e.clientY;zmSet(s,v[0]-dx,v[1]-dy,v[2])});
function zmUp(e){delete zmP[e.pointerId]}
document.addEventListener("pointerup",zmUp);document.addEventListener("pointercancel",zmUp);
document.addEventListener("wheel",function(e){var s=e.target.closest&&e.target.closest("svg.zm");if(!s||!(e.ctrlKey||e.metaKey||e.shiftKey))return;e.preventDefault();var c=zmPt(s,e.clientX,e.clientY);zmZoom(s,e.deltaY<0?1.2:1/1.2,c[0],c[1])},{passive:false});
document.addEventListener("dblclick",function(e){var s=e.target.closest&&e.target.closest("svg.zm");if(!s||!s._o)return;s.setAttribute("viewBox",s._o.join(" "))});
/* spark: イベントの区切り線と日付 + ズーム */
var zmSp0=spark;spark=function(t,a){var h=zmSp0.apply(this,arguments);if(!a||a.length<2||h.indexOf("<svg ")<0)return h;var n=a.length,X=function(i){return 14+i/(n-1)*272},ln="",lb="",lx=-99;
 a.forEach(function(x,i){if(i&&x.d==a[i-1].d)return;var xx=X(i);ln+='<line x1="'+xx.toFixed(1)+'" x2="'+xx.toFixed(1)+'" y1="0" y2="84" stroke="var(--sub)" stroke-opacity=".25"/>';
  if(n>14&&xx-lx>=24&&xx>40&&xx<274){lx=xx;var d=new Date(x.d);lb+='<text transform="rotate(-40 '+xx.toFixed(1)+' 88)" x="'+xx.toFixed(1)+'" y="88" font-size="8" text-anchor="end" fill="var(--sub)">'+(d.getMonth()+1)+"/"+d.getDate()+"</text>"}});
 h=h.replace("</svg>",ln+lb+"</svg>");return zmWrap(h)};
/* sdChart: イベント日付ラベル + ズーム */
var zmSc0=sdChart;sdChart=function(rows){var h=zmSc0.apply(this,arguments);if(!rows||rows.length<2||h.indexOf("<svg ")<0)return h;var n=rows.length,X=function(i){return 14+i/(n-1)*272},ln="",lb="",lx=-99;
 rows.forEach(function(x,i){if(i&&x.d==rows[i-1].d)return;var xx=X(i),d=new Date(x.d),ev=db.ev.find(function(z){return z.id==x.q.m.ev});ln+='<line x1="'+xx.toFixed(1)+'" x2="'+xx.toFixed(1)+'" y1="0" y2="78" stroke="var(--sub)" stroke-opacity=".25"/>';
  if(xx-lx>=20){lx=xx;lb+='<text transform="rotate(-40 '+xx.toFixed(1)+' 92)" x="'+xx.toFixed(1)+'" y="92" font-size="8" text-anchor="end" fill="var(--sub)">'+esc((d.getMonth()+1)+"/"+d.getDate()+(ev?" "+String(ev.name).slice(0,8):""))+"</text>"}});
 h=h.replace(/viewBox="-34 0 334 90"/,'viewBox="-34 0 334 150"').replace("</svg>",ln+lb+"</svg>");return zmWrap(h)};

/* ---- 団体戦メンバー登録（オーダー不明でも選手詳細に団体戦の結果を出す） ---- */
function tmRos(id){var r=null;tzMembers(id).forEach(function(m){if(!r&&m.tz.mem)r=m.tz});return r?{s:r.ms||OUR,n:r.mem||[]}:null}
function tmSave(id,str){if(CTX&&CTX.ro)return;var ms=tzMembers(id);if(!ms.length)return;var T=tzMeta(ms),sch=T.mine?OUR:T.sa,seen={},names=String(str||"").split(/[、,，\s　\n]+/).map(function(x){return x.trim()}).filter(function(x){if(!x||seen[x])return false;seen[x]=1;return true});
 ms.forEach(function(m){if(names.length){m.tz.mem=names;m.tz.ms=sch}else{delete m.tz.mem;delete m.tz.ms}});sv();render()}
function tmCard(id){var ms=tzMembers(id);if(!ms.length)return"";var T=tzMeta(ms),sch=T.mine?OUR:T.sa,r=tmRos(id),nm=r?r.n:[],pool=[];try{pool=cdPPool(sch)}catch(e){}
 return'<div class="card"><b>👥 メンバー登録</b> <span class="small">'+esc(sch)+'</span><div class="small" style="margin:3px 0">オーダーが分からなくても、出場メンバーを入れると、この団体戦の結果が各選手の詳細に出ます。名前は「、」か空白で区切ってください。</div>'+
  '<datalist id="tmdl">'+pool.map(function(p){return'<option value="'+esc(p.n)+'">'}).join("")+'</datalist>'+
  '<input id="tmin" list="tmdl" placeholder="例: 山田、佐藤、鈴木" value="'+esc(nm.join("、"))+'" style="width:100%">'+
  '<div class="row" style="margin-top:6px"><button class="on" onclick="tmSave(\''+id+'\',document.getElementById(\'tmin\').value)">登録</button></div></div>'}
var tmPg0=tzPage;tzPage=function(id){var h=tmPg0.apply(this,arguments);return h?h+tmCard(id):h};
/* 結果だけで記録するフォームにもメンバー欄 */
var tmTf0=trForm;trForm=function(){var h=tmTf0.apply(this,arguments);return h.replace("<h3>性別</h3>","<h3>出場メンバー（任意・オーダー不明でOK）</h3>"+inp("tzmem","例: 山田、佐藤、鈴木（自チーム側）")+"<h3>性別</h3>")};
var tmTg0=trGo;trGo=function(){var mem=String(fm.tzmem||"");var r=tmTg0.apply(this,arguments);if(mem&&tzv)tmSave(tzv,mem);return r};
/* 選手の団体戦結果 */
function tmRows(p){var ids={},out=[];db.ms.filter(GF).forEach(function(m){if(m.tz)ids[m.tz.id]=1});
 Object.keys(ids).forEach(function(id){var ms=tzMembers(id),S=tzState(id);if(!S||!S.decided&&!S.finished)return;var T=S.T,ro=tmRos(id),inR=ro&&trSame(ro.s,p.s)&&ro.n.indexOf(p.n)>=0,
  played=ms.some(function(m){return[[m.a,SA(m)],[m.b,m.sb]].some(function(z){return z[0].indexOf(p.n)>=0&&trSame(z[1],p.s)})});if(!inR&&!played)return;
  var left=trSame(T.sa,p.s)||!trSame(T.sb,p.s),my=left?S.wA:S.wB,op=left?S.wB:S.wA,win=S.winner==(left?1:2);
  out.push({id:id,d:mDate(ms[0]),ev:(db.ev.find(function(z){return z.id==ms[0].ev})||{}).name||"",opp:left?T.sb:T.sa,rd:[T.st,T.rd].filter(Boolean).join(" "),my:my,op:op,win:win,ord:!!played})});
 return out.sort(function(a,b){return b.d-a.d})}
function tmBlock(p){var r=tmRows(p);if(!r.length)return"";var w=r.filter(function(x){return x.win}).length;
 return'<div onclick="event.stopPropagation()"><h3>🤝 団体戦の結果 <span class="small">'+w+"勝"+(r.length-w)+"敗（チームの勝敗）</span></h3>"+r.map(function(x){return'<div style="display:flex;justify-content:space-between;gap:6px;font-size:13px;padding:5px 0;border-bottom:1px solid var(--bg)"><span>'+esc(new Date(x.d).toLocaleDateString("ja-JP",{month:"numeric",day:"numeric"}))+" "+esc(x.ev)+" vs "+esc(x.opp)+(x.rd?'<span class="small"> '+esc(x.rd)+"</span>":"")+'</span><b style="white-space:nowrap;color:var(--'+(x.win?"g":"r")+')">'+(x.win?"勝 ":"負 ")+x.my+"-"+x.op+"</b></div>"}).join("")+'<div class="small">個人の勝敗はオーダー入力のある対戦だけ集計されます。</div></div>'}
var tmPd0=plDetail;plDetail=function(k,l){var h=tmPd0.apply(this,arguments);if(!h||(typeof SHARE!="undefined"&&SHARE))return h;try{var p=plist(l||L())[k];if(!p)return h;var b=tmBlock(p);return!b?h:/<\/div>$/.test(h)?h.replace(/<\/div>$/,b+"</div>"):h+b}catch(e){return h}};
/* メンバー登録した選手を、記録がなくても一覧に出す */
var tmPl0=plist;plist=function(l){var o=tmPl0.apply(this,arguments);try{var seen={};l.forEach(function(m){if(!m.tz||seen[m.tz.id])return;seen[m.tz.id]=1;var r=tmRos(m.tz.id);if(!r)return;r.n.forEach(function(n){var k=AL(r.s+"|"+n);if(!o[k])o[k]={k:k,n:n,s:k.slice(0,k.indexOf("|")),r:[],old:[]}})})}catch(e){}return o};
/* 一覧カードに団体戦の勝敗 */
var tmPh0=plHtml;plHtml=function(){var h=tmPh0.apply(this,arguments);try{var t=document.createElement("div");t.innerHTML=h;var o=plist(L());[].forEach.call(t.querySelectorAll(".card[data-k]"),function(c){var p=o[c.getAttribute("data-k")];if(!p)return;var r=tmRows(p);if(!r.length)return;var w=r.filter(function(x){return x.win}).length,sm2=c.querySelector(".small");if(sm2)sm2.insertAdjacentHTML("afterend",'<div class="small">🤝 団体戦 '+r.length+"試合 "+w+"勝"+(r.length-w)+"敗</div>")});return t.innerHTML}catch(e){return h}};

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
function trL(){var e=EVC();if(!e||!e.tn||!e.tn.ls.length)return null;return e.tn.ls[Math.min(e.tn.i||0,e.tn.ls.length-1)]}
function trAdd(){var e=EVC(),G=trG(e);G.ls.push({nm:"トーナメント"+(G.ls.length+1),kind:"ペア",n:8,c:2,m:0,ent:[],res:{}});G.i=G.ls.length-1;trS=null;sv();render()}
function trTab(i){trG(EVC()).i=i;trS=null;render()}
function trDelL(){var e=EVC(),G=trG(e);if(!confirm("このトーナメント表を削除しますか？"))return;G.ls.splice(G.i,1);G.i=0;trS=null;sv();render()}
function trSet(k,v){var L=trL();if(!L)return;if(k=="n"){v=Math.round(+v);if(!(v>=2))v=2;if(v>128)v=128}if(k=="c"||k=="m"){v=Math.max(0,Math.min(4,Math.round(+v)||0))}L[k]=v;if(k=="n"||k=="c"||k=="m"){L.res={};trS=null}sv();render()}
function trEnt(v){var L=trL();if(!L)return;L.ent=String(v).split(/\n/).map(function(s){return s.trim()}).filter(Boolean);if(L.ent.length>=2&&L.ent.length!=L.n){L.n=Math.min(128,L.ent.length);L.res={}}sv();render()}
function trP2(n){var P=2;while(P<n)P*=2;return P}
function trRev(a,k){var b=Math.round(Math.log(k)/Math.LN2),r=0,i;for(i=0;i<b;i++){r=(r<<1)|((a>>i)&1)}return r}
function trSlots(L){var n=Math.max(2,L.n|0),P=trP2(n),B=P-n,sl=[],i;for(i=0;i<P;i++)sl.push(0);
 var cor=[0,P-1,P/2-1,P/2],mid=[P/4,3*P/4-1,P/4-1,3*P/4],seeds=[],used={};
 if(P>=4){for(i=0;i<Math.min(4,L.c|0);i++)seeds.push(cor[i]);for(i=0;i<Math.min(4,L.m|0);i++)seeds.push(mid[i])}else if(L.c)seeds.push(0);
 seeds.forEach(function(p){var q=p^1;if(B>0&&!used[p]&&!used[q]){sl[q]=-1;used[p]=used[q]=1;B--}});
 if(B>0){var k=P/2,ord=[];for(i=0;i<k;i++)ord.push(i);ord.sort(function(a,b){return trRev(a,k)-trRev(b,k)});ord.forEach(function(q){if(B<=0)return;var a=q*2,b=a+1;if(used[a]||used[b])return;sl[(q%2)?a:b]=-1;used[a]=used[b]=1;B--})}
 var ix=0;sl=sl.map(function(v,i){return v===-1?-1:ix++});
 var seed={};seeds.forEach(function(p){if(sl[p]>=0&&sl[p^1]===-1)seed[sl[p]]=(L.c>0&&cor.indexOf(p)>=0&&cor.indexOf(p)<(L.c|0))?"角":"中"});
 return{sl:sl,seed:seed,P:P}}
function trCalc(e,L){var S=trSlots(L),P=S.P,R=Math.round(Math.log(P)/Math.LN2),nm=function(i){return L.ent[i]||((L.kind||"ペア")+(i+1))},lv=[],cur=S.sl.map(function(v){return v}),r,k,no=0;
 for(r=0;r<R;r++){var row=[],nx=[];for(k=0;k<cur.length/2;k++){var A=cur[2*k],B=cur[2*k+1],o={a:A,b:B,w:null,sa:null,sb:null,src:"",no:0},key=r+"-"+k;
   if(A===-1&&B!==-1){o.w=1;o.auto=1}else if(B===-1&&A!==-1){o.w=0;o.auto=1}
   else if(A!=null&&B!=null&&A>=0&&B>=0){o.no=++no;var mr=L.res&&L.res[key];if(mr){o.w=mr.w;o.sa=mr.a;o.sb=mr.b;o.src="手入力"}else{var f=trFind(e,nm(A),nm(B));if(f&&f.w!=null){o.w=f.w;o.sa=f.a;o.sb=f.b;o.src=f.src}}}
   nx.push(o.w==0?A:o.w==1?B:null);row.push(o)}lv.push(row);cur=nx}
 return{S:S,P:P,R:R,lv:lv,nm:nm,champ:cur[0]}}
function trSel(r,k){trS=(trS&&trS.r==r&&trS.k==k)?null:{r:r,k:k,v:[null,null]};if(trS){var C=trCalc(EVC(),trL()),o=C.lv[r][k];if(o.sa!=null)trS.v=[o.sa,o.sb]}render()}
function trV(i,n){if(trS){trS.v[i]=n;render()}}
function trClrDown(L,r,k){var R=Math.round(Math.log(trP2(L.n))/Math.LN2),q=k>>1,x;for(x=r+1;x<R;x++){delete L.res[x+"-"+q];q>>=1}}
function trPut(w){var L=trL(),s=trS;if(!L||!s)return;var a=s.v[0],b=s.v[1];if(w==null){if(a==null||b==null||a==b)return;w=a>b?0:1}L.res[s.r+"-"+s.k]={w:w,a:a,b:b};trClrDown(L,s.r,s.k);trS=null;sv();render()}
function trDel(){var L=trL(),s=trS;if(!L||!s)return;delete L.res[s.r+"-"+s.k];trClrDown(L,s.r,s.k);trS=null;sv();render()}
function trSvg(L,C){var P=C.P,R=C.R,SH=22,NW=150,CW=46,TOP=18,H=TOP+P/2*SH+10,X0=NW,J=function(r){return NW+(r+1)*CW},xm=NW+(R-1)*CW+44,TW=xm*2,RED="#d9605a",GR="#9aa0a6",h="",ys=[],i,r,k;
 var fx=function(h_,x){return h_?TW-x:x},half=function(i){return i<P/2?0:1},sy=function(i){return TOP+(i%(P/2))*SH+SH/2};
 var yOf=[],names="";
 // level0 y
 var y0=[];for(i=0;i<P;i++)y0.push(sy(i));
 var yl=[];yl.push(function(){var a=[];for(var q=0;q<P/2;q++)a.push((y0[2*q]+y0[2*q+1])/2);return a}());
 for(r=1;r<R;r++){var pv=yl[r-1],a=[];for(k=0;k<pv.length/2;k++)a.push((pv[2*k]+pv[2*k+1])/2);yl.push(a)}
 var T=function(x,y,t,o){return'<text x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" font-size="'+(o.f||10)+'" fill="'+(o.c||"currentColor")+'"'+(o.b?' font-weight="700"':"")+' text-anchor="'+(o.a||"start")+'">'+esc(t)+"</text>"},Ln=function(x1,y1,x2,y2,red){return'<line x1="'+x1.toFixed(1)+'" y1="'+y1.toFixed(1)+'" x2="'+x2.toFixed(1)+'" y2="'+y2.toFixed(1)+'" stroke="'+(red?RED:GR)+'" stroke-width="'+(red?2.2:1.2)+'"/>'};
 var seedOf=C.S.seed;
 // slot lines + names
 for(i=0;i<P;i++){var hh=half(i),v=C.S.sl[i],y=y0[i],adv=false,m0=C.lv[0][i>>1];adv=m0.w!=null&&m0.w==(i&1);
  var xe=R==1?xm:J(0);
  h+=Ln(fx(hh,0),y,fx(hh,xe),y,adv);
  if(v===-1)h+=T(fx(hh,4),y-3,"BYE",{c:GR,a:hh?"end":"start",f:9});
  else h+=T(fx(hh,4),y-3,(seedOf[v]?"◆":"")+(v+1)+" "+C.nm(v).slice(0,16),{a:hh?"end":"start",b:adv,c:adv?RED:null,f:10})}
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
   var wa=o.w==0,wb=o.w==1,ifr=r==0?0:J(r-1);
   // feeder lines from previous joint (or slot end) to this joint
   h+=Ln(rx(jx),ya,rx(jx),ym,wa)+Ln(rx(jx),yb,rx(jx),ym,wb);
   // output stub
   var nx=(r+1==R-1)?xm:J(r+1);h+=Ln(rx(jx),ym,rx(nx),ym,o.w!=null);
   if(o.sa!=null){h+=T(rx(jx)+(hh?10:-10),ya-3,String(o.sa),{a:hh?"start":"end",c:wa?RED:null,b:wa,f:10})+T(rx(jx)+(hh?10:-10),yb-3,String(o.sb),{a:hh?"start":"end",c:wb?RED:null,b:wb,f:10})}
   if(o.no||o.auto!==1){var sel=trS&&trS.r==r&&trS.k==k;if(o.no)h+='<circle cx="'+rx(jx).toFixed(1)+'" cy="'+ym.toFixed(1)+'" r="8" fill="'+(sel?"#f2c14e":"#fff")+'" stroke="'+(o.w!=null?RED:GR)+'" stroke-width="1.4" onclick="trSel('+r+","+k+')" style="cursor:pointer"/>'+T(rx(jx),ym+3.2,String(o.no),{a:"middle",f:8.5,c:"#333"})}
  }}
 return'<div style="overflow:auto;background:var(--card,#fff);border-radius:12px;border:1px solid #8884"><svg viewBox="0 0 '+TW+" "+H+'" width="'+TW+'" height="'+H+'" style="display:block;min-width:'+TW+'px">'+h+"</svg></div>"}

var trShI=0;
function trSheetEnds(L,C){var N=Math.max(1,Math.min(8,(L.sh&&L.sh.length+1)||1));if(N<2)return[];var e=[],i;for(i=0;i<N-1;i++){var v=L.sh&&L.sh[i];if(!(v>=1))v=Math.round(L.n*(i+1)/N);e.push(Math.max(1,Math.min(L.n-1,v)))}
 for(i=1;i<e.length;i++)if(e[i]<=e[i-1])e[i]=Math.min(L.n-1,e[i-1]+1);return e}
function trSetSheets(n){var L=trL();if(!L)return;n=Math.max(1,Math.min(8,Math.round(+n)||1));if(n<2){delete L.sh}else{var e=[],i;for(i=1;i<n;i++)e.push(Math.round(L.n*i/n));L.sh=e}trShI=0;trS=null;sv();render()}
function trSetEnd(i,v){var L=trL();if(!L||!L.sh)return;L.sh[i]=Math.round(+v)||1;trShI=Math.min(trShI,L.sh.length);trS=null;sv();render()}
function trSheetList(L,C){var ends=trSheetEnds(L,C);if(!ends.length)return[];var P=C.P,sl=C.S.sl,out=[],start=0,k;
 for(k=0;k<=ends.length;k++){var end;if(k==ends.length)end=P-1;else{end=sl.indexOf(ends[k]-1);if(end<0)end=start}while(end+1<P&&sl[end+1]===-1&&k<ends.length)end++;if(end<start)end=start;
  var n1=-1,n2=-1,i;for(i=start;i<=end;i++)if(sl[i]>=0){if(n1<0)n1=sl[i]+1;n2=sl[i]+1}
  out.push({s:start,e:end,from:n1,to:n2});start=end+1}
 return out}
function trUnits(sh){var u=[],s=sh.s,t;while(s<=sh.e){t=0;while((s%Math.pow(2,t+1)==0)&&(s+Math.pow(2,t+1)-1<=sh.e))t++;u.push({t:t,s:s,sh:sh.i});s+=Math.pow(2,t)}return u}
function trBlock(L,C,leaves,mset,ttl){var SH=22,NW=150,CW=46,TOP=18,J=function(r){return NW+(r+1)*CW},RED="#d9605a",GR="#9aa0a6",h="",kids=function(r,k){return r==0?[[-1,2*k],[-1,2*k+1]]:[[r-1,2*k],[r-1,2*k+1]]},key=function(r,k){return r+":"+k};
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
  if(q.r<0){var v=C.S.sl[q.k];if(v===-1){bye=true}else{lab=(v+1)+" "+C.nm(v).slice(0,16);if(C.S.seed[v])lab="◆"+lab}var m0=C.lv[0][q.k>>1];adv=m0.w!=null&&m0.w==(q.k&1)}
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
 h+='<div class="card"><label>名前（例: 男子ダブルス）</label><input value="'+esc(L.nm)+'" onchange="trSet(\'nm\',this.value)"><div class="ch"><button class="'+(L.kind!="団体"?"on":"")+'" onclick="trSet(\'kind\',\'ペア\')">ペア</button><button class="'+(L.kind=="団体"?"on":"")+'" onclick="trSet(\'kind\',\'団体\')">団体（チーム）</button></div><h3>出場数（'+(L.kind=="団体"?"チーム数":"ペア数")+')</h3>'+trNum("trSet.bind(null,'n')",L.n,2,128)+'<div class="small">'+C.P+"枠・不戦勝（BYE）"+by+'</div><h3>角シードの数（四隅）</h3><div class="ch">'+[0,1,2,3,4].map(function(v){return'<button class="'+((L.c|0)==v?"on":"")+'" onclick="trSet(\'c\','+v+')">'+v+"</button>"}).join("")+'</div><h3>中シードの数（各ブロックの中央）</h3><div class="ch">'+[0,1,2,3,4].map(function(v){return'<button class="'+((L.m|0)==v?"on":"")+'" onclick="trSet(\'m\','+v+')">'+v+"</button>"}).join("")+'</div><div class="small">シードの相手が不戦勝（BYE）になります。BYEが余る場合は、ほかの枠にばらして入ります。</div><h3>トーナメント表の枚数</h3>'+trNum("trSetSheets",(L.sh?L.sh.length+1:1),1,8)+(L.sh?'<div class="small">各シートの最後のエントリー番号（最後のシートは最後まで）</div>'+L.sh.map(function(v,i){return'<div class="row" style="align-items:center;margin:3px 0"><span style="min-width:6em">'+(i+1)+'枚目は</span><input type="number" inputmode="numeric" value="'+v+'" style="width:5em;text-align:center" onchange="trSetEnd('+i+',this.value)"><span>番まで</span></div>'}).join(""):"")+'<h3>出場者（1行に1つ・組み合わせ表の上から順、BYEは除く）</h3><textarea rows="6" style="width:100%" placeholder="例:\n川崎康平/黒坂卓矢 日本体育大学\n内本隆文/上松俊貴 NTT西日本" onchange="trEnt(this.value)">'+esc((L.ent||[]).join("\n"))+'</textarea><div class="small">行数に合わせて出場数が変わります。名前が進行表と同じなら、結果が自動で入ります。</div><div class="row" style="margin-top:6px"><button onclick="trDelL()">🗑 このトーナメントを削除</button></div></div>';
 if(L.sh&&L.sh.length){var SHL=trSheetList(L,C);h+='<div class="ch" style="margin-top:8px">'+SHL.map(function(z,i){return'<button class="'+(trShI==i?"on":"")+'" onclick="trShI='+i+';trS=null;render()">'+(i+1)+"枚目"+(z.from>0?" ("+z.from+"〜"+z.to+")":"")+"</button>"}).join("")+'<button class="'+(trShI>=SHL.length?"on":"")+'" onclick="trShI='+SHL.length+';trS=null;render()">上位ブロック</button></div>'+trSheetSvg(L,C)}else h+=trSvg(L,C);
 if(C.champ!=null)h+='<div class="card" style="margin-top:8px"><b>🏆 優勝: '+esc(C.nm(C.champ))+"</b></div>";
 if(trS){var o=C.lv[trS.r]&&C.lv[trS.r][trS.k];if(o&&o.a>=0&&o.b>=0){var v=trS.v,nm=[0,1,2,3,4,5,6,7,8,9];
  h+='<div class="card" style="border:2px solid var(--ac);margin-top:8px"><b>第'+o.no+"試合</b>"+(o.src?' <span class="small">（'+esc(o.src)+"の結果）</span>":"")+'<h3 style="color:var(--a)">'+esc(C.nm(o.a))+"</h3><div class=\"ch\">"+nm.map(function(k){return lgBtn(v[0]===k,k,"trV(0,"+k+")")}).join("")+'</div><h3 style="color:var(--b)">'+esc(C.nm(o.b))+'</h3><div class="ch">'+nm.map(function(k){return lgBtn(v[1]===k,k,"trV(1,"+k+")")}).join("")+'</div><div class="row" style="margin-top:8px;flex-wrap:wrap"><button class="blk" onclick="trPut()" style="'+(v[0]!=null&&v[1]!=null&&v[0]!=v[1]?"":"opacity:.4")+'">ゲーム数で決定</button><button onclick="trPut(0)">'+esc(C.nm(o.a))+'の勝ち</button><button onclick="trPut(1)">'+esc(C.nm(o.b))+'の勝ち</button><button onclick="trDel()">結果を消す</button><button onclick="trS=null;render()">閉じる</button></div></div>'}}
 return h}
var trDr0=vDr;vDr=function(){var e=EVC();return trUI()+(e&&mlList(e).length?'<h3 style="margin:14px 2px 4px">回戦ごとの一覧（記録した試合）</h3>'+trDr0.apply(this,arguments):"")};

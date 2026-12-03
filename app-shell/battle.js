/* ---- 勝ち抜き戦（先に各ペア1対戦ずつ→勝ち残りで次の巡へ）／団体戦のチーム結果だけの記録 ---- */

/* 勝ち抜き戦: 1巡目は各ペアが1対戦ずつ。2巡目以降は、勝ち残ったペアが「1巡目に入った順」に並んで対戦する。
   どちらかのチームのペアがいなくなった（相手が全勝した）時点で終了。 */
function tzWnPlan(S){var T=S.T,nA=S.nA,nB=S.nB,aA=[],aB=[],i,k=0,rounds=[],next=null,rd=0,ms=S.ms;
 for(i=0;i<nA;i++)aA.push(i);for(i=0;i<nB;i++)aB.push(i);
 while(aA.length&&aB.length&&!next){rd++;var n=Math.min(aA.length,aB.length),lostA={},lostB={},j;
  for(j=0;j<n;j++){var m=ms[k],ia=aA[j],ib=aB[j];rounds[k]=rd;
   if(m&&tzSideWin(m,T)){var w=tzSideWin(m,T);if(w==1)lostB[ib]=1;else lostA[ia]=1}
   else{next={ia:ia,ib:ib,i:k,round:rd,live:!!m};break}
   k++}
  if(next)break;
  aA=aA.filter(function(x){return!lostA[x]});aB=aB.filter(function(x){return!lostB[x]})}
 return{next:next,rounds:rounds,aliveA:aA,aliveB:aB,round:rd}}
var bt_SN0=tzSlotNames;tzSlotNames=function(S,i){if(!S.F.wn)return bt_SN0.apply(this,arguments);
 var T=S.T,p=tzWnPlan(S),n=p.next;if(!n)return{a:[],b:[]};return{a:T.pa[n.ia]||[],b:T.pb[n.ib]||[]}};
var bt_Row0=tzRow;tzRow=function(S,s){var h=bt_Row0.apply(this,arguments);if(!S.F.wn)return h;var p=S._wp||(S._wp=tzWnPlan(S)),r=p.rounds[s.i]||(p.next&&p.next.i==s.i?p.next.round:0);
 return r?h.replace("</b>",' <span class="small">（'+r+"巡目）</span></b>"):h};
var bt_Pg0=tzPage;tzPage=function(id){var h=bt_Pg0.apply(this,arguments),S=tzState(id);if(!S||!S.F.wn)return h;var T=S.T,p=tzWnPlan(S),nm=function(arr,pl){return arr.map(function(i){var n=tzNm(pl[i]||[]);return"第"+(i+1)+"ペア"+(n?"（"+esc(n)+"）":"")}).join("、")||"なし"};
 var box='<div class="card small"><b>勝ち残りペア</b>（'+(p.next?p.next.round+"巡目":"終了")+'）<div style="color:var(--a)">'+esc(T.sa)+": "+nm(p.aliveA,T.pa)+'</div><div style="color:var(--b)">'+esc(T.sb)+": "+nm(p.aliveB,T.pb)+'</div><div>まず各ペアが1対戦ずつ行い、勝ち残ったペアが最初に入った順に次の対戦へ進みます。どちらかのペアがいなくなると終了です。</div></div>';
 return h.replace('<div class="card"><b>対戦表</b>',box+'<div class="card"><b>対戦表</b>')};

/* ---- 団体戦: チームの結果だけを記録（選手名・オーダーは分からなくてよい） ---- */
var TRM=["チームの結果だけ","対戦ごとに記録"];
function btNm(a){var l=(a||[]).filter(Boolean).filter(function(x){return!/未入力/.test(x)});return l.length?l.join("・"):((a||[]).some(Boolean)?"選手未入力":"")}
tzNm=btNm;
var bt_Calc0=calc;calc=function(m){var c=bt_Calc0.apply(this,arguments);if(m&&m.tr&&c&&c.g)c.g=[0,0];return c};
var bt_GS0=GS;GS=function(m,c,i){return m&&m.tr?"－":bt_GS0.apply(this,arguments)};
var bt_Ro0=ro2d;ro2d=function(id){var r=bt_Ro0.apply(this,arguments),m=db.ms.find(function(x){return x.id==id});if(m&&!m.ro&&m.tr){delete m.tr;sv()}return r};
function trForm(){var own=fm.mine!="他チーム",sl=schools(),nm=[0,1,2,3,4,5],F=tzFl(fm.tf)||TZF[0],wn=!!F.wn;
 return'<div class="card"><b>団体戦の結果だけを記録</b>'+bkBanner()+tzSoloBar()+"<h3>記録のしかた</h3>"+chips("trm",TRM)+
 '<div class="small">選手名・オーダー・スコアが分からないときは、チームの勝敗だけ記録できます。あとから各対戦の「詳細」→「スコア入力に切り替え」で、詳しい選手名やスコアを入力できます。</div>'+
 "<h3>記録する試合</h3>"+chips("mine",["自チーム","他チーム"])+
 (own?'<div class="small">自チーム（A側）の所属: <b>'+esc(OUR)+"</b></div>":"<h3>A側の所属</h3>"+chips("sa",sl)+inp("sa","チーム名を入力"))+
 "<h3>"+(own?"対戦チーム":"B側の所属")+"</h3>"+chips("sb",own?sl.filter(function(x){return x!=OUR}):sl)+inp("sb","チーム名を入力")+
 "<h3>団体戦の形式</h3>"+chips("tf",TZF.map(function(f){return f.l}))+
 '<div class="small" style="background:var(--bg);padding:7px 9px;border-radius:8px;margin:2px 0 6px"><b>構成</b>: '+esc(F.comp)+"<br><b>勝敗</b>: "+esc(F.rule)+"</div>"+
 (F.k=="ds2"?"<h3>対戦の順番</h3>"+chips("tzo",TZO):"")+(wn?"<h3>1チームのペア数</h3>"+chips("wnN",TZWN):"")+
 "<h3>"+esc(own?"自チーム":fm.sa||"A側")+(wn?"が倒したペア数":"の勝ち数（対戦）")+"</h3>"+chips("tra",nm)+
 "<h3>"+esc(fm.sb||"相手")+(wn?"が倒したペア数":"の勝ち数（対戦）")+"</h3>"+chips("trb",nm)+
 "<h3>性別</h3>"+chips("g",["男子","女子"])+"<h3>ステージ（リーグ・決勝T）</h3>"+chips("st",stgOpts())+(fm.st=="〇位T"?inp("stn","何位Tか数字を入力（例: 3）"):"")+
 "<h3>回戦／試合</h3>"+chips("rd",RDS)+inp("rd","自由入力（例: 第1試合）")+
 '<div class="row" style="margin-top:8px"><button class="blk" onclick="trGo()">記録</button><button onclick="nc=null;render()">キャンセル</button></div></div>'}
function trGo(){var own=fm.mine!="他チーム",F=tzFl(fm.tf)||TZF[0],wn=!!F.wn,q=function(k,d){return String(fm[k]||"").trim()||d},sa=own?OUR:q("sa","A校"),sb=q("sb",own?"相手校":"B校"),
 wA=+fm.tra||0,wB=+fm.trb||0,N=wn?(parseInt(fm.wnN)||3):0,L=wn?0:(F.kinds||[]).length,need=F.need||2;
 if(wn){if(!((wA==N&&wB<N)||(wB==N&&wA<N))){alert("勝ち抜き戦は、どちらかのチームが相手の全ペア（"+N+"ペア）を倒した結果にしてください");return}}
 else{if(wA+wB>L||(wA<need&&wB<need)||(wA>=need&&wB>=need)){alert("この形式は、どちらかが"+need+"対戦に勝つ結果にしてください（全"+L+"対戦）");return}}
 fm.tzsig="";tzPlanSync();var P=tzC(fm.tzp||{sl:[],pa:[],pb:[]}),
 T={id:"t"+Date.now(),f:F.k,all:0,sa:sa,sb:sb,sl:P.sl||[],pa:P.pa||[],pb:P.pb||[],g:fm.g||"男子",rd:String(fm.rd||"").trim(),st:(fm.st=="〇位T"?(String(fm.stn||"").replace(/\D/g,"")+"位T"):(fm.st||"")),n:+fm.n||7,mine:own,c:0};
 if(sb==OUR&&sa!=OUR){T.sa=sb;T.sb=sa;T.sl.forEach(function(s){var t=s.a;s.a=s.b;s.b=t});var t=T.pa;T.pa=T.pb;T.pb=t;var x=wA;wA=wB;wB=x;T.mine=true}
 var aWin=wA>wB,seq=[],lo=aWin?wB:wA,wi=aWin?wA:wB,i;for(i=0;i<lo;i++)seq.push(aWin?0:1);for(i=0;i<wi;i++)seq.push(aWin?1:0); /* 勝ち数の少ないほうの勝ちを先に並べる（順序は不明） */
 /* seq[i]: 1=A側勝ち 0=B側勝ち */
 var first=null;seq.forEach(function(w,i){var m=tzMk(T,i,{a:[],b:[],n:T.n,sf:0,ro:w?[1,0]:[0,1],rt:null});m.tr=1;var sg=T.sl[i]&&T.sl[i].k=="s";m.a=["未入力",sg?"":"未入力"];m.b=["未入力",sg?"":"未入力"];if(!first)first=m});
 tzv=T.id;tzs=null;tzed=null;nc=null;mid=null;sv();render()}
var bt_Fm0=tzForm;tzForm=function(c){if(c=="r"&&fm.solo!=TZSOLO){tzFmInit();if(!fm.trm)fm.trm=TRM[0];if(fm.trm==TRM[0]){if(!fm.tf)fm.tf=TZF[0].l;if(!fm.tzo)fm.tzo=TZO[0];if(!fm.wnN)fm.wnN=TZWN[0];if(!fm.mine)fm.mine="自チーム";return trForm()}
  return bt_Fm0.apply(this,arguments).replace("<h3>記録する試合</h3>","<h3>記録のしかた</h3>"+chips("trm",TRM)+"<h3>記録する試合</h3>")}
 return bt_Fm0.apply(this,arguments)};
/* オーダー編集で入れた名前を、結果だけの対戦にも反映する（勝ち抜き戦以外） */
var bt_Es0=tzEditSave;tzEditSave=function(){var id=tzed,S=tzState(id),P=fm.tzp&&tzC(fm.tzp);var r=bt_Es0.apply(this,arguments);
 if(S&&P&&!S.F.wn)tzMembers(id).forEach(function(m){if(!m.tr)return;var s=P.sl[m.tz.i];if(!s)return;var L=tzLeft(m,S.T),sa=L?s.a:s.b,sb=L?s.b:s.a,f=function(a){return[a[0]||"未入力",m.sg?"":(a[1]||"未入力")]};m.a=f(sa);m.b=f(sb)});
 sv();render();return r};

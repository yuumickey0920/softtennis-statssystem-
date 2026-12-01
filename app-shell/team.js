/* ---- v18: 団体戦（形式選択・オーダー・団体スコア） ----
   設計: 1つの団体戦 = 同じ tz.id を持つ個人試合（ms）の集まり。
   各試合に m.tz={id,f,all,sa,sb,sl,pa,pb,i,k} を持たせるので、
   ポイント入力・スタッツ・ランキング・同期は既存のまま動く。
   イベント種別: e.ty = ""(自動) | "s"(シングルス) | "d"(ダブルス) | "t"(団体戦), e.tf = 団体戦の既定形式 */
var TZF=[
{k:"p3",l:"3ペア点取り戦（標準）",kinds:["d","d","d"],need:2,comp:"ダブルス3ペア（計6名）",rule:"2対戦先取で勝利（予選リーグは3対戦すべて行う場合あり）"},
{k:"ds2",l:"2複1単（3対戦）",kinds:["d","s","d"],need:2,comp:"ダブルス2ペア＋シングルス1名（計5名）",rule:"2対戦先取で勝利（第1ダブルス→シングルス→第2ダブルスの順など）"},
{k:"p5",l:"5ペア点取り戦",kinds:["d","d","d","d","d"],need:3,comp:"ダブルス5ペア（計10名）",rule:"3対戦先取で勝利"},
{k:"p4s",l:"4複1単（3戦目シングルス）",kinds:["d","d","s","d","d"],need:3,comp:"ダブルス4ペア＋シングルス1名（計9名）",rule:"3対戦先取で勝利（第1ダブルス→第2ダブルス→シングルス→第3ダブルス→第4ダブルスの順）"},
{k:"wn",l:"勝ち抜き戦",wn:1,comp:"3〜5ペア",rule:"勝ったペアが次の相手と連戦し、相手チーム全員を倒した方が勝利"}];
var TZS={p3:"3ペア",ds2:"2複1単",p5:"5ペア",p4s:"4複1単",wn:"勝ち抜き"},
 TZO=["ダブルス→シングルス→ダブルス","シングルス→ダブルス→ダブルス","ダブルス→ダブルス→シングルス"],
 TZK=[["d","s","d"],["s","d","d"],["d","d","s"]],
 TZSOLO="個人戦（単発の試合）",TZTEAM="団体戦",TZALL=["勝敗決定で終了","最後まで行う"],TZWN=["3ペア","4ペア","5ペア"],
 TZRM=["ポイントを記録","結果だけ記録"],
 tzv=null,tzs=null,tzed=null,tzcfg=false,nvT="",nvF="p3",nvG=7,nvN="",nvD="",nvP="";

function tzC(x){return JSON.parse(JSON.stringify(x))}
function tzF(k){return TZF.filter(function(f){return f.k==k})[0]||null}
function tzFl(l){return TZF.filter(function(f){return f.l==l})[0]||null}
function EVX(){return db.ev.find(function(x){return x.id==eid})}
function evTy(e){return e?(e.ty||(/団体/.test(e.name||"")?"t":"")):""}
function evTyL(e){var t=evTy(e);return t=="t"?"団体戦":t=="s"?"シングルス":t=="d"?"ダブルス":""}
function tzBtn(l,js,cls,st){return'<button class="'+(cls||"")+'" style="'+(st||"padding:7px 10px")+'" onclick="'+js+'">'+l+"</button>"}
function tzNm(a){return(a||[]).filter(Boolean).join("・")}

/* ---- 団体戦データ ---- */
function tzMembers(id){return db.ms.filter(function(m){return m.tz&&m.tz.id==id}).sort(function(a,b){return(a.tz.i||0)-(b.tz.i||0)||a.d-b.d})}
function tzIds(evid){var o={};db.ms.forEach(function(m){if(m.tz&&m.ev==evid)o[m.tz.id]=1});return Object.keys(o).sort(function(a,b){return parseInt(b.slice(1))-parseInt(a.slice(1))})}
function tzMeta(ms){var z=ms.reduce(function(a,m){return!a||m.d>a.d?m:a},null).tz,f=ms[0];
 return{id:z.id,f:z.f,all:z.all?1:0,sa:z.sa,sb:z.sb,sl:z.sl||[],pa:z.pa||[],pb:z.pb||[],g:f.g,rd:f.rd,st:f.st,mine:f.mine!==false,c:f.c,n:f.n}}
/* A側（T.sa）から見た勝敗: 1=A側勝ち 2=B側勝ち 0=未決 */
function tzSideWin(m,T){var o=calc(m).over;if(!o)return 0;return(m.sa==T.sa||m.sb!=T.sa)?o:3-o}
function tzLeft(m,T){return m.sa==T.sa||m.sb!=T.sa}
function tzLab(z){var i=z.i||0;if(z.f=="wn")return"第"+(i+1)+"戦";
 if(z.f=="ds2"||z.f=="p4s"){var k=(z.sl||[]).map(function(s){return s.k}),n=0,j;for(j=0;j<=i&&j<k.length;j++)if(k[j]=="d")n++;return k[i]=="s"?"シングルス":"第"+n+"ダブルス"}
 return"第"+(i+1)+"対戦"}
function tzState(id){var ms=tzMembers(id);if(!ms.length)return null;
 var T=tzMeta(ms),F=tzF(T.f)||TZF[0],S={T:T,F:F,ms:ms,wA:0,wB:0,slots:[],next:null,live:null,decided:false,finished:false,winner:0},
 dn=function(m){return!!calc(m).over};
 ms.forEach(function(m){var w=tzSideWin(m,T);if(w==1)S.wA++;else if(w==2)S.wB++});
 S.live=ms.filter(function(m){return!dn(m)})[0]||null;
 if(F.wn){S.nA=Math.max(T.pa.length,1);S.nB=Math.max(T.pb.length,1);
  S.decided=S.wB>=S.nA||S.wA>=S.nB;S.finished=S.decided;S.winner=S.decided?(S.wA>=S.nB?1:2):0;
  ms.forEach(function(m){S.slots.push({i:m.tz.i,m:m,st:dn(m)?"done":"live"})});
  if(!S.decided&&!S.live)S.next=ms.reduce(function(a,m){return Math.max(a,m.tz.i||0)},-1)+1;
 }else{var L=T.sl.length,need=F.need||2;
  S.decided=S.wA>=need||S.wB>=need;S.winner=S.decided?(S.wA>=need?1:2):0;
  for(var i=0;i<L;i++){var m=ms.filter(function(x){return(x.tz.i||0)==i})[0];
   S.slots.push({i:i,m:m||null,st:m?(dn(m)?"done":"live"):(S.decided&&!T.all?"skip":"todo")})}
  S.finished=T.all?S.slots.every(function(s){return s.st=="done"}):S.decided;
  if(!S.finished&&!S.live){var t=S.slots.filter(function(s){return s.st=="todo"})[0];if(t)S.next=t.i}}
 return S}

/* ---- 試合作成 ---- */
function tzMk(T,i,src){
 var ex=db.ms.filter(function(x){return x.tz&&x.tz.id==T.id&&(x.tz.i||0)==i})[0];if(ex)return ex;
 var F=tzF(T.f)||TZF[0],k=F.wn?"d":(T.sl[i]?T.sl[i].k:"d"),sg=k=="s",a=src.a||[],b=src.b||[],
 id="m"+Date.now();while(db.ms.some(function(x){return x.id==id}))id+="x";
 var m={id:id,ev:eid,c:T.c||0,
  a:[a[0]||(sg?"選手A":"後衛A"),sg?"":(a[1]||"前衛A")],b:[b[0]||(sg?"選手B":"後衛B"),sg?"":(b[1]||"前衛B")],
  sa:T.sa,sb:T.sb,mine:T.mine,bk:null,ps:null,g:T.g||"男子",rd:T.rd||"",st:T.st||"",n:src.n||T.n||7,sf:src.sf?1:0,
  log:[],dr:{f:1},d:Date.now(),ro:src.ro||null,rt:src.ro?(src.rt==null?null:src.rt):null,
  tz:{id:T.id,f:T.f,all:T.all?1:0,sa:T.sa,sb:T.sb,sl:tzC(T.sl||[]),pa:tzC(T.pa||[]),pb:tzC(T.pb||[]),i:i,k:k}};
 if(sg)m.sg=true;if(m.sa==OUR)m.mine=true;if(m.ro)m.e=m.d;
 db.ms.unshift(m);return m}

/* ---- オーダー（計画）の編集用 ---- */
function tzPlanSync(){var F=tzFl(fm.tf)||TZF[0],sig=fm.tf+"|"+fm.tzo+"|"+fm.wnN;if(fm.tzsig==sig&&fm.tzp)return;
 var o=fm.tzp||{},n={sl:[],pa:[],pb:[]},blank=function(sg){return sg?[""]:["",""]},cp=function(x,sg){var r=blank(sg);(x||[]).forEach(function(v,j){if(j<r.length)r[j]=v});return r};
 if(F.wn){var N=parseInt(fm.wnN)||3;for(var i=0;i<N;i++){n.pa.push(cp((o.pa||[])[i]));n.pb.push(cp((o.pb||[])[i]))}}
 else{var kinds=F.k=="ds2"?TZK[Math.max(TZO.indexOf(fm.tzo),0)]:F.kinds;
  kinds.forEach(function(k,i){var os=(o.sl||[])[i]||{};n.sl.push({k:k,a:cp(os.a,k=="s"),b:cp(os.b,k=="s")})})}
 fm.tzp=n;fm.tzsig=sig}
function tzFmInit(){if(fm.tzinit)return;var e=EVX(),F=tzF(e&&e.tf)||TZF[0];
 fm.tf=F.l;fm.tzo=TZO[0];fm.wnN=TZWN[0];fm.all=TZALL[0];fm.solo=TZTEAM;fm.tzp=null;fm.tzsig="";fm.tzinit=1;
 if(e&&e.gn)fm.n=e.gn;fm.n=fm.n||7;fm.sf=fm.sf||"自ペア"}
function tzIn(w,i,j,v){var P=fm.tzp;if(!P)return;if(w=="a"||w=="b")P.sl[i][w][j]=v;else P[w][i][j]=v}
function tzInp(w,i,j,ph,dl,v){return'<input list="'+dl+'" placeholder="'+ph+'" value="'+esc(v||"")+'" oninput="tzIn(\''+w+"',"+i+","+j+',this.value)">'}
function tzPair(w,i,arr,dl,sg){var ph=sg?["選手名"]:["後衛","前衛"];return'<div class="row">'+arr.map(function(v,j){return tzInp(w,i,j,ph[j],dl,v)}).join("")+"</div>"}
function tzPlanH(P,F,T0){ /* T0={sa,sb,own} */
 var nmA=nmo(T0.sa),nmB=nmo(T0.sb),
 dl='<datalist id="tzdA">'+nmA.map(function(n){return'<option value="'+esc(n)+'">'}).join("")+'</datalist><datalist id="tzdB">'+nmB.map(function(n){return'<option value="'+esc(n)+'">'}).join("")+"</datalist>",
 la=T0.own?"自チーム":esc(T0.sa||"A側"),lb=T0.own?"相手":esc(T0.sb||"B側"),h=dl;
 if(F.wn){P.pa.forEach(function(p,i){h+='<div class="card" style="margin:6px 0;padding:8px"><b>第'+(i+1)+'ペア</b><div class="small" style="color:var(--a)">'+la+"</div>"+tzPair("pa",i,p,"tzdA")+'<div class="small" style="color:var(--b)">'+lb+"</div>"+tzPair("pb",i,P.pb[i],"tzdB")+"</div>"})}
 else{P.sl.forEach(function(s,i){var sg=s.k=="s";h+='<div class="card" style="margin:6px 0;padding:8px"><b>'+esc(tzLab({f:F.k,sl:P.sl,i:i}))+'</b> <span class="small">'+(sg?"シングルス":"ダブルス")+'</span><div class="small" style="color:var(--a)">'+la+"</div>"+tzPair("a",i,s.a,"tzdA",sg)+'<div class="small" style="color:var(--b)">'+lb+"</div>"+tzPair("b",i,s.b,"tzdB",sg)+"</div>"})}
 return h}

/* ---- 新規団体戦フォーム ---- */
function tzSoloBar(){return"<h3>記録の種類</h3>"+chips("solo",[TZTEAM,TZSOLO])}
function tzForm(c){
 var ro=c=="r",own=fm.mine!="他チーム",sl=schools(),nm=[0,1,2,3,4,5,6,7,8,9];
 if(fm.solo==TZSOLO)return'<div class="card" style="padding-bottom:0">'+tzSoloBar()+"</div>"+form(c);
 tzFmInit();if(!fm.tf)fm.tf=TZF[0].l;if(!fm.tzo)fm.tzo=TZO[0];if(!fm.wnN)fm.wnN=TZWN[0];if(!fm.all)fm.all=TZALL[0];
 tzPlanSync();
 var F=tzFl(fm.tf)||TZF[0],sa=own?OUR:fm.sa,sfv=own?["自ペア","相手"]:["Aペア","Bペア"],
 h='<div class="card"><b>'+(ro?"団体戦の結果だけを記録":"コート"+c+" 団体戦を始める")+"</b>"+bkBanner()+tzSoloBar()+
 "<h3>記録する試合</h3>"+chips("mine",["自チーム","他チーム"])+
 (own?'<div class="small">自チーム（A側）の所属: <b>'+esc(OUR)+"</b></div>":"<h3>A側の所属</h3>"+chips("sa",sl)+inp("sa","チーム名を入力"))+
 "<h3>"+(own?"対戦チーム":"B側の所属")+"</h3>"+chips("sb",own?sl.filter(function(x){return x!=OUR}):sl)+inp("sb","チーム名を入力")+
 "<h3>団体戦の形式</h3>"+chips("tf",TZF.map(function(f){return f.l}))+
 '<div class="small" style="background:var(--bg);padding:7px 9px;border-radius:8px;margin:2px 0 6px"><b>構成</b>: '+esc(F.comp)+"<br><b>勝敗</b>: "+esc(F.rule)+"</div>"+
 (F.k=="ds2"?"<h3>対戦の順番</h3>"+chips("tzo",TZO):"")+
 (F.wn?"<h3>1チームのペア数</h3>"+chips("wnN",TZWN):"<h3>終了条件</h3>"+chips("all",TZALL))+
 "<h3>性別</h3>"+chips("g",["男子","女子"])+"<h3>ステージ（リーグ・決勝T）</h3>"+chips("st",stgOpts())+(fm.st=="〇位T"?inp("stn","何位Tか数字を入力（例: 3）"):"")+(hasLg()?"":'<div class="small">リーグ戦を1試合入力すると、決勝T・〇位Tが選べます</div>')+
 "<h3>回戦／試合</h3>"+chips("rd",RDS)+inp("rd","自由入力（例: 第1試合）")+"<h3>1試合のゲーム数</h3>"+chips("n",[5,7,9])+
 "<h3>オーダー（任意）</h3><div class=\"small\">あとからでも入力・変更できます。空欄のままでも開始できます。</div>"+
 tzPlanH(fm.tzp,F,{sa:sa,sb:fm.sb,own:own})+
 (ro?"<h3>第1戦の結果</h3><div class=\"small\">ほかの対戦は団体戦の画面から追加できます</div><h3>A側のゲーム</h3>"+chips("ga",nm)+"<h3>B側のゲーム</h3>"+chips("gb",nm)+"<h3>棄権</h3>"+chips("rt",["なし","Aペア棄権","Bペア棄権"]):"<h3>第1戦の最初のサーブ</h3>"+chips("sf",sfv))+
 '<div class="row" style="margin-top:8px"><button class="blk" onclick="tzGo()">'+(ro?"記録":"団体戦を開始")+'</button><button onclick="nc=null;render()">キャンセル</button></div></div>';
 return h}
function tzGo(){
 var ro=nc=="r",own=fm.mine!="他チーム",F=tzFl(fm.tf)||TZF[0],P=tzC(fm.tzp||{sl:[],pa:[],pb:[]}),q=function(k,d){return String(fm[k]||"").trim()||d},
 sa=own?OUR:q("sa","A校"),sb=q("sb",own?"相手校":"B校"),
 T={id:"t"+Date.now(),f:F.k,all:(F.wn||fm.all!=TZALL[1])?0:1,sa:sa,sb:sb,sl:P.sl||[],pa:P.pa||[],pb:P.pb||[],
  g:fm.g||"男子",rd:String(fm.rd||"").trim(),st:(fm.st=="〇位T"?(String(fm.stn||"").replace(/\D/g,"")+"位T"):(fm.st||"")),n:+fm.n||7,mine:own,c:ro?0:nc},
 sf=(fm.sf=="相手"||fm.sf=="Bペア")?1:0,gam=ro?[+fm.ga||0,+fm.gb||0]:null,rt=ro?(fm.rt=="Aペア棄権"?0:fm.rt=="Bペア棄権"?1:null):null;
 if(ro&&fm.ga==null&&fm.gb==null&&rt==null){alert("第1戦のA側・B側のゲーム数を選んでください");return}
 if(sb==OUR&&sa!=OUR){ /* 自チームを必ずA側に */
  T.sa=sb;T.sb=sa;T.sl.forEach(function(s){var t=s.a;s.a=s.b;s.b=t});var t=T.pa;T.pa=T.pb;T.pb=t;
  sf=1-sf;if(gam)gam=[gam[1],gam[0]];if(rt!=null)rt=1-rt;T.mine=true}
 var s0=F.wn?{a:T.pa[0],b:T.pb[0]}:{a:T.sl[0].a,b:T.sl[0].b},
 m=tzMk(T,0,{a:s0.a,b:s0.b,n:T.n,sf:sf,ro:gam,rt:rt});
 tzv=T.id;tzs=null;tzed=null;nc=null;mid=ro?null:m.id;sv();render()}

/* ---- 団体戦ページ ---- */
function tzGoTie(id){tzv=id;tzs=null;tzed=null;mid=null;nc=null;render()}
function tzOpenM(id){mid=id;tzs=null;render()}
function tzOnCourt(c){return tzIds(eid).filter(function(id){var ms=tzMembers(id);return ms.length&&ms[0].c==c})[0]||null}
function tzOc(c){
 var id=tzOnCourt(c),S=id?tzState(id):null,x=db.ms.find(function(q){return q.ev==eid&&q.c==c&&!q.tz&&!calc(q).over});
 if(S&&!S.finished){tzv=id;tzs=null}else if(x){mid=x.id}else{nc=c;fm0();try{prefill(c)}catch(e){}}
 render()}
function tzCell(c){
 var id=tzOnCourt(c),S=id?tzState(id):null,x=db.ms.find(function(q){return q.ev==eid&&q.c==c&&!q.tz}),xl=x&&!calc(x).over?x:null,use=S&&(!S.finished||!xl)?"t":(xl||x?"s":(S?"t":"")),n=null,cls="",body="";
 if(use=="t"){cls=S.finished?"dn":"pl";body='<div class="small">'+(S.finished?"● 終了":"● 試合中")+'</div><div style="font-size:20px;font-weight:800">'+S.wA+" - "+S.wB+'</div><div class="small">vs '+esc(S.T.sa==OUR?S.T.sb:S.T.sa)+'</div><div class="small">'+esc(TZS[S.T.f]||"")+"</div>";
  if(S.finished&&!xl)n=nextCard(c)}
 else if(use=="s"){var o=calc(x).over;cls=o?"dn":"pl";body='<div class="small">'+(o?"● 終了":"● 試合中")+"</div><div>"+esc(tzNm(x.a))+'</div><div class="small">vs</div><div>'+esc(x.sb+" "+tzNm(x.b))+"</div>";if(o)n=nextCard(c)}
 else{body='<div class="small">空き</div>';n=nextCard(c)}
 return'<div class="ct '+cls+'" onclick="tzOc('+c+')"><b style="font-size:26px">'+c+"</b>"+body+(n?'<div class="small" style="color:#e0a020;margin-top:4px">次: '+esc(n.opp||"相手未定")+(n.r?"（"+esc(n.r)+"）":"")+"</div>":"")+"</div>"}
function tzCourts(){
 var h='<div class="card"><div class="small">コートを選んでください（団体戦：1コート＝1つの団体戦。進行表を登録すると次の対戦相手が自動入力されます）</div><div class="grid" style="margin-top:8px">';
 for(var c=1;c<=16;c++)h+=tzCell(c);
 h+='</div></div><div class="card"><b>📝 団体戦の結果だけを記録</b><div class="small">スコアのみ。ランキング・勝率には反映、スタッツには反映されません。</div><button class="on" style="width:100%;margin-top:8px" onclick="nc=\'r\';fm0();render()">＋ 結果を入力する</button></div>';
 var ids=tzIds(eid);
 if(ids.length){h+='<div class="card"><b>🏸 この大会の団体戦</b>';ids.forEach(function(id){var S=tzState(id);if(!S)return;var T=S.T;
  h+='<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;border-top:1px solid var(--bd);padding:7px 0;cursor:pointer" onclick="tzGoTie(\''+id+'\')"><div style="min-width:0"><b>'+esc(T.sa)+" "+S.wA+" - "+S.wB+" "+esc(T.sb)+'</b><div class="small">'+esc(TZS[T.f]||"")+(T.c?" ／ コート"+T.c:" ／ 結果のみ")+([T.st,T.rd].filter(Boolean).length?" ／ "+esc([T.st,T.rd].filter(Boolean).join(" ")):"")+'</div></div><span class="small">'+(S.finished?"終了":"進行中")+" ›</span></div>"});h+="</div>"}
 return h}
function tzHdr(m){var S=tzState(m.tz.id);if(!S)return"";var T=S.T;
 return'<div class="card" style="border:2px solid var(--ac)"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><div style="min-width:0"><b>🏸 団体戦</b> <span class="small">'+esc(TZS[T.f]||"")+'</span><div class="small">'+esc(T.sa)+" vs "+esc(T.sb)+" ／ <b>"+esc(tzLab(m.tz))+'</b></div></div><div style="font-size:26px;font-weight:800;white-space:nowrap">'+S.wA+" - "+S.wB+'</div></div><div class="row" style="margin-top:6px"><button class="on" onclick="tzGoTie(\''+T.id+'\')">'+(calc(m).over&&!S.finished?"▶ 次の対戦へ（団体戦の画面）":"団体戦の画面へ")+"</button></div></div>"}
function tzSides(m,T){var L=tzLeft(m,T),c=calc(m),g0=GS(m,c,0),g1=GS(m,c,1);return L?{a:m.a,b:m.b,ga:g0,gb:g1}:{a:m.b,b:m.a,ga:g1,gb:g0}}
function tzPlanNames(T,i){var F=tzF(T.f);if(F&&F.wn)return{a:[],b:[]};var s=T.sl[i];return s?{a:s.a,b:s.b}:{a:[],b:[]}}
function tzSlotNames(S,i){var T=S.T;if(!S.F.wn)return tzPlanNames(T,i);
 var last=S.ms[S.ms.length-1],ia=S.wB,ib=S.wA,pa=T.pa[ia]||[],pb=T.pb[ib]||[];
 if(last){var w=tzSideWin(last,T),sd=tzSides(last,T);if(w==1)return{a:sd.a,b:pb};if(w==2)return{a:pa,b:sd.b}}
 return{a:pa,b:pb}}
function tzRow(S,s){var T=S.T,m=s.m,lab=tzLab({f:T.f,sl:T.sl,i:s.i}),pl="",right="";
 if(m){var sd=tzSides(m,T),w=tzSideWin(m,T);pl=esc(tzNm(sd.a))+' <span class="small">vs</span> '+esc(tzNm(sd.b));
  if(s.st=="done")right='<b style="color:var(--'+(w==1?"a":"b")+')">'+(w==1?"○":"●")+" "+sd.ga+"-"+sd.gb+"</b> "+tzBtn("詳細","tzOpenM(\\'"+m.id+"\\')")+" "+delB(m.id);
  else right='<span class="small">試合中 '+sd.ga+"-"+sd.gb+"</span> "+tzBtn("▶ 入力","tzOpenM(\\'"+m.id+"\\')","on")+" "+delB(m.id)}
 else{var p=tzPlanNames(T,s.i);pl='<span class="small">'+(tzNm(p.a)||tzNm(p.b)?esc(tzNm(p.a)||"未定")+" vs "+esc(tzNm(p.b)||"未定"):"オーダー未入力")+"</span>";
  right=s.st=="skip"?'<span class="small">不要</span> '+tzBtn("実施","tzSlotOpen("+s.i+")"):tzBtn("開始","tzSlotOpen("+s.i+")","on")}
 return'<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;border-top:1px solid var(--bd);padding:7px 0"><div style="min-width:0"><b>'+esc(lab)+(T.sl[s.i]&&!S.F.wn?' <span class="small">'+(T.sl[s.i].k=="s"?"シングルス":"ダブルス")+"</span>":"")+'</b><div style="font-size:13px">'+pl+'</div></div><div style="text-align:right;white-space:nowrap">'+right+"</div></div>"}
function tzPage(id){
 var S=tzState(id);if(!S)return"";var T=S.T,F=S.F,h="",rl=[T.st,T.rd].filter(Boolean).join(" ");
 h+='<div class="card"><div class="small">🏸 団体戦 ／ '+esc(F.l)+(T.c?" ／ コート"+T.c:" ／ 結果のみ")+(rl?" ／ <b>"+esc(rl)+"</b>":"")+(T.g?" ／ "+T.g:"")+(!F.wn&&T.all?" ／ 最後まで実施":"")+"</span></div>"+
 '<div style="display:flex;justify-content:space-around;align-items:center;margin:10px 0"><div style="text-align:center;flex:1"><div class="small">'+esc(T.sa)+'</div><b style="font-size:44px;color:var(--a)">'+S.wA+'</b></div><span style="font-size:22px;font-weight:800">－</span><div style="text-align:center;flex:1"><div class="small">'+esc(T.sb)+'</div><b style="font-size:44px;color:var(--b)">'+S.wB+"</b></div></div>";
 if(F.wn)h+='<div class="small" style="text-align:center">残りペア: '+esc(T.sa)+" "+Math.max(S.nA-S.wB,0)+"／"+S.nA+"　"+esc(T.sb)+" "+Math.max(S.nB-S.wA,0)+"／"+S.nB+"</div>";
 if(S.finished)h+='<div class="win">🏆 '+esc(S.winner==1?T.sa:T.sb)+" の勝利！ （"+S.wA+"-"+S.wB+"）</div>";
 else if(S.decided)h+='<div class="win" style="font-size:15px;color:#e0a020">勝敗は決定（'+esc(S.winner==1?T.sa:T.sb)+" の勝ち）。残りの対戦を実施中</div>";
 if(!F.wn&&S.finished&&!T.all&&S.slots.some(function(s){return s.st=="skip"}))h+='<div class="small" style="text-align:center">残りの対戦は不要です。 '+tzBtn("残りも行う（全対戦を実施）","tzAll(\\'"+id+"\\',1)")+"</div>";
 if(!F.wn&&T.all&&!S.finished)h+='<div class="small" style="text-align:center">全対戦を行う設定です。 '+tzBtn("勝敗決定で終了にする","tzAll(\\'"+id+"\\',0)")+"</div>";
 h+="</div>";
 if(!S.finished&&!S.live&&S.next!=null&&tzs==null){var nl=tzLab({f:T.f,sl:T.sl,i:S.next});h+='<button class="on" style="width:100%;padding:14px;margin-bottom:9px" onclick="tzSlotOpen('+S.next+')">▶ 次の対戦を開始（'+esc(nl)+"）</button>"}
 if(tzs!=null)h+=tzSlotPanel(S);
 h+='<div class="card"><b>対戦表</b>'+(S.slots.length?S.slots.map(function(s){return tzRow(S,s)}).join(""):'<div class="small">まだ対戦がありません。</div>')+"</div>";
 if(tzed==id)h+=tzEditPanel(S);
 h+='<div class="row" style="flex-wrap:wrap;gap:6px;margin-bottom:9px"><button onclick="tzEditOpen(\''+id+'\')">✏ オーダー編集</button><button onclick="tzDel(\''+id+'\')">'+(cf==id?"もう一度で削除":"🗑 団体戦を削除")+'</button><button onclick="tzv=null;tzs=null;tzed=null;render()">コート一覧へ</button></div>';
 return h}
function tzAll(id,v){tzMembers(id).forEach(function(m){m.tz.all=v});sv();render()}
function tzDel(id){if(cf!=id){cf=id;render();return}cf=null;db.ms=db.ms.filter(function(m){return!(m.tz&&m.tz.id==id)});tzv=null;tzs=null;tzed=null;mid=null;sv();render()}

/* ---- 次の対戦の開始 ---- */
function tzSlotOpen(i){var S=tzState(tzv);if(!S)return;var T=S.T,nm=tzSlotNames(S,i);
 fm={mine:T.mine?"自チーム":"他チーム",sa:T.sa,sb:T.sb,a0:nm.a[0]||"",a1:nm.a[1]||"",b0:nm.b[0]||"",b1:nm.b[1]||"",n:T.n||7,sf:T.mine?"自ペア":"Aペア",rm:T.c?TZRM[0]:TZRM[1],ga:null,gb:null,rt:"なし"};
 tzs=i;tzed=null;render()}
function tzSlotPanel(S){
 var T=S.T,i=tzs,F=S.F,k=F.wn?"d":(T.sl[i]?T.sl[i].k:"d"),sg=k=="s",sfv=T.mine?["自ペア","相手"]:["Aペア","Bペア"],nm=[0,1,2,3,4,5,6,7,8,9],ro=fm.rm==TZRM[1];
 return'<div class="card" style="border:2px solid var(--ac)"><b>'+esc(tzLab({f:T.f,sl:T.sl,i:i}))+"（"+(sg?"シングルス":"ダブルス")+"）</b>"+
 '<h3 style="color:var(--a)">'+esc(T.sa)+"　"+(sg?"選手":"後衛")+"</h3>"+inp("a0","入力")+(sg?"":'<h3 style="color:var(--a)">'+esc(T.sa)+"　前衛</h3>"+inp("a1","入力"))+
 '<h3 style="color:var(--b)">'+esc(T.sb)+"　"+(sg?"選手":"後衛")+"</h3>"+inp("b0","入力")+(sg?"":'<h3 style="color:var(--b)">'+esc(T.sb)+"　前衛</h3>"+inp("b1","入力"))+
 "<h3>記録方法</h3>"+chips("rm",TZRM)+"<h3>1試合のゲーム数</h3>"+chips("n",[5,7,9])+
 (ro?"<h3>A側のゲーム</h3>"+chips("ga",nm)+"<h3>B側のゲーム</h3>"+chips("gb",nm)+"<h3>棄権</h3>"+chips("rt",["なし","Aペア棄権","Bペア棄権"]):"<h3>最初のサーブ</h3>"+chips("sf",sfv))+
 '<div class="row" style="margin-top:8px"><button class="blk" onclick="tzSlotGo()">'+(ro?"記録":"試合開始")+'</button><button onclick="tzs=null;render()">キャンセル</button></div></div>'}
function tzSlotGo(){var S=tzState(tzv),i=tzs;if(!S||i==null)return;var T=S.T,ro=fm.rm==TZRM[1],q=function(x){return String(x||"").trim()};
 if(ro&&fm.ga==null&&fm.gb==null&&(!fm.rt||fm.rt=="なし")){alert("A側・B側のゲーム数を選んでください");return}
 var m=tzMk(T,i,{a:[q(fm.a0),q(fm.a1)],b:[q(fm.b0),q(fm.b1)],n:+fm.n||7,sf:(fm.sf=="相手"||fm.sf=="Bペア")?1:0,ro:ro?[+fm.ga||0,+fm.gb||0]:null,rt:ro?(fm.rt=="Aペア棄権"?0:fm.rt=="Bペア棄権"?1:null):null});
 tzs=null;mid=ro?null:m.id;sv();render()}

/* ---- オーダー編集 ---- */
function tzEditOpen(id){var S=tzState(id);if(!S)return;var T=S.T;
 fm={tzp:{sl:tzC(T.sl),pa:tzC(T.pa),pb:tzC(T.pb)},all:T.all?TZALL[1]:TZALL[0]};tzed=id;tzs=null;render()}
function tzEditPanel(S){var T=S.T,F=S.F;if(!fm.tzp)return"";
 return'<div class="card" style="border:2px solid var(--ac)"><b>✏ オーダー編集</b><div class="small">まだ行っていない対戦に反映されます（記録済みの試合は変わりません）</div>'+(F.wn?"":"<h3>終了条件</h3>"+chips("all",TZALL))+tzPlanH(fm.tzp,F,{sa:T.sa,sb:T.sb,own:T.mine})+
 '<div class="row" style="margin-top:8px"><button class="blk" onclick="tzEditSave()">保存</button><button onclick="tzed=null;render()">閉じる</button></div></div>'}
function tzEditSave(){var id=tzed,S=tzState(id);if(!S)return;var P=fm.tzp,all=fm.all==TZALL[1]?1:0;
 S.ms.forEach(function(m){m.tz.sl=tzC(P.sl);m.tz.pa=tzC(P.pa);m.tz.pb=tzC(P.pb);if(!S.F.wn)m.tz.all=all});tzed=null;sv();render()}

/* ---- 試合結果タブ: 団体戦の一覧 ---- */
function tzResTop(){
 var ids=tzIds(eid).filter(function(id){var ms=tzMembers(id);return ms.length&&GF(ms[0])});if(!ids.length)return"";
 var w=0,l=0,h="";
 ids.forEach(function(id){var S=tzState(id);if(!S||!S.finished)return;var T=S.T;if(T.sa!=OUR&&T.sb!=OUR)return;(S.winner==1?T.sa:T.sb)==OUR?w++:l++});
 h+='<div class="card"><b>🏸 団体戦の結果</b>'+((w+l)?' <span class="small">'+OUR+" "+w+"勝 "+l+"敗（団体戦）</span>":"");
 var mine=function(id){var T=tzState(id).T;return T.sa==OUR||T.sb==OUR||tzMembers(id).some(spOwnM)};
 ids.slice().sort(function(a,b){return(mine(a)?0:1)-(mine(b)?0:1)}).forEach(function(id,i,s){var S=tzState(id),T=S.T,rl=[T.st,T.rd].filter(Boolean).join(" ");
  if(!i||mine(s[i-1])!=mine(id))h+='<div data-sp="1" style="font-weight:700;margin-top:8px">'+SP_M[mine(id)?0:1]+"</div>";
  h+='<div style="border-top:1px solid var(--bd);padding:8px 0"><div style="display:flex;justify-content:space-between;align-items:center;gap:6px"><div style="min-width:0"><b>'+esc(T.sa)+" "+S.wA+" - "+S.wB+" "+esc(T.sb)+'</b> <span class="small">'+(S.finished?"🏆 "+esc(S.winner==1?T.sa:T.sb)+" 勝利":"進行中")+'</span><div class="small">'+esc(S.F.l)+(rl?" ／ "+esc(rl):"")+(T.g?" ／ "+T.g:"")+"</div></div>"+tzBtn("開く","tb=0;tzGoTie(\\'"+id+"\\')")+"</div>"+
  S.slots.filter(function(s){return s.m}).map(function(s){var sd=tzSides(s.m,T),wv=tzSideWin(s.m,T);return'<div style="display:flex;justify-content:space-between;gap:6px;font-size:13px;margin-top:3px"><span style="min-width:0">'+esc(tzLab({f:T.f,sl:T.sl,i:s.i}))+" "+esc(tzNm(sd.a))+' <span class="small">vs</span> '+esc(tzNm(sd.b))+'</span><b style="white-space:nowrap;color:var(--'+(wv==1?"a":wv==2?"b":"sub")+')">'+(wv==1?"○ ":wv==2?"● ":"")+sd.ga+"-"+sd.gb+(fgPt(s.m,!tzLeft(s.m,T))?fgDiv(fgPt(s.m,!tzLeft(s.m,T))):"")+"</b></div>"}).join("")+"</div>"});
 return h+"</div>"}

/* ---- イベント: 種別・形式の詳細設定 ---- */
function tzEvSet(k,v){var e=EVX();if(!e)return;if(k=="ty"&&!v)delete e.ty;else if(k=="gn")e.gn=+v;else e[k]=v;sv();render()}
function evCfgCard(e){
 var ty=e.ty||"",T=[["","自動"],["s","シングルス"],["d","ダブルス"],["t","団体戦"]],
 bt=function(k,v,l,on){return'<button class="'+(on?"on":"")+'" style="padding:10px 12px" onclick="tzEvSet(\''+k+"','"+v+'\')">'+l+"</button>"},
 team=evTy(e)=="t",F=tzF(e.tf)||TZF[0];
 return'<div class="card" style="border:2px solid var(--ac)"><b>⚙ イベントの詳細設定</b><h3>種別</h3><div class="ch">'+T.map(function(x){return bt("ty",x[0],x[1],ty==x[0])}).join("")+'</div><div class="small">現在: <b>'+(evTyL(e)||"指定なし（個人戦）")+"</b>"+(!ty&&team?"（イベント名に「団体」があるため自動で団体戦）":"")+"</div>"+
 (team?'<h3>団体戦の既定の形式</h3><div class="ch">'+TZF.map(function(f){return bt("tf",f.k,f.l,F.k==f.k)}).join("")+'</div><div class="small" style="background:var(--bg);padding:7px 9px;border-radius:8px"><b>構成</b>: '+esc(F.comp)+"<br><b>勝敗</b>: "+esc(F.rule)+"</div>":"")+
 '<h3>1試合のゲーム数の初期値</h3><div class="ch">'+[5,7,9].map(function(n){return bt("gn",n,n,(e.gn||7)==n)}).join("")+'</div><button style="width:100%" onclick="tzcfg=false;render()">閉じる</button></div>'}
function tzPost(){
 if(typeof SHARE!="undefined"&&SHARE)return;if(window.CTX&&CTX.k=="admin")return;
 var e=EVX();if(!eid||!e)return;var eb=document.getElementById("eb"),sp=eb&&eb.querySelectorAll(".evb>span");
 if(sp&&sp.length){var t=evTyL(e);if(t&&sp[0].textContent.indexOf("〔")<0)sp[0].textContent=sp[0].textContent+" 〔"+t+"〕";
  var bt=sp[sp.length-1];if(bt&&!eb.querySelector("[data-tzc]"))bt.insertAdjacentHTML("afterbegin",'<button data-tzc="1" onclick="tzcfg=!tzcfg;render()" style="padding:4px 10px">⚙ 種別</button>')}
 if(tzcfg){var v=document.getElementById("v");if(v)v.insertAdjacentHTML("afterbegin",evCfgCard(e))}}

/* ---- イベント作成画面（詳細設定つき） ---- */
function nvKeep(){var a=document.getElementById("en"),b=document.getElementById("ed"),c=document.getElementById("ep");if(a)nvN=a.value;if(b)nvD=b.value;if(c)nvP=c.value}
function nvSet(k,v){nvKeep();if(k=="T")nvT=v;else if(k=="F")nvF=v;else nvG=+v;render()}
function nvBtn(k,v,l,on){return'<button class="'+(on?"on":"")+'" style="padding:10px 12px" onclick="nvSet(\''+k+"','"+v+'\')">'+l+"</button>"}
vEv=function(){
 var T=[["","自動"],["s","シングルス"],["d","ダブルス"],["t","団体戦"]],F=tzF(nvF)||TZF[0],teamUi=nvT=="t"||nvT=="",
 h='<div class="card"><input id="en" placeholder="イベント名（例: 〇〇大会個人戦／〇〇大会団体戦）" value="'+esc(nvN)+'"><input id="ed" type="date" value="'+(nvD||new Date().toLocaleDateString("sv"))+'"><input id="ep" placeholder="場所（任意・例: ○○テニスコート）" value="'+esc(nvP)+'">'+
 '<div class="small" style="margin-top:2px">⚙ 詳細設定</div><h3 style="margin-top:4px">種別</h3><div class="ch">'+T.map(function(x){return nvBtn("T",x[0],x[1],nvT==x[0])}).join("")+"</div>"+
 (nvT==""?'<div class="small" style="margin:-4px 0 6px">自動: イベント名に「団体」が入っていれば団体戦になります</div>':"")+
 (teamUi?'<h3>団体戦の形式'+(nvT==""?"（団体戦のとき）":"")+'</h3><div class="ch">'+TZF.map(function(f){return nvBtn("F",f.k,f.l,F.k==f.k)}).join("")+'</div><div class="small" style="background:var(--bg);padding:7px 9px;border-radius:8px;margin-bottom:6px"><b>構成</b>: '+esc(F.comp)+"<br><b>勝敗</b>: "+esc(F.rule)+"</div>":"")+
 '<h3>1試合のゲーム数</h3><div class="ch">'+[5,7,9].map(function(n){return nvBtn("G",n,n,nvG==n)}).join("")+"</div>"+
 '<button class="blk" onclick="nev()">＋ 新しいイベントを作成</button></div><div class="small" style="margin:6px 0">イベントを選んでください</div>';
 return h+db.ev.slice().sort(evCmp).map(function(e){var t=evTyL(e);return'<div class="card" style="cursor:pointer;display:flex;justify-content:space-between" onclick="oe(\''+e.id+'\')"><div><b>'+esc(e.name)+'</b><div class="small">📅 '+esc(e.date)+(t?" ／ "+t:"")+'</div></div><button onclick="event.stopPropagation();del(\'e\',\''+e.id+'\')">'+(cf==e.id?"もう一度で削除":"🗑")+"</button></div>"}).join("")};
nev=function(){var n=document.getElementById("en").value.trim();if(!n)return;
 var e={id:"e"+Date.now(),name:n,date:document.getElementById("ed").value.replace(/-0?/g,"/").replace(/\/0?/g,"/"),place:(document.getElementById("ep").value||"").trim(),gn:+nvG||7};
 if(nvT)e.ty=nvT;if(nvT=="t"||(!nvT&&/団体/.test(n)))e.tf=nvF||"p3";
 db.ev.unshift(e);eid=e.id;tb=0;tzv=null;tzs=null;tzed=null;tzcfg=false;nvT="";nvF="p3";nvG=7;nvN="";nvD="";nvP="";sv();render();wxLoad(e)};

/* ---- 既存関数への差し込み ---- */
var tzV0=vCourt;
vCourt=function(){var e=EVX();if(!e||evTy(e)!="t")return tzV0();
 if(tzv&&!tzState(tzv))tzv=null;
 var m=cm();if(m)return(m.tz?tzHdr(m):"")+entry(m);
 if(nc!=null)return tzForm(nc);
 if(tzv)return tzPage(tzv);
 return tzCourts()};
var tzRes0=vRes;vRes=function(){return tzResTop()+tzRes0()};
var tzRL0=RL;RL=function(m){var b=tzRL0(m);return m.tz?[b,tzLab(m.tz)].filter(Boolean).join(" "):b};
var tzFm00=fm0;fm0=function(){tzFm00();var e=EVX();if(e&&e.ty=="s")fm.mode="シングルス";else if(e&&e.ty=="d")fm.mode="ダブルス"};
evCat=function(id){var e=db.ev.find(function(x){return x.id==id}),n=e?e.name:"";return n.indexOf("練習")>=0?"練習":(n.indexOf("団体")>=0||evTy(e)=="t")?"団体":"公式他"};
var tzR0=render;render=function(){tzR0.apply(this,arguments);try{tzPost()}catch(e){}};

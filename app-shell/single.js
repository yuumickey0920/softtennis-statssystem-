/* ---- シングルス専用ライン／成績／アドバイス／サーフェス別／イベント編集／スクロール維持／向きの補正 ---- */
var LZD=LZ,LZMD=LZM,LZS=[],LZMS={},sgCtx=null,sgRK="";
(function(){var X=[62,127.33,192.67,258],Y=[20,112,230,348,440],RN=["奥・深い","奥・前","手前・前","手前・深い"],CN=["左","中央","右"];
 for(var r=0;r<4;r++)for(var q=0;q<3;q++)LZS.push({id:"r"+r+"c"+q,x:X[q],y:Y[r],w:X[q+1]-X[q],h:Y[r+1]-Y[r],n:RN[r]+CN[q],o:0});
 [[0,-16,20,"奥"],[1,440,474,"手前"]].forEach(function(e){for(var q=0;q<3;q++){var x0=q==0?-6:X[q],x1=q==2?326:X[q+1];LZS.push({id:"ob"+e[0]+"c"+q,x:x0,y:e[1],w:x1-x0,h:e[2]-e[1],n:e[3]+"バックアウト・"+CN[q],o:1})}});
 for(var r=0;r<4;r++){LZS.push({id:"os"+r+"L",x:-6,y:Y[r],w:68,h:Y[r+1]-Y[r],n:RN[r]+"・左サイドアウト",o:1});LZS.push({id:"os"+r+"R",x:258,y:Y[r],w:68,h:Y[r+1]-Y[r],n:RN[r]+"・右サイドアウト",o:1})}
 LZS.forEach(function(z){LZMS[z.id]=z})})();
function lzUse(on){if(on){LZ=LZS;LZM=LZMS}else{LZ=LZD;LZM=LZMD}}
function sgMatch(){try{if(typeof pe!="undefined"&&pe)return db.ms.find(function(x){return x.id==pe.id})||null;if(typeof mid!="undefined"&&mid)return cm()}catch(e){}return null}
function sgOn(){if(sgCtx!=null)return sgCtx;var m=sgMatch();if(m)return!!m.sg;return anKF?anKF=="s":anKind=="s"}
var sgCl0=courtLines;courtLines=function(){lzUse(sgOn());if(!sgOn())return sgCl0.apply(this,arguments);
 var L=function(x1,y1,x2,y2,w){return'<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="var(--sub)" stroke-width="'+(w||1.2)+'"/>'};
 return'<rect x="30" y="20" width="260" height="420" fill="#999" fill-opacity=".07" stroke="var(--sub)" stroke-width="1" stroke-dasharray="4 3" stroke-opacity=".6"/><rect x="62" y="20" width="196" height="420" fill="#4a8f5c" fill-opacity=".2" stroke="var(--sub)" stroke-width="1.8"/>'+L(62,112,258,112)+L(62,348,258,348)+L(160,112,160,348)+L(160,20,160,30)+L(160,430,160,440)+'<line x1="18" y1="230" x2="302" y2="230" stroke="var(--tx)" stroke-width="3"/><text x="160" y="224" font-size="9" text-anchor="middle" fill="var(--sub)">ネット</text><text x="46" y="60" font-size="6" text-anchor="middle" fill="var(--sub)" pointer-events="none">ダブルスのみ</text><text x="274" y="60" font-size="6" text-anchor="middle" fill="var(--sub)" pointer-events="none">ダブルスのみ</text>'};
var sgLs0=landSel;landSel=function(cur,fn){lzUse(sgOn());var h=sgLs0.apply(this,arguments);if(sgOn())h+='<div class="small" style="text-align:center">🎾 シングルス：内側のラインが境界です。外側（ダブルスの通路）はサイドアウトになります。</div>';return h};
var sgLm0=landMap;landMap=function(F){lzUse(sgOn());return sgLm0.apply(this,arguments)};
var sgCo0=court;court=function(F,t){lzUse(sgOn());var h=sgCo0.apply(this,arguments);return h&&sgOn()?h.replace("線: 外側=ダブルスサイドライン／内側=サービスサイドライン／サービスライン／センターサービスライン","線: 内側のライン=シングルスサイドライン（外側の点線=ダブルス用で、シングルスでは外）／サービスライン／センターサービスライン"):h};
var sgWp0=wpChart;wpChart=function(m){sgCtx=!!m.sg;return sgWp0.apply(this,arguments)};
var sgVr0=vRes;vRes=function(){try{return sgVr0.apply(this,arguments)}finally{sgCtx=null}};

/* ---- ポイントにシングルス・サーフェスの印を付ける ---- */
function sgSurf(m){var e=db.ev.find(function(x){return x.id==m.ev});return e&&e.surf||""}
var sgCa0=calc;calc=function(m){var c=sgCa0.apply(this,arguments);if(c&&c.pts&&c.pts.length&&!c.pts.sgT){c.pts.sgT=1;var s=sgSurf(m),g=!!m.sg;c.pts.forEach(function(x){x.sgm=g;x.sfc=s})}return c};

/* ---- アドバイス（シングルス用・サーフェス別） ---- */
function sgKind(P){var s=0;P.forEach(function(x){if(x.sgm)s++});return P.length&&s*2>P.length?"s":"d"}
function sgAdv(P,n){var o=[],mine=function(x){return x.pl<2&&(!n||x.pn==n)},sv=P.filter(function(x){return x.st==0&&(!n||(x.nm&&x.nm[x.sp]==n))}),f1=sv.filter(function(x){return x.f}).length,svw=sv.filter(function(x){return x.wt==0}).length,
 rc=P.filter(function(x){return x.st==1}),rw=rc.filter(function(x){return x.wt==0}).length,E=P.filter(function(x){return mine(x)&&x.k=="e"}),W=P.filter(function(x){return mine(x)&&x.k=="w"}),t;
 if(sv.length>=3&&f1/sv.length<0.6)o.push("1stサーブ入り率が"+pc(f1,sv.length)+"。シングルスは1人で広いコートを守るので、まず入れてラリーの主導権を。");
 else if(sv.length>=5&&f1/sv.length>=0.75)o.push("👍 1stサーブ入り率 "+pc(f1,sv.length)+"。サーブが安定しています。");
 if(sv.length>=5&&svw/sv.length<0.45)o.push("サーブ時の得点率が"+pc(svw,sv.length)+"。サーブの次の1球（3球目）の展開を準備しておこう。");
 if(rc.length>=5&&rw/rc.length<0.4)o.push("レシーブ時の得点率が"+pc(rw,rc.length)+"。深く返してコースを散らし、先に崩されないように。");
 var df=E.filter(function(x){return x.m=="ダブルフォールト"}).length;if(df>=2)o.push("ダブルフォールト"+df+"回。2ndは回転と確率を重視。");
 if(E.length>W.length&&E.length>=3)o.push("ミス("+E.length+")が決定("+W.length+")を上回っています。シングルスは我慢比べ。深く確実につなぐ意識を。");
 t=tp(E.filter(function(x){return x.m!="ダブルフォールト"}),"m");if(t&&t[1]>=2)o.push(mmTxt(t[0],t[1]));
 t=tp(E,"s");if(t&&t[1]>=2)o.push("「"+t[0]+"」のミスが"+t[1]+"回。このショットの選択を見直しましょう。");
 var so=E.filter(function(x){return/^os/.test(x.lp||"")}).length;if(so>=2)o.push("サイドアウトが"+so+"回。シングルスのサイドラインは内側のライン（ダブルスの通路は外）。コースの余裕を。");
 var bo=E.filter(function(x){return/^ob/.test(x.lp||"")}).length;if(bo>=3)o.push("バックアウトが"+bo+"回。ベースライン手前を狙う深さの感覚を確認。");
 t=tp(E,"h");if(t&&t[1]>=2)o.push(t[0]+"側のミスが"+t[1]+"回。この側の練習を。");
 t=tp(P.filter(function(x){return x.pl>=2&&x.k=="w"}),"c");if(t&&t[1]>=2)o.push("相手は「"+t[0]+"」で"+t[1]+"回決めています。事前にケアを。");
 t=tp(W,"s");if(t&&t[1]>=2)o.push("👍 「"+t[0]+"」が武器("+t[1]+"回決定)。シングルスでもここを軸に！");
 if(!o.length)o.push(P.length<6?"まだデータが少ない。思い切ってプレーしよう！":"大きな課題は見当たりません。安定感を維持しましょう！");return o}
var SFT={"オムニコート":"オムニ（砂入り人工芝）は足が滑りやすく、バウンドは低め。低く沈む球とネット前の詰めが効きます。足元を踏ん張れる準備を。","ハードコート":"ハードはバウンドが高く速い。サーブや強打が生きる反面、足腰の負担は大きめ。準備を早く、展開を速く。","クレーコート":"クレーはバウンドが遅く高く弾む。ラリーが長くなるので粘り強さを。ロブや深い球で時間を作る展開を。","インドアコート":"インドアは風がなくボールが伸びやすい。精度の高い配球で、アウトしやすいので距離感を確認。"};
function sfAdv(P,n){var o=[],by={};P.forEach(function(x){if(!x.sfc)return;var b=by[x.sfc]=by[x.sfc]||{n:0,w:0,E:[],W:[]};b.n++;if(x.wt==0)b.w++;if(x.pl<2&&(!n||x.pn==n)){if(x.k=="e")b.E.push(x);else if(x.k=="w")b.W.push(x)}});
 var ks=Object.keys(by).filter(function(k){return by[k].n>=10}).sort(function(a,b){return by[b].n-by[a].n});if(!ks.length)return o;
 var s=ks[0],b=by[s],t;if(SFT[s])o.push("🏟 "+s+"："+SFT[s]);
 t=tp(b.E,"s");if(t&&t[1]>=2)o.push("🏟 "+s+"では「"+t[0]+"」のミスが"+t[1]+"回。このコートでは選択を見直そう。");
 t=tp(b.W,"s");if(t&&t[1]>=2)o.push("🏟 "+s+"では「"+t[0]+"」が"+t[1]+"回決まっています。このコートの武器に。");
 if(ks.length>=2){var r=ks.map(function(k){return{k:k,v:by[k].w/by[k].n}}).sort(function(a,b){return b.v-a.v}),hi=r[0],lo=r[r.length-1];if(hi.v-lo.v>=0.15)o.push("🏟 サーフェス別の得点率："+hi.k+" "+Math.round(hi.v*100)+"%／"+lo.k+" "+Math.round(lo.v*100)+"%。"+lo.k+"での対策を。")}
 return o}
function sgAdvMerge(o,x){if(!x.length)return o;return o.filter(function(l){return!/^(大きな課題は見当たりません|まだデータが少ない|安定したプレー)/.test(l)}).concat(x)}
var sgAv0=adv;adv=function(P){var o=sgKind(P)=="s"?sgAdv(P,null):sgAv0.apply(this,arguments);return sgAdvMerge(o,sfAdv(P,null))};
var sgPa0=padv;padv=function(P,n){var o=sgKind(P)=="s"?sgAdv(P,n):sgPa0.apply(this,arguments);return sgAdvMerge(o,sfAdv(P,n))};

/* ---- ランク（シングルス用: ペア項目なし） ---- */
var sgAp0=anParts;anParts=function(itk,pair){var p=sgAp0.apply(this,arguments);if(pair||sgRK!="s")return p;
 return p.filter(function(q){return q.k!="svp"&&q.k!="rvp"}).map(function(q){if(q.k=="svo"){q.w=.5;q.l="サーブ時の決定"}if(q.k=="rvo"){q.w=1;q.l="レシーブ時の決定"}return q})};
var sgRa0=anRanks;anRanks=function(kind,pair){var k=pair?"d":(kind||anKF||anKind),o=sgRK;sgRK=k;try{return sgRa0.apply(this,arguments)}finally{sgRK=o}};
var sgBx0=anBox;anBox=function(k,pair,kind){var h=sgBx0.apply(this,arguments);if(pair||(kind||anKF||anKind)!="s")return h;
 return h.replace(/<details class="small"[\s\S]*<\/details>/,'<details class="small" onclick="event.stopPropagation()"><summary>ランクの決め方（シングルス）</summary><div>シングルスの試合だけを使って自動計算します（ペアの項目はありません）。<br><b>サーブ</b>＝1stサーブの入る確率と、サーブした時の決定率（半分ずつ）。<br><b>レシーブ</b>＝レシーブした時の決定率。<br><b>爆発力</b>＝逆転が必要な場面・大一番（準々決勝から先とファイナルゲーム）・格上相手での、得点率と決定率。'+AN_EMIN+'本以上ある場面を使います。<br><b>攻撃</b>＝決めた割合。<b>守り</b>＝自分のミスで終わらなかった割合。<b>駆け引き</b>＝勝負どころの得点率と決定打の打ち分け。<br><b>評価のしかた</b>: まず目安の値と比べた「基準」評価、'+AN_MINP+'人以上そろうと他の選手との「比較」評価を半分加えます。</div></details>')};

/* ---- 選手一覧: 選んだ種目（ダブルス／シングルス）の結果がある選手だけ ---- */
var sgPl0=plHtml;plHtml=function(){var s=this,a=arguments;return anWith(anKind,function(){return sgPl0.apply(s,a)})};
var sgVp0=vPl;vPl=function(){var s=this,a=arguments;return anWith(anKind,function(){return sgVp0.apply(s,a)})};

/* ---- サーフェス別の試合成績 ---- */
function sgMe(m){return obOwnSide(m,0)||m.mine!==false?0:(obOwnSide(m,1)?1:0)}
function sfRows(){var o={},P={};LM().forEach(function(m){var c=calc(m),t=sgMe(m),s=sgSurf(m)||"未設定",r=o[s]=o[s]||{n:0,w:0,l:0,pw:0,pt:0};
  c.pts.forEach(function(x){r.pt++;if(x.wt==t)r.pw++});
  if(!c.over)return;r.n++;var win=c.over==t+1;win?r.w++:r.l++;
  (t?m.b:m.a).forEach(function(nm){nm=String(nm||"").trim();if(!nm||/未入力/.test(nm))return;var q=P[nm]=P[nm]||{};var z=q[s]=q[s]||[0,0];win?z[0]++:z[1]++})});
 return{o:o,P:P}}
function sfCard(){var R=sfRows(),ks=SURF.concat(["未設定"]).filter(function(k){return R.o[k]&&(R.o[k].n||R.o[k].pt)});if(!ks.length)return"";
 var lab=anKind=="s"?"シングルス":"ダブルス",th='<th style="text-align:left">',t='<div class="sc"><table><tr>'+th+'サーフェス</th><th>試合</th><th>勝-敗</th><th>勝率</th><th>得点率</th></tr>'+ks.map(function(k){var r=R.o[k];return'<tr><td style="text-align:left">'+esc(k)+"</td><td>"+r.n+"</td><td>"+r.w+"-"+r.l+"</td><td>"+pc(r.w,r.n)+"</td><td>"+pc(r.pw,r.pt)+"</td></tr>"}).join("")+"</table></div>",
 names=Object.keys(R.P).sort(function(a,b){var f=function(n){return Object.keys(R.P[n]).reduce(function(s,k){return s+R.P[n][k][0]+R.P[n][k][1]},0)};return f(b)-f(a)}),
 pt=names.length?'<details style="margin-top:6px"><summary class="small">選手別（勝-敗）</summary><div class="sc"><table><tr>'+th+"選手</th>"+ks.map(function(k){return"<th>"+esc(k.replace("コート",""))+"</th>"}).join("")+"</tr>"+names.map(function(n){return'<tr><td style="text-align:left">'+esc(n)+"</td>"+ks.map(function(k){var z=R.P[n][k];return"<td>"+(z?z[0]+"-"+z[1]:"")+"</td>"}).join("")+"</tr>"}).join("")+"</table></div></details>":"";
 return'<div class="card" data-sfs="1"><b>🏟 サーフェス別の試合成績</b> <span class="small">'+lab+'・今の絞り込みの範囲／自チーム</span>'+t+pt+"</div>"}
var sgVs0=vStat;vStat=function(){var s=this,a=arguments,h=sgVs0.apply(s,a),c=anWith(anKind,sfCard);return c+h};

/* ---- イベント設定（名前・日付・場所・サーフェス・ゲーム数） ---- */
function sgEvClose(){var m=document.getElementById("sgEvM");if(m)m.parentNode.removeChild(m)}
function sgEvForm(){var e=db.ev.find(function(x){return x.id==eid});if(!e)return;sgEvClose();
 var p=String(e.date||"").split(/[\/\-]/),d=p.length==3?p[0]+"-"+("0"+p[1]).slice(-2)+"-"+("0"+p[2]).slice(-2):"",S=function(l){return'<div class="small" style="margin:8px 0 2px">'+l+"</div>"},I='style="width:100%;box-sizing:border-box"';
 var h='<div id="sgEvM" style="position:fixed;left:0;top:0;right:0;bottom:0;background:rgba(0,0,0,.5);z-index:9999;overflow:auto;padding:14px"><div class="card" style="max-width:420px;margin:0 auto"><b>✏️ イベントの設定</b>'+
 S("イベント名")+'<input id="sgE_n" '+I+' value="'+esc(e.name||"")+'">'+S("日付")+'<input id="sgE_d" type="date" '+I+' value="'+d+'">'+S("場所（空欄で削除）")+'<input id="sgE_p" '+I+' value="'+esc(e.place||"")+'">'+
 S("サーフェス")+'<select id="sgE_s" '+I+'><option value="">未設定</option>'+SURF.map(function(s){return'<option value="'+s+'"'+(e.surf==s?" selected":"")+">"+s+"</option>"}).join("")+"</select>"+
 S("試合の種類（大会記録に載せるか）")+'<select id="sgE_o" '+I+'><option value="">自動（名前に「練習」を含むと練習試合）</option><option value="1"'+(e.off===true?" selected":"")+'>公式戦</option><option value="0"'+(e.off===false?" selected":"")+'>練習試合</option></select>'+S("1試合のゲーム数（初期値）")+'<select id="sgE_g" '+I+'>'+[5,7,9].map(function(g){return'<option value="'+g+'"'+((e.gn||7)==g?" selected":"")+">"+g+"ゲーム</option>"}).join("")+'</select><label class="small" style="display:block;margin-top:4px"><input id="sgE_a" type="checkbox"> 既存の試合もこのゲーム数に変更（記録済みの得点は変わりません）</label>'+
 '<div class="row" style="margin-top:12px"><button class="on" onclick="sgEvSave()">保存</button><button onclick="sgEvClose()">キャンセル</button></div></div></div>';
 document.body.insertAdjacentHTML("beforeend",h)}
function sgEvSave(){var e=db.ev.find(function(x){return x.id==eid});if(!e){sgEvClose();return}var $=function(i){return document.getElementById(i)},n=$("sgE_n").value.trim();if(!n){alert("イベント名を入力してください");return}
 e.name=n;var d=$("sgE_d").value;if(d)e.date=d.replace(/-/g,"/").replace(/\/0/g,"/");
 var pl=$("sgE_p").value.trim();if(pl!=(e.place||"")){e.place=pl;e.wx=null;e.geo=null;e.wxT=0}
 var s=$("sgE_s").value;if(s)e.surf=s;else delete e.surf;var o=$("sgE_o").value;if(o==="1")e.off=true;else if(o==="0")e.off=false;else delete e.off;
 var g=+$("sgE_g").value;if(g!=(e.gn||7)||$("sgE_a").checked){e.gn=g;if($("sgE_a").checked)db.ms.forEach(function(m){if(m.ev==e.id&&!m.ro)m.n=g})}
 sgEvClose();sv();render();if(e.place&&typeof wxLoad=="function")wxLoad(e)}
evEdit=sgEvForm;

/* ---- 入力の向きをそろえる（手前・奥の両方から打つ試合） ---- */
function sgFix(x){if(!x||x.pl==null)return;var n=ctNorm(x);if(n!==x){if(n.hp)x.hp=n.hp;if(n.lp)x.lp=n.lp}
 if(LZMD[x.hp]&&LZMD[x.lp]&&(x.k=="w"||/アウト/.test(x.m||""))&&ctHalf(x.lp)==(x.pl<2?1:0))x.lp=ctRot(x.lp)}
var sgRec0=rec;rec=function(){var m=cm(),n=m?m.log.length:0;sgRec0.apply(this,arguments);if(m&&m.log.length>n){sgFix(m.log[m.log.length-1]);sv()}};
var sgPes0=pes;pes=function(){var id=pe&&pe.id,i=pe&&pe.i;sgPes0.apply(this,arguments);var m=db.ms.find(function(x){return x.id==id});if(m&&m.log[i]){sgFix(m.log[i]);sv()}};

/* ---- 画面の位置を保つ／編集ボタン ---- */
var sgOpen=0,sgPe_0=pe_;pe_=function(){sgOpen=1;return sgPe_0.apply(this,arguments)};
var sgRn0=render;render=function(){var pre=!!(typeof pe!="undefined"&&pe),y=window.pageYOffset||document.documentElement.scrollTop||0,lg=document.querySelector('#v div[style*="max-height:380px"]'),ly=lg?lg.scrollTop:0,op=sgOpen;sgOpen=0;
 sgCtx=null;sgRn0.apply(this,arguments);
 var eb=document.querySelector("#eb .evb span:last-child");if(eb&&!eb.querySelector("[data-sgev]"))eb.insertAdjacentHTML("afterbegin",'<button data-sgev="1" onclick="sgEvForm()">✏️編集</button>');
 var on=!!(typeof pe!="undefined"&&pe);
 if(op&&on){var f=document.querySelector("#v .card[style*='border-color:var(--ac)']");if(f&&f.scrollIntoView)f.scrollIntoView({block:"center"})}
 else if(pre||on){window.scrollTo(0,y);var l2=document.querySelector('#v div[style*="max-height:380px"]');if(l2)l2.scrollTop=ly}};

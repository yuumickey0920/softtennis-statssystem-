/* ---- v27: 自チームのイベント／大会結果（他チームのみ）の区分、試合結果の自チーム優先表示、ポイント表示 ---- */

/* ゲームカウント下のポイント: アドバンテージ側は「A」、それ以外は実際に取ったポイント数（デュース後も 4-4, 5-5 と増える） */
ptx=function(c,i){var s=c.p;if(c.fin||s[0]<3||s[1]<3||s[0]==s[1])return s[i];return s[i]>s[1-i]?"A":s[i]};

function spOwnM(m){return MN(m)||obOwnMatch(m)}
/* 勝ち上がり表などの「所属 選手名・選手名」またはチーム名 */
function spOwnStr(s){var x=String(s||""),i=x.lastIndexOf(" ");return!!x&&(isOur(x)||(i>0&&x.slice(i+1).split("・").some(function(n){return obOwnKey(x.slice(0,i)+"|"+n)})))}
/* "own"=自チームが出たイベント / "other"=大会結果。1日目・2日目はまとめて判定。結果がまだ無いイベントは作成時の指定に従う */
function spEvKinds(){var G=rsGroups(),by={},K={};db.ms.forEach(function(m){var o=by[m.ev]=by[m.ev]||{has:0,own:0};o.has=1;if(!o.own&&spOwnM(m))o.own=1});
 db.ev.forEach(function(e){var has=0,own=0;((G[e.id]&&G[e.id].ids)||[e.id]).forEach(function(id){var o=by[id],q=db.ev.find(function(x){return x.id==id});if(o){has=1;own=own||o.own}
   ((q&&q.bk&&q.bk.m)||[]).forEach(function(r){if(!r.a&&!r.b)return;has=1;if(!own&&(spOwnStr(r.a)||spOwnStr(r.b)))own=1})});
  K[e.id]=has?(own?"own":"other"):(e.kind=="o"?"other":"own")});return K}
var SP_L={own:"🟩 自チームのイベント",other:"📋 大会結果（自チームの出場なし）"};
function spHead(t,n){return'<h3 data-sp="1" style="margin:12px 0 6px">'+t+' <span class="small">（'+n+"）</span></h3>"}

/* イベント選択の一覧 */
var nvKind=false;
var spEv0=vEv;vEv=function(){var t=document.createElement("div");t.innerHTML=spEv0.apply(this,arguments);
 var btn=t.querySelector('button[onclick="nev()"]');
 if(btn)btn.insertAdjacentHTML("beforebegin",'<label style="display:flex;align-items:center;gap:10px;margin:4px 0 10px;cursor:pointer"><input type="checkbox" id="nvk" style="width:22px;height:22px;margin:0;flex:none"'+(nvKind?" checked":"")+' onchange="nvKind=this.checked"><span style="font-size:15px;color:var(--tx)">大会結果として作成（自チームは出場しない）<span class="small" style="display:block">結果を入力すると、自チームの出場の有無で自動で分かれます。</span></span></label>');
 var cards=[].filter.call(t.children,function(e){return/^oe\(/.test(e.getAttribute("onclick")||"")});
 if(cards.length){var K=spEvKinds(),end=document.createComment("sp");t.insertBefore(end,cards[0]);
  ["own","other"].forEach(function(k){var l=cards.filter(function(e){return K[e.getAttribute("onclick").split("'")[1]]==k});if(!l.length)return;
   var h=document.createElement("div");h.innerHTML=spHead(SP_L[k],l.length);t.insertBefore(h.firstChild,end);l.forEach(function(e){e.setAttribute("data-spk",k);t.insertBefore(e,end)})})}
 return t.innerHTML};
var spNev0=nev;nev=function(){var k=nvKind,n=db.ev.length;spNev0.apply(this,arguments);if(db.ev.length>n){nvKind=false;if(k){db.ev[0].kind="o";sv();render()}}};
/* 大会の絞り込みメニュー */
evSel=function(val,fn){var K=spEvKinds(),l=db.ev.slice().sort(evCmp);
 return'<select style="margin:0" onchange="'+fn+'(this.value)"><option value="">全大会</option>'+["own","other"].map(function(k){var a=l.filter(function(e){return K[e.id]==k});
  return a.length?'<optgroup label="'+SP_L[k]+'">'+a.map(function(e){return'<option value="'+e.id+'"'+(val==e.id?" selected":"")+">"+esc(e.date+" "+e.name)+"</option>"}).join("")+"</optgroup>":""}).join("")+"</select>"};

/* 試合結果: 自チームの試合を上にまとめ、その下に他チーム同士の試合 */
var SP_M=["🟩 自チームの試合","📋 他チーム同士の試合"];
function spRows(tbl,isOwnRow){var rows=[].slice.call(tbl.rows,1);if(!rows.length)return;var body=rows[0].parentNode,n=tbl.rows[0].cells.length,own=rows.map(isOwnRow);
 [true,false].forEach(function(v,g){var l=rows.filter(function(r,i){return own[i]==v});if(!l.length)return;
  var tr=document.createElement("tr");tr.setAttribute("data-sp","1");tr.innerHTML='<td colspan="'+n+'" style="font-weight:700;text-align:left">'+SP_M[g]+"（"+l.length+"）</td>";body.appendChild(tr);l.forEach(function(r){body.appendChild(r)})})}
var spVr0=vRes;vRes=function(){var t=document.createElement("div");t.innerHTML=spVr0.apply(this,arguments);
 var l=db.ms.filter(function(m){return m.ev==eid&&GF(m)}),items=[];
 l.forEach(function(m){var b=t.querySelector('button[onclick="shrOpen(\'m\',\''+m.id+'\')"]'),c=b&&b.closest(".card");if(c&&c.parentNode==t){if(spOwnM(m))[].forEach.call(c.querySelectorAll("span.small"),function(s){if(/※他校の試合$/.test(s.textContent))s.textContent=s.textContent.replace(" ※他校の試合","")});items.push({own:spOwnM(m),c:c})}});
 if(items.length){var end=document.createComment("sp");t.insertBefore(end,items[0].c);
  [true,false].forEach(function(v,g){var a=items.filter(function(x){return x.own==v});if(!a.length)return;var h=document.createElement("div");h.innerHTML=spHead(SP_M[g],a.length+"試合");t.insertBefore(h.firstChild,end);a.forEach(function(x){t.insertBefore(x.c,end)})})}
 [].forEach.call(t.querySelectorAll("table"),function(x){var th=x.querySelectorAll("tr:first-child th");if(!th.length)return;
  if(th[0].textContent=="コート"&&x.rows.length==l.length+1)spRows(x,function(r,i){return spOwnM(l[i])});
  else if(th[0].textContent=="No"&&th[1]&&th[1].textContent=="回戦等")spRows(x,function(r){return/63, ?138, ?69/.test(r.getAttribute("style")||"")})});
 return t.innerHTML};

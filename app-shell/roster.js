/* ---- 選手の事前登録（試合の入力なし）／チームの新規作成／同名選手のスタッツ共有（管理者） ---- */

/* 選手: 試合がなくても名前・プロフィールを登録できる（db.pf[キー].rs=1 の印で、設定と同じ仕組みで同期される） */
var rsOn=false,rsQ="";
function rsAll(){var o=plist(db.ms);Object.keys(db.pf||{}).forEach(function(k){var f=db.pf[k];if(f&&f.rs&&!o[k]){var i=k.indexOf("|");o[k]={k:k,n:k.slice(i+1),s:k.slice(0,i),r:[],old:[]}}});return o}
function rsAdd(){var n=document.getElementById("rsn").value.trim(),s=document.getElementById("rss").value.trim()||OUR,m=document.getElementById("rsm");if(!n){m.textContent="名前を入力してください";return}
 var k=AL(s+"|"+n);if(rsAll()[k]){m.textContent="すでに登録されています。下の一覧から編集できます";pfe=k;render();return}
 pfRaw(k).rs=1;pfe=k;sv();render()}
function rsDel(k){var p=rsAll()[k];if(!p||p.r.length)return;if(!confirm("「"+p.n+"」の登録を削除します。よろしいですか？"))return;delete db.pf[k];if(pfe==k)pfe=null;sv();render()}
function rsCard(p){var k=esc(p.k);return'<div class="card" style="margin:6px 0"><div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline"><b style="font-size:17px">'+esc(p.n)+'</b><span class="small">🏫 '+esc(p.s)+" ・ "+(p.r.length?p.r.length+"試合":"試合なし")+"</span></div>"+pfBox(p)+(p.r.length?"":'<button data-k="'+k+'" style="margin-top:6px" onclick="rsDel(this.dataset.k)">🗑 登録を削除</button>')+"</div>"}
function vRoster(){var all=rsAll(),sc={};Object.keys(all).forEach(function(k){sc[all[k].s]=1});
 var ks=Object.keys(all).filter(function(k){return!rsQ||(all[k].n+all[k].s).indexOf(rsQ)>=0}).sort(function(a,b){var A=all[a],B=all[b];return((A.s==OUR?0:1)-(B.s==OUR?0:1))||A.s.localeCompare(B.s,"ja")||A.n.localeCompare(B.n,"ja")});
 return'<div class="row" style="margin-bottom:8px"><button onclick="rsOn=false;pfe=null;render()">← イベント選択に戻る</button></div><div class="card"><b>➕ 選手を追加</b><div class="small">試合を入力しなくても、名前とプロフィールを先に登録できます。あとで試合に同じ名前・所属で入力すると、同じ選手として扱われます。</div><label>名前</label><input id="rsn" placeholder="例: 山田 太郎"><label>所属（空欄なら '+esc(OUR)+'）</label><input id="rss" list="rsl" placeholder="'+esc(OUR)+'"><datalist id="rsl">'+Object.keys(sc).map(function(s){return'<option value="'+esc(s)+'">'}).join("")+'</datalist><button class="blk" onclick="rsAdd()">追加してプロフィールを入力</button><div id="rsm" class="small" style="color:var(--r)"></div></div>'+
 '<input placeholder="🔍 名前・所属で絞り込み" value="'+esc(rsQ)+'" onchange="rsQ=this.value.trim();render()" style="margin:6px 0">'+(ks.length?ks.map(function(k){return rsCard(all[k])}).join(""):'<div class="card small">登録された選手はまだいません。</div>')}
var rsEv0=vEv;vEv=function(){if(rsOn)return vRoster();return'<button style="width:100%;margin-bottom:8px" onclick="rsOn=true;pfe=null;render()">👥 選手の登録・プロフィール <span class="small">（試合を入力しなくてもOK）</span></button>'+rsEv0.apply(this,arguments)};
var rsRr0=rr;rr=function(){if(rsOn&&!eid){render();return}return rsRr0.apply(this,arguments)};
/* 選手一覧にも、試合のない登録選手を出す */
var rsVp0=vPl;vPl=function(){var h=rsVp0.apply(this,arguments);if(typeof SHARE!="undefined"&&SHARE)return h;var all=rsAll(),ks=Object.keys(all).filter(function(k){return!all[k].r.length&&(db.pf[k]||{}).rs});
 return h+'<div class="card" style="margin-top:10px"><b>🧑 試合のない登録選手</b> <span class="small">('+ks.length+')</span><div class="row" style="margin:6px 0"><button onclick="eid=null;rsOn=true;pfe=null;render()">➕ 選手を追加・編集</button></div>'+(ks.length?ks.map(function(k){return rsCard(all[k])}).join(""):'<div class="small">試合を入力していない選手を登録すると、ここに出ます。</div>')+"</div>"};

/* チームの新規作成（ログイン画面） */
var tnOpen=false;
var tnShow0=showLogin;showLogin=function(){tnShow0.apply(this,arguments);var v=document.getElementById("v");if(!v||!document.getElementById("lc"))return;
 v.insertAdjacentHTML("beforeend",'<div class="card" style="margin-top:12px">'+(tnOpen?'<b>🆕 チームを新規作成</b><div class="small">チーム名とチームコードを決めて作成します。コードは、チームのみなさんがログインするときに使います（英数字・-・_ の3〜32文字。空欄なら自動で作ります）。</div><label>チーム名</label><input id="tnn" placeholder="例: 〇〇高校ソフトテニス部"><label>チームコード（自分たちで決める）</label><input id="tnc" placeholder="例: MYTEAM2026" autocapitalize="characters" autocomplete="off"><button class="blk" id="tnb" onclick="tnDo()">作成してログイン</button><div id="tnm" class="small" style="color:var(--r);margin-top:6px"></div><button style="margin-top:6px" onclick="tnOpen=false;showLogin()">やめる</button>':'<button style="width:100%" onclick="tnOpen=true;showLogin()">🆕 チームを新規作成</button><div class="small" style="margin-top:6px">チームコードをお持ちでない場合は、ここから自分たちで作れます。</div>')+"</div>")};
function tnDo(){var n=document.getElementById("tnn").value.trim(),c=document.getElementById("tnc").value.trim(),m=document.getElementById("tnm"),b=document.getElementById("tnb");if(!n){m.textContent="チーム名を入力してください";return}
 var k=document.getElementById("lk");ssSet("st3tmp",k&&k.checked?null:"1");b.disabled=true;m.textContent="作成中…";
 apiJ("/api/auth","POST",{register:true,name:n,code:c},"").then(function(d){lsSet("st3own",JSON.stringify({tok:d.token,tid:d.team.id,name:d.team.name}));ssSet("st3ctx",null);alert("チームを作成しました。\n\nチーム名: "+d.team.name+"\nチームコード: "+d.code+"\n\nこのコードをチームのみなさんに伝えてください（忘れないよう控えておいてください）。");location.reload()}).catch(function(e){b.disabled=false;m.textContent=e.message||"作成できませんでした"})}

/* 管理画面: 同名の選手のスタッツ共有（管理者のみ） */
function admDups(){ADM.dm="同名の選手を探しています…";adminRender();admCall({act:"dups"},function(d){ADM.du=d;ADM.dm="";adminRender()})}
function admShare(name,from,to){var t=function(id){return(ADM.t.find(function(x){return x.id==id})||{}).name||id},f=t(from),g=t(to);
 if(!confirm("【確認】\n「"+f+"」の「"+name+"」さんの試合・大会の記録（スタッツ）を、「"+g+"」にコピーして共有します。\n\n・「"+g+"」のチームでも、同名の選手として見られるようになります\n・元のデータは変わりません\n・あとから解除できます\n\n実行しますか？"))return;
 ADM.dm="コピー中…";adminRender();admCall({act:"share",name:name,from:from,to:to},function(d){ADM.dm="コピーしました（試合 "+d.matches+"件・大会 "+d.events+"件）";admDups()})}
function admUnshare(name,from,to){var t=function(id){return(ADM.t.find(function(x){return x.id==id})||{}).name||id};
 if(!confirm("「"+t(to)+"」にコピーした「"+t(from)+"」の「"+name+"」さんの記録を削除して、共有を解除します。よろしいですか？（元のチームのデータは変わりません）"))return;
 ADM.dm="解除中…";adminRender();admCall({act:"unshare",name:name,from:from,to:to},function(d){ADM.dm="共有を解除しました（"+d.removed+"件）";admDups()})}
var tnAdm0=adminRender;adminRender=function(){tnAdm0.apply(this,arguments);var v=document.getElementById("v");if(!v||!ADM||!ADM.t||!ADM.t.length)return;var d=ADM.du,h='<div class="card"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b>🔗 同名の選手のスタッツ共有</b><button onclick="admDups()">'+(d?"🔄 再検索":"🔍 探す")+'</button></div><div class="small">複数のチームに同じ名前の選手（現役・OB・OGどちらでも）がいる場合、片方のチームの試合・大会の記録をもう片方にコピーして見られるようにします。管理者だけが操作できます。</div>';
 if(ADM.dm)h+='<div class="small" style="color:#e0a020;margin-top:4px">'+esc(ADM.dm)+"</div>";
 if(d){if(!d.dups.length)h+='<div class="small" style="margin-top:6px">複数のチームに同じ名前の選手は見つかりませんでした。</div>';
  d.dups.forEach(function(x){h+='<div style="border-top:1px solid var(--bd);margin-top:8px;padding-top:6px"><b>'+esc(x.name)+'</b> <span class="small">'+x.teams.map(function(t){return esc(t.name)+"（"+t.n+"試合）"}).join(" ／ ")+'</span><div class="row" style="flex-wrap:wrap;margin-top:4px">'+
   x.teams.map(function(a){return x.teams.filter(function(b){return b.id!=a.id}).map(function(b){return'<button style="font-size:12px" data-n="'+esc(x.name)+'" data-f="'+a.id+'" data-t="'+b.id+'" onclick="admShare(this.dataset.n,this.dataset.f,this.dataset.t)">'+esc(a.name)+" → "+esc(b.name)+"</button>"}).join("")}).join("")+"</div></div>"});
  if(d.shares.length)h+='<div style="margin-top:10px"><b>共有中</b>'+d.shares.map(function(s){var t=function(id){return(ADM.t.find(function(z){return z.id==id})||{}).name||id};return'<div class="br" style="align-items:center;gap:6px"><span style="flex:1;min-width:0;font-size:13px">'+esc(s.name)+" : "+esc(t(s.from))+" → "+esc(t(s.to))+' <span class="small">（'+s.n+'試合）</span></span><button style="font-size:12px" data-n="'+esc(s.name)+'" data-f="'+s.from+'" data-t="'+s.to+'" onclick="admUnshare(this.dataset.n,this.dataset.f,this.dataset.t)">解除</button></div>'}).join("")+"</div>"}
 h+="</div>";var lo=v.querySelector('button[onclick="logout()"]');if(lo)lo.insertAdjacentHTML("beforebegin",h);else v.insertAdjacentHTML("beforeend",h)};

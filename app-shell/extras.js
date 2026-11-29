/* ---- v21: 場所の表示名・端末のマップ／天気アプリ連携・大会アルバム ----
   e.place は地点の検索に使う文字、e.pn は画面に出す名前（任意）。 */
function exPlat(){var u=navigator.userAgent||"";if(/iPhone|iPad|iPod|Macintosh/.test(u))return"apple";return/Android/.test(u)?"android":"other"}
function exName(e){return e.pn||e.place}
function exMapUrl(e){var n=encodeURIComponent(exName(e)),g=e.geo,ll=g?g.lat+","+g.lon:"",p=exPlat();
 if(p=="apple")return"https://maps.apple.com/?q="+(g?n+"&ll="+ll:encodeURIComponent(e.place));
 if(p=="android")return g?"geo:"+ll+"?q="+ll+"("+n+")":"geo:0,0?q="+encodeURIComponent(e.place);
 return"https://www.google.com/maps/search/?api=1&query="+(g?encodeURIComponent(ll):encodeURIComponent(e.place))}
function exWxUrl(e){if(exPlat()=="apple")return"weather://";return"https://www.google.com/search?q="+encodeURIComponent(((e.geo&&e.geo.nm)||e.place).replace(/（.*?）/g,"")+" 天気")}
/* 地図アプリの共有リンクや「緯度, 経度」の文字から座標を取り出す */
function exParseLL(s){s=String(s||"").normalize("NFKC");try{s=decodeURIComponent(s)}catch(x){}
 var N="(-?\\d{1,3}\\.\\d+)",pats=["!3d"+N+"!4d"+N,"[?&](?:ll|coordinate|q|query|center|daddr|sll)="+N+",\\s*"+N,"@"+N+","+N,"geo:"+N+","+N,"^\\s*"+N+"\\s*[,、 ]\\s*"+N+"\\s*$"];
 for(var i=0;i<pats.length;i++){var m=s.match(new RegExp(pats[i]));if(m){var a=+m[1],b=+m[2];if(Math.abs(a)<=90&&Math.abs(b)<=180)return{lat:a,lon:b}}}return null}
function exRename(){var e=EVX();if(!e)return;var v=prompt("画面に表示する場所の名前（空欄で元の名前に戻す）\n地点や天気は変わりません",exName(e));if(v===null)return;v=v.trim();if(!v||v==e.place)delete e.pn;else e.pn=v;sv();render()}
function exPaste(){var e=EVX();if(!e)return;var v=prompt("地図アプリでコピーしたリンク、または「緯度, 経度」を貼り付けてください\n例: 34.4912, 136.7094","");if(v===null||!v.trim())return;var p=exParseLL(v);
 if(!p){alert("座標を読み取れませんでした。短縮リンクには座標が入っていないことがあります。地図アプリで地点を長押しして、緯度と経度をコピーしてください。");return}
 e.geo={q:e.place,lat:p.lat,lon:p.lon,nm:exName(e),src:"貼り付け"};e.geoc=[{lat:p.lat,lon:p.lon,nm:exName(e),src:"貼り付け"}].concat((e.geoc||[]).filter(function(c){return c.src!="貼り付け"}));e.wx=null;e.wxT=0;wxPk=null;sv();render();wxLoad(e)}
var exWC0=wxCard;wxCard=function(){var e=EVX(),h=exWC0.apply(this,arguments);if(!e||!e.place)return h;
 if(e.pn)h=h.replace("📍"+esc(e.place)+"</b>","📍"+esc(e.pn)+'</b> <span class="small">（検索: '+esc(e.place)+"）</span>");
 var ro=window.CTX&&CTX.ro,a=function(u,t){return'<a href="'+esc(u)+'"'+(/^https/.test(u)?' target="_blank" rel="noopener"':"")+' style="display:inline-block;border:1px solid var(--bd);border-radius:9px;padding:8px 12px;text-decoration:none;color:inherit;background:var(--card)">'+t+"</a>"};
 h=h.replace(/<a href="https:\/\/www\.openstreetmap\.org[^>]*>地図で確認<\/a> /,"").replace(/ <button[^>]*>場所を選び直す<\/button>/,function(b){return ro?"":b});
 return h.replace(/<\/div>$/,'<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px">'+a(exMapUrl(e),"🗺 マップで開く")+a(exWxUrl(e),exPlat()=="apple"?"☀️ 天気アプリを開く":"☀️ 天気を検索")+(ro?"":'<button style="padding:8px 12px" onclick="exRename()">✏️ 場所の名前を変更</button><button style="padding:8px 12px" onclick="evPlace()">🔍 場所を検索し直す</button><button style="padding:8px 12px" onclick="exPaste()">📌 地図の座標を貼る</button>')+"</div></div>")};
/* 検索する場所そのものを変えたら、表示名は引き継がない */
function exKeepPn(fn){return function(){var e=EVX(),old=e&&e.place,r=fn.apply(this,arguments);if(e&&e.pn&&e.place!=old){delete e.pn;sv();render()}return r}}
evPlace=exKeepPn(evPlace);evEdit=exKeepPn(evEdit);

/* ---- アルバム ---- */
var exA={},exV=null,exUp="";
function exKey(){return((window.CTX&&CTX.tid)||"")+"/"+eid}
function exApi(method,query,body){return fetch("/api/photos"+query,{method:method,cache:"no-store",headers:Object.assign({"Content-Type":"application/json"},window.authHdr?authHdr():{}),body:body?JSON.stringify(body):undefined}).then(function(r){if(r.status==401&&window.onAuthFail)onAuthFail();if(!r.ok)return r.json().catch(function(){return{}}).then(function(j){throw new Error(j.error||"通信に失敗しました（"+r.status+"）")});return r})}
function exState(k){return exA[k]=exA[k]||{list:[],loaded:false,loading:false,more:false,err:""}}
function exRefresh(){if(TBK()=="al")render()}
function exLoad(more){var k=exKey(),s=exState(k),ev=eid;if(s.loading)return;s.loading=true;s.err="";
 var before=more&&s.list.length?"&before="+s.list[s.list.length-1].t:"";
 exApi("GET","?ev="+encodeURIComponent(ev)+before).then(function(r){return r.json()}).then(function(j){s.list=more?s.list.concat(j.photos):j.photos;s.more=j.more;s.loaded=true}).catch(function(e){s.err=e.message;s.loaded=true}).then(function(){s.loading=false;exRefresh()})}
function exShrink(img,max,q){var r=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight)),c=document.createElement("canvas");c.width=Math.max(1,Math.round(img.naturalWidth*r));c.height=Math.max(1,Math.round(img.naturalHeight*r));var x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height);return{url:c.toDataURL("image/jpeg",q),w:c.width,h:c.height}}
function exRead(file){return new Promise(function(ok,ng){var u=URL.createObjectURL(file),i=new Image();i.onload=function(){try{var f=exShrink(i,1600,0.82),t=exShrink(i,360,0.7);if(t.url.length>90000)t=exShrink(i,260,0.6);ok({full:f.url.split(",")[1],thumb:t.url,w:f.w,h:f.h})}catch(x){ng(x)}URL.revokeObjectURL(u)};i.onerror=function(){URL.revokeObjectURL(u);ng(new Error("この形式の画像は読み込めません"))};i.src=u})}
async function exAdd(input){var files=[].slice.call(input.files||[]);input.value="";if(!files.length||exUp)return;var ev=eid,k=exKey(),s=exState(k),bad=0,last="";
 for(var i=0;i<files.length;i++){exUp="アップロード中… "+(i+1)+"/"+files.length;exRefresh();
  try{var d=await exRead(files[i]);d.ev=ev;var j=await(await exApi("POST","",d)).json();s.list.unshift(j.photo)}catch(e){bad++;last=e.message}}
 exUp="";s.err=bad?bad+"枚を追加できませんでした: "+last:"";exRefresh()}
function exOpen(i){exV={k:exKey(),i:i,url:"",blob:null,err:"",del:false};exShow()}
function exClose(){if(exV&&exV.url)URL.revokeObjectURL(exV.url);exV=null;var o=document.getElementById("exov");if(o)o.remove()}
function exStep(d){if(!exV)return;var n=exState(exV.k).list.length,i=exV.i+d;if(i<0||i>=n)return;if(exV.url)URL.revokeObjectURL(exV.url);exV={k:exV.k,i:i,url:"",blob:null,err:"",del:false};exShow()}
function exDraw(){var o=document.getElementById("exov");if(!o){o=document.createElement("div");o.id="exov";o.style.cssText="position:fixed;inset:0;z-index:90;background:#000e;display:flex;flex-direction:column;padding:10px;gap:8px";document.body.appendChild(o)}
 var s=exState(exV.k),p=s.list[exV.i],ro=window.CTX&&CTX.ro,b=function(f,t,dis){return'<button style="padding:10px 14px"'+(dis?" disabled":"")+' onclick="'+f+'">'+t+"</button>"};
 o.innerHTML='<div style="display:flex;justify-content:space-between;align-items:center;color:#fff"><span>'+(exV.i+1)+"/"+s.list.length+' <span style="opacity:.7;font-size:12px">'+new Date(p.t).toLocaleString("ja-JP")+"</span></span>"+b("exClose()","✕ 閉じる")+'</div><div style="flex:1;min-height:0;display:flex;align-items:center;justify-content:center"><img alt="写真" src="'+(exV.url||p.thumb)+'" style="max-width:100%;max-height:100%;object-fit:contain;'+(exV.url?"":"width:100%;filter:blur(2px)")+'"></div>'+(exV.err?'<div style="color:#f88;text-align:center">'+esc(exV.err)+"</div>":"")+'<div style="display:flex;flex-wrap:wrap;justify-content:center;gap:8px">'+b("exStep(-1)","◀ 前",exV.i<=0)+b("exSave()","⬇ 保存／共有",!exV.blob)+(ro?"":b("exDel()",exV.del?"もう一度押すと削除":"🗑 削除"))+b("exStep(1)","次 ▶",exV.i>=s.list.length-1)+"</div>"}
function exShow(){var v=exV,p=exState(v.k).list[v.i];exDraw();exApi("GET","?id="+encodeURIComponent(p.id)).then(function(r){return r.blob()}).then(function(bl){if(exV!==v)return;v.blob=bl;v.url=URL.createObjectURL(bl);exDraw()}).catch(function(e){if(exV!==v)return;v.err=e.message;exDraw()})}
function exSave(){if(!exV||!exV.blob)return;var name="photo-"+exState(exV.k).list[exV.i].id.slice(0,8)+".jpg",f=new File([exV.blob],name,{type:"image/jpeg"});
 if(navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f]}).catch(function(){});return}
 var a=document.createElement("a");a.href=exV.url;a.download=name;document.body.appendChild(a);a.click();a.remove()}
function exDel(){var v=exV;if(!v)return;if(!v.del){v.del=true;exDraw();return}var s=exState(v.k),p=s.list[v.i];
 exApi("DELETE","",{id:p.id}).then(function(){s.list=s.list.filter(function(x){return x.id!=p.id});exClose();exRefresh()}).catch(function(e){v.err=e.message;v.del=false;if(exV===v)exDraw()})}
function vAlbum(){var e=db.ev.find(function(x){return x.id==eid});if(!e)return"";
 if(!webMode())return'<div class="card small">アルバムはWeb版（ログイン後）で使えます。</div>';
 var s=exState(exKey()),ro=window.CTX&&CTX.ro;if(!s.loaded&&!s.loading)setTimeout(function(){exLoad()},0);
 var h='<div class="card"><b>📷 '+esc(e.name)+' のアルバム</b><div class="small">この大会の写真を、同じチームの人（閲覧用コードの人は見るだけ）と共有します。写真は自動で縮小し、撮影位置の情報は取り除いて保存します。</div>'+
 (ro?"":exUp?'<div style="margin-top:8px"><b>'+esc(exUp)+"</b></div>":'<label style="display:block;margin-top:8px;border:1px dashed var(--bd);border-radius:10px;padding:12px;text-align:center;cursor:pointer">＋ 写真を追加（複数選べます）<input type="file" accept="image/*" multiple style="display:none" onchange="exAdd(this)"></label>')+
 '<button style="width:100%;margin-top:6px" onclick="exLoad()">↻ 最新の写真を読み込む</button></div>';
 if(s.err)h+='<div class="card small" style="color:var(--r)">'+esc(s.err)+"</div>";
 if(s.loading&&!s.list.length)return h+'<div class="card small">読み込み中…</div>';
 if(!s.list.length)return h+(s.err?"":'<div class="card small">まだ写真がありません。</div>');
 h+='<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(105px,1fr));gap:4px">'+s.list.map(function(p,i){return'<img alt="写真'+(i+1)+'" src="'+esc(p.thumb)+'" onclick="exOpen('+i+')" style="width:100%;aspect-ratio:1;object-fit:cover;border-radius:6px;cursor:pointer">'}).join("")+"</div>";
 if(s.more)h+='<button style="width:100%;margin-top:8px" onclick="exLoad(true)">さらに読み込む</button>';
 return h}
/* タブが増えたので、狭い画面では横にスクロールできるようにする */
(function(){var s=document.createElement("style");s.textContent=".tabs{overflow-x:auto;-webkit-overflow-scrolling:touch}.tabs button{flex:1 0 auto;white-space:nowrap;padding-left:10px;padding-right:10px}";document.head.appendChild(s)})();
var exR0=render;render=function(){var o=document.querySelector("#tb .tabs"),x=o?o.scrollLeft:0;exR0.apply(this,arguments);var n=document.querySelector("#tb .tabs");if(n){n.scrollLeft=x;var b=n.querySelector("button.on");if(b){if(b.offsetLeft<n.scrollLeft)n.scrollLeft=b.offsetLeft;else if(b.offsetLeft+b.offsetWidth>n.scrollLeft+n.clientWidth)n.scrollLeft=b.offsetLeft+b.offsetWidth-n.clientWidth}}};
var exTB0=TABL;TABL=function(e){var l=exTB0.apply(this,arguments);l.push(["📷 アルバム",vAlbum,"al"]);return l};

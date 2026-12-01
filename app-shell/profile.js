/* ---- v19: 選手詳細（学年の自動進級・出身校・用具）＋ 場所検索の高精度化 ----
   db.pf[選手キー] の追加項目:
     lv  区分 "小学"|"中学"|"高校"|"大学"|"社会人"
     gn  入力した日の学年（数字）   gd  入力した日（YYYY-MM-DD）→ 年度(4/1)が変わるごとに +1学年で表示
     jh 出身中学 / hs 出身高校 / un 出身大学
     rk  ラケット   strs ストリング（配列）   tv 縦テンション(lbs)  th 横テンション(lbs)
   旧データの gr（"1年"など）はそのまま表示されます。 */
var PFLV=["小学","中学","高校","大学","社会人"],PFMX={"小学":6,"中学":3,"高校":3,"大学":4};
function pfFy(d){var y=d.getFullYear();return d.getMonth()>=3?y:y-1}
function pfToday(){return new Date().toLocaleDateString("sv")}
/* 現在の学年ラベル。小学6→中学1、中学3→高校1 は自動で進み、高校・大学を終えたら「卒業」と表示 */
function pfGr(o){
 var lv=o.lv;if(!lv)return o.gr||"";if(lv=="社会人")return"社会人";var n=+o.gn;if(!n)return lv;
 var d=o.gd?new Date(o.gd+"T00:00:00"):new Date();if(isNaN(d.getTime()))d=new Date();
 var up=Math.max(pfFy(new Date())-pfFy(d),0),c=lv,g=n+up;
 while((c=="小学"&&g>6)||(c=="中学"&&g>3)){g-=PFMX[c];c=c=="小学"?"中学":"高校"}
 if(g>PFMX[c])return c+"卒業（学年を更新してください）";
 return c+g+"年"}
var pf0=PF;PF=function(s,n){var o=pf0(s,n);return o&&o.lv?Object.assign({},o,{gr:pfGr(o)}):o};
function pfRaw(k){db.pf=db.pf||{};return db.pf[k]||(db.pf[k]={})}
function pfLv(k,v){var o=pfRaw(k);if(o.lv===v){o.lv="";o.gn="";o.gd=""}else{o.lv=v;if(v=="社会人"||+o.gn>(PFMX[v]||0))o.gn="";o.gd=pfToday();delete o.gr}sv();rr()}
function pfGn(k,n){var o=pfRaw(k);o.gn=o.gn===n?"":n;o.gd=pfToday();delete o.gr;sv();rr()}
function pfNum(k,f,v){var o=pfRaw(k);o[f]=String(v).replace(/[^\d.]/g,"");sv()}
function pfSAdd(k){var el=document.getElementById("pfsn"),v=el?el.value.trim():"";if(!v)return;var o=pfRaw(k);o.strs=(o.strs||[]).concat(v);sv();rr()}
function pfSDel(k,i){var o=pfRaw(k);(o.strs=o.strs||[]).splice(i,1);sv();rr()}
function pfTn(o){var a=o.tv,b=o.th;if(a&&b&&a!=b)return"縦"+a+"／横"+b+"lbs";return(a||b)?(a||b)+"lbs":""}
function pfSchools(o){var r=[];if(o.jh&&o.lv!="小学"&&o.lv!="中学")r.push("中学: "+o.jh);if(o.hs)r.push("高校: "+o.hs);if(o.un)r.push("大学: "+o.un);if(o.cb)r.push("クラブ: "+o.cb);return r}
function pfOrigins(lv){return lv=="高校"?["jh"]:lv=="大学"?["jh","hs"]:lv=="社会人"?["jh","hs","un"]:(lv?[]:["jh"])}
var PFLB={jh:"出身中学",hs:"出身高校",un:"出身大学"};

pfBox=function(p){
 var o=PF(p.s,p.n),raw=(db.pf&&db.pf[p.k])||{},k=esc(p.k),
 sm_=[o.h?o.h+"利き":"",o.pos,o.gr].concat(pfSchools(o)).concat([o.rk?"ラケット: "+o.rk:"",(o.strs&&o.strs.length)?"ストリング: "+o.strs.join("・"):"",pfTn(o)?"テンション: "+pfTn(o):"",o.memo]).filter(Boolean).join(" ／ "),
 B=function(f,v,on,js){return'<button data-k="'+k+'" class="'+(on?"on":"")+'" style="padding:7px 10px" onclick="'+js+'">'+v+"</button>"},
 ch=function(f,l){return l.map(function(v){return B(f,v,raw[f]===v,"pset(this.dataset.k,'"+f+"','"+v+"',1)")}).join("")},
 lv=raw.lv||"",mx=PFMX[lv]||0,gn=[],i,
 I=function(f,lab,ph){return"<label>"+lab+'</label><input data-k="'+k+'" placeholder="'+(ph||"")+'" value="'+esc(raw[f]||"")+'" onchange="pset(this.dataset.k,\''+f+'\',this.value)">'},
 N=function(f,lab){return"<label>"+lab+'</label><input data-k="'+k+'" inputmode="decimal" placeholder="例: 48" value="'+esc(raw[f]||"")+'" oninput="pfNum(this.dataset.k,\''+f+'\',this.value)">'};
 for(i=1;i<=mx;i++)gn.push(i);
 var org=pfOrigins(lv).map(function(f){return I(f,PFLB[f],"学校名")}).join(""),
 sl=(raw.strs||[]).map(function(s,j){return'<span style="display:inline-block;background:var(--bg);border-radius:14px;padding:4px 6px 4px 10px;margin:2px 4px 2px 0">'+esc(s)+' <button data-k="'+k+'" style="padding:0 7px;border-radius:50%" onclick="pfSDel(this.dataset.k,'+j+')">×</button></span>'}).join("");
 return'<div class="small" style="margin:6px 0">'+(sm_?esc(sm_):"詳細情報は未入力です")+' <button style="padding:3px 8px" data-k="'+k+'" onclick="pfe=pfe==this.dataset.k?null:this.dataset.k;rr()">✏ 編集</button></div>'+
 (pfe==p.k?'<div class="card" style="margin:6px 0"><label>利き手</label><div class="ch">'+ch("h",["右","左"])+'</div><label>ポジション</label><div class="ch">'+ch("pos",["後衛","前衛","オールラウンド"])+
  '</div><label>区分</label><div class="ch">'+PFLV.map(function(v){return B("lv",v,lv==v,"pfLv(this.dataset.k,'"+v+"')")}).join("")+"</div>"+
  (mx?"<label>学年（入力した日の年度での学年）</label><div class=\"ch\">"+gn.map(function(n){return B("gn",n+"年",+raw.gn===n,"pfGn(this.dataset.k,"+n+")")}).join("")+"</div>":"")+
  (lv?'<div class="small" style="margin:-4px 0 8px">'+(raw.gd&&raw.gn?esc(raw.gd.replace(/-0?/g,"/").replace(/\/0?/g,"/"))+" 時点で入力 → ":"")+"現在: <b>"+esc(pfGr(raw)||lv)+"</b>（4月に学年が上がります）</div>":"")+
  org+
  I("cb","クラブチーム（出身・所属。複数は「/」で区切る）","クラブチーム名")+
  I("rk","使用ラケット","例: ○○ ○○")+
  "<label>使用ストリング（複数可）</label><div>"+sl+'</div><div class="row"><input id="pfsn" placeholder="ストリング名を入力して追加" onkeydown="if(event.key==\'Enter\'){pfSAdd(\''+k+'\');event.preventDefault()}"><button data-k="'+k+'" style="flex:none;width:80px;margin:3px 0 7px" onclick="pfSAdd(this.dataset.k)">追加</button></div>'+
  '<label>ストリングのテンション（lbs）縦横が違う場合は両方入力、同じなら縦だけでOK</label><div class="row">'+N("tv","縦 (lbs)")+N("th","横 (lbs)")+"</div>"+
  '<label>メモ</label><input data-k="'+k+'" value="'+esc(raw.memo||"")+'" onchange="pset(this.dataset.k,\'memo\',this.value)"><label>ふりがな（並び替え専用・画面には表示されません）</label><input data-k="'+k+'" placeholder="ひらがな／カタカナ" value="'+esc(raw.fu||"")+'" onchange="pset(this.dataset.k,\'fu\',this.value)"></div>':"")+mergeBox(p)};

/* ---- 場所検索（天気の取得地点）: 施設名・住所に強い複数の検索元を併用 ---- */
var wxPk=null,wxGeoPlace="○○テニスコート";
function wxFetch(u,ms){var c=typeof AbortController!="undefined"?new AbortController():null,t=c?setTimeout(function(){c.abort()},ms||8000):null;
 return fetch(u,c?{signal:c.signal}:{}).then(function(r){if(t)clearTimeout(t);return r.json()}).catch(function(){if(t)clearTimeout(t);return null})}
function wxKm(a,b){var R=6371,dx=(b.lon-a.lon)*Math.PI/180*Math.cos(a.lat*Math.PI/180),dy=(b.lat-a.lat)*Math.PI/180;return R*Math.sqrt(dx*dx+dy*dy)}
async function wxGeo(q){
 q=String(q||"").trim();if(!q)return[];
 var near=null;db.ev.forEach(function(x){if(x.geo&&(!near||String(x.date)>String(near.date)))near=x});
 var vb=near?"&viewbox="+(near.geo.lon-1.2)+","+(near.geo.lat+1.2)+","+(near.geo.lon+1.2)+","+(near.geo.lat-1.2)+"&bounded=0":"",
 strip=q.replace(/(市営|県営|町営|総合|公園|庭球場|テニスコート|テニス場|コート|運動公園|球場).*$/,"").trim(),
 qs=[q];if(strip&&strip!=q)qs.push(strip);
 var addr=/[都道府県市区町村郡]/.test(q)&&/[\d０-９丁番-－ー]/.test(q),
 job=function(qq){return[
  wxFetch("https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&accept-language=ja&countrycodes=jp"+vb+"&q="+encodeURIComponent(qq)).then(function(a){return(a||[]).map(function(r){var p=String(r.display_name||"").split(", ").filter(function(s){return s!="日本"&&!/^\d{3}-?\d{4}$/.test(s)});return{lat:+r.lat,lon:+r.lon,nm:(r.name||p[0]||qq)+(p.length>1?"（"+p.slice(1,4).reverse().join("")+"）":""),src:"OSM"}})}),
  wxFetch("https://msearch.gsi.go.jp/address-search/AddressSearch?q="+encodeURIComponent(qq)).then(function(a){return(a||[]).slice(0,4).map(function(r){return{lat:r.geometry.coordinates[1],lon:r.geometry.coordinates[0],nm:r.properties&&r.properties.title||qq,src:"国土地理院"}})}),
  wxFetch("https://geocoding-api.open-meteo.com/v1/search?count=3&language=ja&name="+encodeURIComponent(qq)).then(function(a){return((a&&a.results)||[]).map(function(r){return{lat:r.latitude,lon:r.longitude,nm:[r.name,r.admin2,r.admin1].filter(Boolean).join(" "),src:"Open-Meteo"}})})]},
 res=await Promise.all(job(qs[0])),out=[];
 if(!res.some(function(a){return a.length})&&qs[1])res=await Promise.all(job(qs[1]));
 var order=addr?[1,0,2]:[0,1,2];
 order.forEach(function(i){res[i].forEach(function(c){if(isNaN(c.lat)||isNaN(c.lon))return;if(out.some(function(o){return wxKm(o,c)<0.3}))return;out.push(c)})});
 if(near&&out.length>1){var f=out[0];out=[f].concat(out.slice(1).sort(function(a,b){return wxKm(a,near.geo)-wxKm(b,near.geo)}))}
 return out.slice(0,6)}
async function wxLoad(e){
 if(!e||!e.place||wxBusy[e.id])return;var iso=evIso(e);if(!iso)return;wxBusy[e.id]=1;
 try{
  if(!e.geo||e.geo.q!=e.place){var c=await wxGeo(e.place);
   if(!c.length){e.wx={err:"場所が見つかりませんでした（「○○テニスコート」や市区町村名・住所で入力してみてください）"};e.wxT=Date.now();sv();return}
   e.geoc=c;e.geo={q:e.place,lat:c[0].lat,lon:c[0].lon,nm:c[0].nm,src:c[0].src}}
  var diff=(new Date(iso+"T00:00:00")-new Date(new Date().toLocaleDateString("sv")+"T00:00:00"))/864e5;
  if(diff>15){e.wx={err:"天気予報は16日先までです。近づいたら自動で表示されます"};e.wxT=Date.now();sv();return}
  var base=diff>=-80?"https://api.open-meteo.com/v1/forecast":"https://archive-api.open-meteo.com/v1/archive",
  u=base+"?latitude="+e.geo.lat+"&longitude="+e.geo.lon+"&start_date="+iso+"&end_date="+iso+"&hourly=temperature_2m,wind_speed_10m,wind_direction_10m,wind_gusts_10m,weather_code,precipitation&timezone=Asia%2FTokyo&wind_speed_unit=ms",
  r2=await fetch(u),d=await r2.json();
  if(!d||!d.hourly)throw new Error("no data");var H=d.hourly,idx=[];for(var h=8;h<=17;h++)idx.push(h);
  var A=function(a){return idx.map(function(i){return a[i]}).filter(function(v){return v!=null})},T=A(H.temperature_2m),W=A(H.wind_speed_10m),G=A(H.wind_gusts_10m),D=A(H.wind_direction_10m),C=A(H.weather_code),P=A(H.precipitation);
  if(!T.length)throw new Error("no data");
  var wm=Math.max.apply(null,W),wi=W.indexOf(wm),cnt={};C.forEach(function(c){cnt[c]=(cnt[c]||0)+1});
  var code=Object.keys(cnt).sort(function(a,b){return cnt[b]-cnt[a]})[0],bad=C.filter(function(c){return c>=51}).length;
  e.wx={tmin:Math.min.apply(null,T),tmax:Math.max.apply(null,T),w:W.reduce(function(a,b){return a+b},0)/W.length,wmax:wm,g:G.length?Math.max.apply(null,G):null,dir:D[wi]==null?null:D[wi],code:+(bad>=3?C.filter(function(c){return c>=51}).sort()[0]:code),rain:P.reduce(function(a,b){return a+b},0),at:Date.now()};e.wxT=Date.now();sv()
 }catch(x){e.wx={err:"天気を取得できませんでした（通信状況をご確認ください）"};e.wxT=Date.now()}
 wxBusy[e.id]=0;render()}
function wxSel(i){var e=EVX();if(!e||!e.geoc||!e.geoc[i])return;var c=e.geoc[i];e.geo={q:e.place,lat:c.lat,lon:c.lon,nm:c.nm,src:c.src};e.wx=null;e.wxT=0;wxPk=null;sv();render();wxLoad(e)}
function wxRe(){var e=EVX();if(!e)return;e.geo=null;e.geoc=null;e.wx=null;e.wxT=0;wxPk=e.id;sv();render();wxLoad(e)}
wxCard=function(){
 var e=EVX();if(!e||!e.place)return"";var w=e.wx;
 if(!w&&!wxBusy[e.id])wxLoad(e);else if(w&&w.err&&Date.now()-(e.wxT||0)>6e4*30&&!wxBusy[e.id])wxLoad(e);
 var h='<div class="card"><b>🌤 '+esc(e.date)+" 📍"+esc(e.place)+"</b>";
 if(!w)h+='<div class="small">天気を取得中…</div>';
 else if(w.err)h+='<div class="small">'+esc(w.err)+' <button style="padding:4px 8px" onclick="wxRe()">再検索</button></div>';
 else h+='<div style="font-size:15px;margin:4px 0">'+esc(WXC[w.code]||"")+" ／ 🌡 "+Math.round(w.tmin)+"〜"+Math.round(w.tmax)+"℃ ／ 💨 "+(w.dir==null?"":WXD[Math.round(w.dir/22.5)%16]+"の風 ")+w.w.toFixed(1)+"m/s（最大"+w.wmax.toFixed(1)+"m/s"+(w.g!=null?"・突風"+w.g.toFixed(1):"")+")"+(w.rain>=0.5?" ／ ☔ "+w.rain.toFixed(1)+"mm":"")+"</div>";
 if(e.geo){h+='<div class="small">試合時間帯（8〜17時）の値／検索地点: <b>'+esc(e.geo.nm)+"</b>（"+esc(e.geo.src||"Open-Meteo")+'）／Open-Meteo <a href="https://www.openstreetmap.org/?mlat='+e.geo.lat+"&mlon="+e.geo.lon+"#map=17/"+e.geo.lat+"/"+e.geo.lon+'" target="_blank" rel="noopener">地図で確認</a> <button style="padding:3px 8px" onclick="wxPk=wxPk==\''+e.id+"'?null:'"+e.id+'\';render()">場所を選び直す</button></div>';
  if(wxPk==e.id){h+='<div style="margin-top:6px">'+((e.geoc&&e.geoc.length)?e.geoc.map(function(c,i){var on=Math.abs(c.lat-e.geo.lat)<1e-6&&Math.abs(c.lon-e.geo.lon)<1e-6;return'<button class="'+(on?"on":"")+'" style="display:block;width:100%;text-align:left;margin:3px 0;padding:8px" onclick="wxSel('+i+')">'+esc(c.nm)+' <span class="small" style="color:inherit;opacity:.7">'+esc(c.src)+"</span></button>"}).join(""):'<div class="small">候補がありません。</div>')+'<button style="width:100%;margin-top:4px" onclick="wxRe()">もう一度検索する</button></div>'}}
 return h+"</div>"};
evPlace=function(){var e=EVX();if(!e)return;var v=prompt("場所（空欄で削除）\n例: "+wxGeoPlace+"（施設名・住所・市区町村名）",e.place||"");if(v===null)return;e.place=v.trim();e.wx=null;e.geo=null;e.geoc=null;e.wxT=0;sv();render();wxLoad(e)};

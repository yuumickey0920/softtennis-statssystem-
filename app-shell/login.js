/* ---- v23: ログイン情報の保持 ----
   チェックあり: この端末(localStorage)に保存し、30日間(総管理者は7日間)ログインしたまま。
   チェックなし: そのタブ(sessionStorage)だけに保存し、閉じるとログアウト(長くても1日)。 */
var LG_KEYS={st3own:1,st3adm:1};
function lgTemp(){return ssGet("st3tmp")=="1"}
var lgGet0=lsGet;lsGet=function(k){return(LG_KEYS[k]&&ssGet(k))||lgGet0(k)};
var lgSet0=lsSet;lsSet=function(k,v){if(!LG_KEYS[k])return lgSet0(k,v);
 if(v==null){ssSet(k,null);lgSet0(k,null)}else if(lgTemp()){ssSet(k,v);lgSet0(k,null)}else{ssSet(k,null);lgSet0(k,v)}};
var lgApi0=apiJ;apiJ=function(url,method,body,tok){if(url=="/api/auth"&&body)body=Object.assign({keep:!lgTemp()},body);return lgApi0.call(this,url,method,body,tok)};
var lgShow0=showLogin;showLogin=function(){lgShow0.apply(this,arguments);var b=document.getElementById("lb");if(!b)return;
 b.insertAdjacentHTML("beforebegin",'<label style="display:flex;align-items:center;gap:10px;margin:4px 0 10px;cursor:pointer"><input type="checkbox" id="lk" style="width:22px;height:22px;margin:0;flex:none"><span style="font-size:15px;color:var(--tx)">ログイン情報を保持しますか？<span class="small" style="display:block">チェックすると、この端末は30日間（総管理者は7日間）コードの入力が不要になります。共用の端末ではチェックしないでください。</span></span></label>')};
var lgDo0=doLogin;doLogin=function(){var k=document.getElementById("lk");ssSet("st3tmp",k&&k.checked?null:"1");return lgDo0.apply(this,arguments)};
var lgOut0=logout;logout=function(){ssSet("st3tmp",null);ssSet("st3own",null);ssSet("st3adm",null);return lgOut0.apply(this,arguments)};

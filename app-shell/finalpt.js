/* ---- v25: ファイナルゲームのポイントをゲームスコアの下に表示（1球ごとの記録がある試合） ---- */
/* 戻り値 "7-5"（swap=true なら左右を逆に）。ファイナルまで進んでいない・記録が無いときは "" */
function fgPt(m,swap){if(!m||m.ro||!m.log||!m.log.length)return"";var c=calc(m),p=null;
 if(c.fin){if(c.p[0]+c.p[1]>0)p=c.p}else if(c.gl.length==m.n)p=c.gl[c.gl.length-1].s.split("-");
 return p?(swap?p[1]+"-"+p[0]:p[0]+"-"+p[1]):""}
function fgDiv(v){return'<div data-fg="1" style="font-size:12px;font-weight:600;color:var(--sub);white-space:nowrap">ファイナル '+v+"</div>"}
/* 試合結果: 試合カードと全試合の表 */
var fgVr0=vRes;vRes=function(){var t=document.createElement("div");t.innerHTML=fgVr0.apply(this,arguments);
 var l=db.ms.filter(function(m){return m.ev==eid&&GF(m)}),tb_=[].filter.call(t.querySelectorAll("table"),function(x){var h=x.querySelector("th");return h&&h.textContent=="コート"})[0];
 l.forEach(function(m,i){var v=fgPt(m);if(!v)return;
  var btn=t.querySelector('button[onclick="shrOpen(\'m\',\''+m.id+'\')"]'),card=btn&&btn.closest(".card"),b=card&&card.querySelector('b[style="font-size:28px"]');
  if(b){b.style.textAlign="center";b.insertAdjacentHTML("beforeend",fgDiv(v))}
  var tr=tb_&&tb_.rows[i+1];if(tr&&tr.cells[5])tr.cells[5].insertAdjacentHTML("beforeend",fgDiv(v))});
 return t.innerHTML};
/* 団体戦の各対戦 */
var fgTz0=tzRow;tzRow=function(S,s){var h=fgTz0.apply(this,arguments),v=s.m?fgPt(s.m,!tzLeft(s.m,S.T)):"";return v?h.replace(/<\/div><\/div>$/,fgDiv(v)+"</div></div>"):h};
/* この大会の全対戦結果（他チームを含む） */
var fgAll0=allResH;allResH=function(){var g=GS,h;GS=function(m,c,i){var v=g.apply(this,arguments),f=i==1?fgPt(m):"";return f?v+"⁣"+f+"⁣":v};
 try{h=fgAll0.apply(this,arguments)}finally{GS=g}return h.replace(/⁣([^⁣]*)⁣/g,'<div class="small" style="white-space:nowrap">ファイナル $1</div>')};

// ログイン前に読める「このサイトについて」を index.html に入れる（学校のフィルタ・クローラー向け）。
// 表示するのはログイン画面（#lb がある画面）と、JSが動かない環境だけ。何度実行しても重複しない。
// apply-update.mjs から自動で呼ばれる。単体実行: node scripts/site-about.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'

const TITLE = 'ST.stats | ソフトテニス部 試合スコア記録・データ分析'
const DESC = '学校のソフトテニス部向けの試合スコア記録・データ分析アプリ。選手や指導者が、試合結果の記録、成績の集計、練習の振り返りに使います。'

const HEAD = `<script>document.documentElement.classList.add('js')</script>
<style>
#site-about{max-width:520px;margin:8px auto 40px;padding:0 20px;font-size:13px;line-height:1.8;opacity:.75}
#site-about h1{font-size:15px;margin:0 0 6px}
#site-about h2{font-size:13px;margin:14px 0 4px}
#site-about p{margin:0}
#site-about ul{margin:0;padding-left:1.4em}
html.js body:not(:has(#v #lb)) #site-about{display:none}
</style>
`

const BODY = `<section id="site-about">
<h1>ST.stats｜ソフトテニスの試合スコア記録・データ分析</h1>
<p>ST.statsは、学校のソフトテニス部（部活動）の選手・指導者向けのスポーツアプリです。試合のポイントやスコアを記録し、結果とデータをチームで振り返ることができます。</p>
<h2>できること</h2>
<ul>
<li>ソフトテニスの試合のスコア記録</li>
<li>選手・ペアごとの成績集計</li>
<li>試合データの分析と振り返り</li>
<li>大会・練習試合の結果管理</li>
</ul>
<h2>ご利用について</h2>
<p>チームのデータを守るため、記録や分析の画面はチームコードでのログインが必要です。</p>
</section>`

export function addSiteAbout(html) {
  if (html.includes('id="site-about"')) return html
  const anchor = '<main id="v"></main>'
  if (!html.includes(anchor) || !html.includes('</head>')) throw new Error('site-about: 挿入位置が見つかりません')
  return html
    .replace(/<title>[^<]*<\/title>/, () => `<title>${TITLE}</title>`)
    .replace(/<meta name="description" content="[^"]*">/, () => `<meta name="description" content="${DESC}">`)
    .replace('</head>', () => HEAD + '</head>')
    .replace(anchor, () => anchor + BODY)
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const file = new URL('../public/index.html', import.meta.url)
  writeFileSync(file, addSiteAbout(readFileSync(file, 'utf8')))
  console.log('public/index.html: site-about OK')
}

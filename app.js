import dictionary from './entries.js';
const app = document.querySelector('#app');
const notice = document.querySelector('#notice');
const categories = ['JavaScriptの基本・コメント', '変数・定数・データ型', '演算子', '条件分岐', '繰り返し処理', '関数', '文字列', '数値・Math', '配列', 'オブジェクト', 'Map・Set', '日付・時刻', 'DOM操作', 'イベント処理', 'HTML・CSSとの連携', 'JSON', 'エラー・例外処理', '非同期処理・Promise・async/await', 'クラス', 'モジュール', 'その他の標準組み込み機能'];
const levels = ['初級','中級','上級'];
const purposes = [["文字を表示したい","コンソールに表示"],["条件で処理を変えたい","条件によって処理を変える"],["繰り返したい","繰り返す"],["配列を使いたい","配列"],["ボタンを動かしたい","addEventListener"],["文字を探したい","含まれる"],["エラーを処理したい","catch"]];
const aliases = {"let":"変数 へんすう", "const":"定数 ていすう", "=>":"無名関数 アロー", "===":"ひかく", "console.log()":"表示 出力 print", "for":"くりかえし ループ"};
const operatorPattern = /===|!==|==|!=|\?\?=|&&=|\|\|=|=>|\?\.|\?\?|\?:|>=|<=|\+\+|--|\+=|-=|\*=|\/=|&&|\|\||\*\*|[+*\/%=<>!-]/g;
const exactOperators = new Set('=== !== == != ??= &&= ||= => ?. ?? ?: >= <= ++ -- += -= *= /= && || ** + - * / % = < > !'.split(' '));
function matchesTerm(entry, haystack, term) {
  if (!exactOperators.has(term)) return haystack.includes(term) || (term.endsWith("()") && haystack.includes(term.slice(0,-2)));
  if (entry.category !== '演算子' && entry.name !== '=>' && !(term === '?:' && entry.category === '条件分岐')) return false;
  const operators = normalize(entry.name).replace(/\?\s*:/g,'?:').match(operatorPattern) ?? [];
  return operators.includes(term);
}

const esc = (s='') => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const normalize = s => String(s).normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
const choices = (values, selected) => values.map(x=>'<option'+(x===selected?' selected':'')+'>'+esc(x)+'</option>').join('');
let entries = dictionary, previous = '#home', timer;
let favorites;
try { favorites = new Set(JSON.parse(localStorage.getItem('accio-javascript-favorites') || '[]')); } catch { favorites = new Set(); }
const filters = {q:'',category:'すべて',level:'すべて',sort:'アルファベット順',mode:'名前・説明・目的'};
function say(message) { notice.textContent=message; clearTimeout(timer); timer=setTimeout(()=>notice.textContent='',3500); }
function star(id) {
  const saved=favorites.has(id);
  return '<button type="button" class="star" data-fav="'+esc(id)+'" aria-label="'+(saved?'お気に入りから外す':'お気に入りに追加')+'" aria-pressed="'+saved+'">'+(saved?'★':'☆')+'</button>';
}
function tags(e) { return '<span class="tag '+esc(e.level)+'">'+esc(e.level)+'</span> <span class="tag">'+esc(e.category)+'</span>'; }
function results(only=false) {
  const q=normalize(filters.q).trim().split(/\s+/).filter(Boolean);
  const rows=entries.filter(e=>{
    const haystack=filters.mode==='名前のみ' ? e.name+' '+e.reading : [e.name,e.reading,e.label,e.description,e.explanation,e.environment,e.category,e.kind,Object.hasOwn(aliases,e.name)?aliases[e.name]:''].join(' ');
    return (!only||favorites.has(e.id)) && (filters.category==='すべて'||e.category===filters.category) && (filters.level==='すべて'||e.level===filters.level) && q.every(token=>matchesTerm(e,normalize(haystack),token));
  }).sort((a,b)=>filters.sort==='五十音順'?a.label.localeCompare(b.label,'ja'):a.name.localeCompare(b.name,'en',{sensitivity:'base'}));
  document.querySelector('#count').textContent=rows.length+' 件';
  document.querySelector('#cards').innerHTML=rows.length ? rows.map(e=>'<article class="card"><div class="tags">'+tags(e)+'</div><h3><a class="mono" href="#entry/'+e.id+'">'+esc(e.name)+'</a></h3><p>'+esc(e.label)+'</p>'+star(e.id)+'</article>').join('') : '<div class="panel">該当する項目がありません。検索語を短くするか、絞り込みを変えてみてください。</div>';
}
function listing(only) {
  app.innerHTML=`<section class="hero"><span class="eyebrow${only?'':' hero-school-name'}">${only?'ACCIO JAVASCRIPT DICTIONARY':'プログラミング教室アクシオ'}</span><h1>${only?'お気に入り':'JavaScript辞書'}</h1><p>${only?'お気に入りは同じブラウザに保存されます。ブラウザのデータ削除や別端末への移動では引き継がれません。':'「これ、どう書くんだっけ？」を、名前ややりたいことから調べよう。'}</p><form class="search"><input type="search" id="query" aria-label="辞書を検索" placeholder="例：===、map、文字を探す" value="${esc(filters.q)}"><button class="primary">検索</button></form></section>
  ${only?'':`<section class="purpose"><h2>何をしたい？</h2><div class="chips">${purposes.map(([label,q])=>'<button data-purpose="'+esc(q)+'">'+esc(label)+'</button>').join('')}</div></section>`}
  <div class="layout" style="margin-top:1rem"><aside class="panel filters"><strong>絞り込み</strong><label>カテゴリー<select data-filter="category">${choices(['すべて',...categories],filters.category)}</select></label><label>難易度<select data-filter="level">${choices(['すべて',...levels],filters.level)}</select></label><label>検索対象<select data-filter="mode">${choices(['名前・説明・目的','名前のみ'],filters.mode)}</select></label><small class="muted">難易度は学習の目安です。ブラウザでは DOM やページのイベントを使えます。Node.js には通常 document がありません。</small><button data-reset>条件をクリア</button></aside>
  <section><div class="results-head"><h2>${only?'保存した項目':'辞書の項目'} <span class="muted" id="count" aria-live="polite"></span></h2><select aria-label="並び順" data-filter="sort">${choices(['アルファベット順','五十音順'],filters.sort)}</select></div><div id="cards" class="grid"></div></section></div>`;
  const query=document.querySelector('#query');
  query.oninput=()=>{filters.q=query.value;results(only);};
  query.form.onsubmit=event=>{event.preventDefault();results(only);};
  app.querySelectorAll('[data-filter]').forEach(el=>el.onchange=()=>{filters[el.dataset.filter]=el.value;results(only);});
  results(only);
}
function detail(id) {
  const e=entries.find(row=>row.id===id);
  if (!e) { app.innerHTML='<p>項目が見つかりません。</p><a href="#home">辞書に戻る</a>';return; }
  const related=e.related.map(key=>entries.find(row=>row.id===key)).filter(Boolean);
  app.innerHTML=`<div class="article panel"><div class="crumb"><a href="#home">辞書トップ</a> › ${esc(e.category)} › ${esc(e.name)}</div><div class="actions"><a class="pill" href="${previous === '#favorites' ? previous : '#home'}">← 一覧に戻る</a><button data-fav="${id}" aria-pressed="${favorites.has(id)}">${favorites.has(id)?'★ お気に入り登録済み':'☆ お気に入りに追加'}</button></div><h1 class="mono">${esc(e.name)}</h1>${e.reading?'<p class="muted">読み方 · '+esc(e.reading)+'</p>':''}<div class="tags">${tags(e)}</div><p class="muted">分類 · ${esc(e.kind)} ／ ${esc(e.environment)}</p>
  <h2>一言でいうと</h2><p>${esc(e.label)}</p><h2>やさしい説明</h2><p>${esc(e.description)}</p><h2>技術的な説明</h2><p>${esc(e.explanation)}</p>
  <div class="codehead"><h2>サンプルコード</h2><button data-copy="${id}">コードをコピー</button></div><pre tabindex="0"><code>${esc(e.code)}</code></pre>
  <h2>実行結果</h2>${e.output ? '<pre class="output"><code>'+esc(e.output)+'</code></pre>' : '<p class="muted">実行する時刻、ページ、入力などの条件によって変わります。</p>'}
  <h2>よくある間違い</h2><p>${esc(e.caution)}</p><h2>関連する項目</h2><div class="chips">${related.map(x=>'<a class="pill mono" href="#entry/'+x.id+'">'+esc(x.name)+'</a>').join('')||'関連項目はありません。'}</div>${e.doc?'<p><a href="'+esc(e.doc)+'" target="_blank" rel="noopener noreferrer">参考資料 ↗</a></p>':''}</div>`;
}
let readerModule;
async function openReader() {
  previous = '#code-reader';
  app.innerHTML = '<p role="status">コードを読み解く画面を準備しています…</p>';
  try {
    readerModule ??= await import('./code-reader.js');
    if (location.hash === '#code-reader') readerModule.renderReader(app, entries, say);
  } catch {
    if (location.hash === '#code-reader') app.innerHTML = '<p role="alert">画面を読み込めませんでした。ページを再読み込みして、もう一度試してね。</p>';
  }
}
function render() {
  const route=location.hash||'#home';
  if (route.startsWith('#entry/')) detail(route.slice(7));
  else if(route==='#code-reader') openReader();
  else { const next=route==='#favorites'?'#favorites':'#home'; if(next!==previous && next==='#favorites') Object.assign(filters,{q:'',category:'すべて',level:'すべて',mode:'名前・説明・目的'}); previous=next; listing(next==='#favorites'); }
}
app.addEventListener('click',async event=>{
  const button=event.target.closest('button');
  if(!button) return;
  const d=button.dataset;
  if(d.fav) {
    const saved=favorites.has(d.fav);
    if(saved) favorites.delete(d.fav); else favorites.add(d.fav);
    try { localStorage.setItem('accio-javascript-favorites',JSON.stringify([...favorites])); say(saved?'お気に入りから外しました。':'お気に入りに追加しました。'); }
    catch { if(saved) favorites.add(d.fav); else favorites.delete(d.fav); say('このブラウザではお気に入りを保存できません。'); }
    if(location.hash.startsWith('#entry/')) detail(d.fav); else results(location.hash==='#favorites');
  }
  if(d.purpose) { filters.q=d.purpose; filters.category='すべて'; filters.level='すべて'; filters.mode='名前・説明・目的'; listing(false); document.querySelector('#count').scrollIntoView({block:'center'}); }
  if('reset' in d) { filters.q=''; filters.category='すべて'; filters.level='すべて'; filters.mode='名前・説明・目的'; listing(location.hash==='#favorites'); }
  if(d.copy) {
    try { await navigator.clipboard.writeText(entries.find(e=>e.id===d.copy).code);say('コードをコピーしました。'); }
    catch { say('コピーできませんでした。コードを選択してコピーしてください。'); }
  }

});
try {
  addEventListener('hashchange',()=>{render();scrollTo(0,0);});
  document.querySelector('#go-home').addEventListener('click',event=>{
    Object.assign(filters,{q:'',category:'すべて',level:'すべて',sort:'アルファベット順',mode:'名前・説明・目的'});
    if(location.hash==='#home'||!location.hash) {
      event.preventDefault();
      render();
      scrollTo(0,0);
    }
  });
  render();
} catch(error) { app.textContent=error.message; }

document.querySelector('#clear-favorites').addEventListener('click',()=>{
  if (!confirm('このブラウザのお気に入りをすべて削除しますか？')) return;
  try {
    localStorage.removeItem('accio-javascript-favorites');
    favorites.clear();
    render();
    say('このブラウザのお気に入りを削除しました。');
  } catch { say('お気に入りを削除できませんでした。ブラウザの設定を確認してください。'); }
});

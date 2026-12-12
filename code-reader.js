import './acorn.js';

const notes = {
  IfStatement:'条件を調べて、行う処理を選びます。',
  SwitchStatement:'値に合う case を探して処理を始めます。',
  SwitchCase:'この case に当てはまる場合の処理です。',
  ForStatement:'初期化・条件・更新を使って処理を繰り返します。',
  ForOfStatement:'配列などから値を順番に取り出します。',
  ForInStatement:'オブジェクトの列挙可能な文字列キーを順に取り出します。',
  WhileStatement:'条件が真の間、処理を繰り返します。',
  DoWhileStatement:'処理を一度行い、その後は条件が真の間、繰り返します。',
  BreakStatement:'このループや switch などの外に出ます。',
  ContinueStatement:'残りの処理を飛ばして、次の繰り返しへ進みます。',
  ReturnStatement:'関数を終え、値があれば呼び出し元へ返します。',
  ArrowFunctionExpression:'アロー関数を書いています。渡された値を使って、まとまった処理ができます。',
  FunctionExpression:'この場所で関数を作ります。',
  AssignmentExpression:'右側の値や計算結果を左側に入れます。',
  UpdateExpression:'変数などの値を 1 増やすか、1 減らします。',
  ConditionalExpression:'条件によって二つの値のうち一方を選びます。',
  ArrayExpression:'順番に並んだ値を配列にまとめます。',
  ObjectExpression:'名前と値を組にしたオブジェクトを作ります。',
  AwaitExpression:'Promise などの結果が決まるまで、この非同期処理の続きが待ちます。',
  TryStatement:'例外が起きるかもしれない処理をまとめます。',
  CatchClause:'try で発生した例外を受け取って処理します。',
  ThrowStatement:'例外を発生させます。',
  ClassDeclaration:'同じ形のオブジェクトを作るためのクラスを定義します。',
  ImportDeclaration:'別のモジュールから使うものを読み込みます。',
  ExportNamedDeclaration:'ほかのモジュールから使える名前を公開します。',
  ExportDefaultDeclaration:'モジュールの既定の値を公開します。',
};

function explain(node) {
  if (node.type === 'VariableDeclaration') {
    const action = node.kind === 'const' ? '値を入れ直さない名前' : '値を入れ直せる名前';
    return node.kind + ' で' + action + 'を宣言します。';
  }
  if (node.type === 'FunctionDeclaration') return '「' + (node.id?.name ?? '無名') + '」という関数を定義します。';
  if (node.type === 'CallExpression') {
    const {callee} = node;
    const name = callee.type === 'Identifier' ? callee.name :
      callee.type === 'MemberExpression' && !callee.computed ? callee.property.name : '';
    if (name === 'addEventListener') return 'クリックなどのイベントが起きたときに呼ばれる関数を登録します。';
    if (name === 'log' && callee.object?.name === 'console') return '指定した値をコンソールに表示します。';
    return name ? '「' + name + '」を呼び出します。' : '関数を呼び出します。';
  }
  return notes[node.type];
}

function diagnose(error, lines) {
  const reason = error.message.replace(/ \(\d+:\d+\)$/, '');
  const line = lines[error.loc.line - 1] ?? '';
  if (/Unterminated string/.test(reason)) return ['文字列を閉じる引用符が見つかりません。','例  const name = "アクシオ";'];
  if (/Unterminated template/.test(reason)) return ['テンプレート文字列を閉じるバッククォートが見つかりません。','例  const text = `こんにちは`;'];
  if (/Unterminated comment/.test(reason)) return ['ブロックコメントが閉じられていません。','例  /* メモ */'];
  if (/already been declared/.test(reason)) return ['同じ範囲で同じ名前をもう一度宣言しています。','例  let score = 1; score = 2;'];
  if (/return.*outside of function/.test(reason)) return ['return が関数の外にあります。','例  function answer() { return 42; }'];
  if (/sourceType: module/.test(reason)) return ['この書き方はモジュールとして解析する必要があります。','上の解析モードを「ESモジュール」に切り替えてください。'];
  if (/Unterminated regular expression/.test(reason)) return ['正規表現の終わりを示す / が見つかりません。','例  const pattern = /abc/;'];
  if (/\bconst\s+[\p{L}_$][\p{L}\p{N}_$]*\s*(?:;|$)/u.test(line)) return ['const の宣言には初期値が必要です。','例  const score = 0;'];
  if (/=\s*;/.test(line)) return ['= の右側に入れる値が必要です。','例  let score = 0;'];
  return ['この位置で構文解析が止まりました。原因が手前の行にあることもあります。','例  if (score > 0) { console.log(score); } のように、括弧の開きと閉じを確認してください。'];
}

export function analyze(code, sourceType, parser=globalThis.acorn) {
  const lines = code.split(/\r\n|\r|\n|\u2028|\u2029/);
  const byLine = lines.map(()=>new Set());
  let problem;
  try {
    const tree = parser.parse(code, {
      ecmaVersion:'latest', sourceType, locations:true,
      onComment:(_block,_text,_start,_end,loc)=>byLine[loc.line-1].add('人が読むためのコメントです。'),
    });
    const pending = [tree];
    while (pending.length) {
      const node = pending.pop();
      const explanation = explain(node);
      if (explanation) byLine[node.loc.start.line-1].add(explanation);
      if (node.type === 'IfStatement' && node.alternate && node.alternate.type !== 'IfStatement') {
        byLine[node.alternate.loc.start.line-1].add('条件に当てはまらなかった場合の処理です。');
      }
      for (const value of Object.values(node).reverse()) {
        if (Array.isArray(value)) pending.push(...value.filter(child=>child?.type).reverse());
        else if (value?.type) pending.push(value);
      }
    }
  } catch (error) {
    if (!(error instanceof SyntaxError) || !error.loc) throw error;
    problem = {line:error.loc.line,column:error.loc.column, message:error.message, tips:diagnose(error,lines)};
  }
  return {lines,byLine,problem};
}

function create(tag,text,cls) {
  const el = document.createElement(tag);
  if (text) el.textContent = text;
  if (cls) el.className = cls;
  return el;
}

export function renderReader(app) {
  app.innerHTML = `<section class="article panel"><p class="eyebrow">ACCIO CODE READER</p><h1>コードを読み解く</h1><p>JavaScript を貼り付けると、書いてある処理を行ごとに説明します。コードはブラウザ内だけで解析され、実行や外部送信はされません。</p><form class="reader-form"><label for="reader-mode">解析モード</label><select id="reader-mode"><option value="script">通常の JavaScript</option><option value="module">ESモジュール（import / export）</option></select><label for="reader-code">JavaScript のコード</label><textarea id="reader-code" class="mono" maxlength="20000" spellcheck="false" placeholder="ここにコードを貼り付けてね"></textarea><div class="actions"><button class="primary">読み解く</button><button type="button" id="reader-example">サンプルを入れる</button></div></form><div id="reader-result" aria-live="polite"></div></section>`;
  const input = app.querySelector('#reader-code');
  const result = app.querySelector('#reader-result');
  app.querySelector('#reader-example').onclick = () => {
    input.value = 'const scores = [30, 80, 95];\nfor (const score of scores) {\n  if (score >= 60) {\n    console.log("合格");\n  }\n}';
    input.focus();
  };
  app.querySelector('form').onsubmit = event => {
    event.preventDefault();
    result.replaceChildren();
    if (!input.value.trim()) {result.append(create('p','コードを入力してね。','error'));return;}
    let parsed;
    try {parsed=analyze(input.value,app.querySelector('#reader-mode').value);}
    catch {result.append(create('p','解析に失敗しました。コードを短くして試してください。','error'));return;}
    const {lines,byLine,problem}=parsed;
    result.append(create('h2',problem ? '構文エラーが見つかりました' : '行ごとの説明'));
    if (problem) {
      result.append(create('p',problem.line+'行目・'+(problem.column+1)+'文字目付近。'+problem.tips[0],'error'));
      result.append(create('p',problem.tips[1]));
      result.append(create('p','解析器のメッセージ · '+problem.message,'muted'));
      result.append(create('p','構文を直すと、行ごとの説明を表示できます。','muted'));
    } else {
      result.append(create('p','構文解析に成功しました。実行時エラーや実行結果は、入力や環境によって変わります。','muted'));
    }
    const list = create('ol',null,'reader-lines');
    lines.forEach((line,i)=>{
      const item=create('li',null,'reader-line');
      const head=create('div',null,'reader-line-head');
      const code=create('code');
      head.append(create('span',String(i+1),'reader-number'),code);
      if (problem?.line===i+1) {
        code.append(line.slice(0,problem.column),create('mark',line[problem.column]??'▏','reader-issue'),line.slice(problem.column+1));
      } else code.textContent=line||' ';
      item.append(head);
      if (!problem) {
        const descriptions=[...byLine[i]];
        const fallback = !line.trim() ? '読みやすくするための空行です。' :
          /^[})\];,]+$/.test(line.trim()) ? '前の行から続くブロックや式を閉じます。' : '構文は読み取れましたが、この行の詳しい説明には対応していません。';
        item.append(create('p',descriptions.join(' ')||fallback,'reader-notes'));
      }
      list.append(item);
    });
    result.append(list);
  };
}

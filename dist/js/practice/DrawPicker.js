/** 抽题面板、题数、题型选择与随机练习入口。 */
class DrawPicker {
  static selection = null;

  static formatPicker(s) {
    if (s.scope.zone) return '';
    const raw = RandomDraw.baseRows(s);
    return (
      (Language.english
        ? '<div class="typePills" role="group" aria-label="Practice type">'
        : '<div class="typePills" role="group" aria-label="练习类型">') +
      (['geo', 'csp', 'bc', 'csa'].includes(ViewState.course) ? ['M', 'F'] : ['M', 'F', 'E'])
        .map((f) => {
          let n = raw.filter((q) => q.book === f).length;
          return (
            '<button data-act="changeType" type="button" data-id="' +
            f +
            '" aria-pressed="' +
            (s.format === f) +
            '" ' +
            (n ? '' : 'disabled') +
            '>' +
            Labels.typeText[f] +
            '<small>' +
            n +
            '</small></button>'
          );
        })
        .join('') +
      '</div>'
    );
  }

  static scopeTitle(s) {
    if (s?.offline) return Language.english ? 'Offline' : '离线';
    if (
      ViewState.course === 'csa' ||
      ViewState.course === 'geo' ||
      ViewState.course === 'csp' ||
      ViewState.course === 'bc'
    ) {
      if (s.scope.zone === 'catalog') {
        const kind = JSON.parse(s.scope.catalogKey)[0];
        return kind === 'M' ? 'MCQ' : CatalogFilters.courseKinds()[kind];
      }
      if (s.scope.zone) return QuestionBank.setsByZone[s.scope.zone].name;
    }
    return s.scope.zone === 'lab' && s.format === 'M'
      ? Language.english
        ? 'Lab MCQ'
        : '实验 MCQ'
      : Labels.typeText[s.format];
  }

  static drawText(s, ok = true) {
    if (Language.english) {
      const title =
        s.format === 'M'
          ? 'MCQ'
          : ViewState.course === 'csp'
            ? 'Create prompt'
            : s.format === 'E'
              ? 'lab FRQ'
              : 'FRQ';
      return (
        Dom.icon('shuffle', 16) +
        (ok ? 'Try ' + s.n + ' ' + title + (s.n === 1 ? '' : 's') : 'Try ' + title + 's')
      );
    }
    return (
      Dom.icon('shuffle', 16) +
      (ok
        ? (Language.english ? 'Try ' : '抽 ') + s.n + (Language.english ? ' questions ' : ' 道 ')
        : Language.english
          ? 'Try · '
          : '抽题 · ') +
      DrawPicker.scopeTitle(s)
    );
  }

  static sizeOK(n, max) {
    return Number.isInteger(n) && n > 0 && n <= max;
  }

  static countBar(n, max, key) {
    let valid = DrawPicker.sizeOK(n, max);
    let html = [1, 3, 5, 10]
      .map(
        (v) =>
          '<button type="button" data-act="preset" data-id="' +
          key +
          '-' +
          v +
          '" aria-pressed="' +
          (n === v) +
          '" ' +
          (max < v ? 'disabled' : '') +
          '>' +
          v +
          '</button>',
      )
      .join('');
    return (
      '<div class="qty" id="' +
      key +
      (Language.english ? 'Row"><span>How many?</span>' : 'Row"><span>抽题数量</span>') +
      html +
      '<label><input id="' +
      key +
      '" inputmode="numeric" type="number" min="1" max="' +
      max +
      (Language.english
        ? '" step="1" aria-label="Custom question count" value="'
        : '" step="1" aria-label="自定义抽题数量" value="') +
      (Number.isInteger(n) && n > 0 ? n : '') +
      (Language.english
        ? '" placeholder="No."> </label></div><div class="qtyIssue" role="status" id="'
        : '" placeholder="自定"> 道</label></div><div class="qtyIssue" role="status" id="') +
      key +
      'Msg">' +
      (valid ? '' : DrawPicker.limitMsg(max)) +
      '</div>'
    );
  }

  static limitMsg(max) {
    return max
      ? (Language.english ? 'Enter a whole number from 1 to ' : '请输入 1 到 ') +
          max +
          (Language.english ? ' . You can choose up to ' : ' 之间的整数，当前最多可抽 ') +
          max +
          (Language.english ? ' questions.' : ' 道。')
      : Language.english
        ? 'No questions match. Try changing the filters.'
        : '当前范围暂无原题，请调整筛选。';
  }

  static countValue(key) {
    let el = Dom.byId(key);
    return el && el.value !== '' ? Number(el.value) : 0;
  }

  static countUpdate(key) {
    let el = Dom.byId(key);
    if (!el) return;
    let n = DrawPicker.countValue(key),
      max = Number(el.max),
      ok = DrawPicker.sizeOK(n, max);
    let state = key === 'qSize' ? DrawPicker.selection : RandomDraw.createDraw();
    if (!state) return;
    state.n = n;
    if (ok) RandomDraw.amountChoice.set(RandomDraw.practiceKey(state), n);
    if (ok && key === 'sSize' && state.scope.zone === 'catalog')
      CatalogFilters.catalogState().qty = n;
    Dom.byId(key + 'Msg').textContent = ok ? '' : DrawPicker.limitMsg(max);
    for (let bt of document.querySelectorAll('#' + key + 'Row [data-act="preset"]'))
      bt.setAttribute('aria-pressed', String(Number(bt.dataset.id.split('-')[1]) === n));
    let bt = document.querySelector(
      key === 'qSize'
        ? '#dialog [data-act="launchDraw"]'
        : '#practicePicker [data-act="quickDraw"]',
    );
    if (bt) {
      bt.disabled = !ok;
      bt.innerHTML = DrawPicker.drawText(state, ok);
    }
  }

  static picker(s) {
    let ctx = s.scope,
      r = ctx.r,
      rows = RandomDraw.candidates(s),
      count = rows.length,
      nt = rows.filter((q) => q.extra).length;
    let title = ctx.zone
      ? (ctx.zoneUnit
          ? 'Unit ' + ctx.zoneUnit + ' · '
          : Language.english
            ? 'All units · '
            : '全部单元 · ') + DrawPicker.scopeTitle(s)
      : r?.type === 's'
        ? Language.english
          ? 'Related topics'
          : '关联主题练习'
        : r?.type === 'l'
          ? Language.english
            ? 'Practice this goal'
            : '本目标练习'
          : Language.english
            ? 'Practice this topic'
            : '本考点练习';
    let last = DrawHistory.lastSet(s);
    let resume =
      '<span id="continueHost">' +
      (last
        ? Dom.button(
            'resumeSet',
            Dom.icon('time', 14) + (Language.english ? 'Continue' : '继续上次'),
            'text',
          )
        : '') +
      '</span>';
    return (
      '<section id="practicePicker" class="qinline pickBox"><div class="pair"><strong>' +
      Dom.escape(title) +
      '</strong><small>' +
      count +
      (Language.english ? (count === 1 ? ' question' : ' questions') : ' 道') +
      (['geo', 'csp', 'csa', 'bc', 'p1', 'p2', 'em'].includes(ViewState.course)
        ? ''
        : (Language.english ? ' · Extra practice ' : ' · 册外 ') +
          nt +
          (Language.english ? (nt === 1 ? ' question' : ' questions') : ' 道')) +
      '</small></div>' +
      Calculus.calcToggle() +
      DrawPicker.formatPicker(s) +
      (count
        ? DrawPicker.countBar(s.n, count, 'sSize') +
          '<div class="pickActions">' +
          '<button type="button" data-act="quickDraw" class="primary" ' +
          (DrawPicker.sizeOK(s.n, count) ? '' : 'disabled') +
          '>' +
          DrawPicker.drawText(s, DrawPicker.sizeOK(s.n, count)) +
          '</button>' +
          Dom.button(
            'drawOptions',
            Dom.icon('options', 16) + (Language.english ? 'Filters' : '筛选'),
            'light',
          ) +
          resume +
          '</div>'
        : '<small>' +
          (Calculus.calcRestricted()
            ? Calculus.calcNoMatch(ctx)
            : ctx.r?.type === 'l' && !ctx.qs.length
              ? ViewState.course !== 'stats'
                ? Language.english
                  ? 'Go back to the main topic for more practice.'
                  : '可回到所属主题练习其他相关原题。'
                : ctx.r.id === '1.1.B'
                  ? Language.english
                    ? 'Use “Read & recall” to write a research question. See page 311 for an example. There is no dedicated question yet.'
                    : '用本页「读完再测」练习写研究问题，第 311 页有示范。暂无单独配套原题。'
                  : ctx.r.id === '1.3.A'
                    ? Language.english
                      ? 'Review page 309 and create a table from F109 on your own. There is no dedicated question yet.'
                      : '先看学案第 309 页，照着 F109 数据独立制表。暂无单独配套原题。'
                    : Language.english
                      ? 'No questions match this goal yet. Try practicing the main topic.'
                      : '暂未找到直接对应这个目标的原题。可返回上一级主题练习。'
              : Language.english
                ? 'No questions of this type match your filters.'
                : '当前范围没有这种题型，未加入其他题目。') +
          '</small>') +
      '</section>'
    );
  }

  static refreshPicker() {
    if (!ViewState.selectedRow && ViewState.page === 'catalog')
      return CatalogActions.catalogRefresh();
    if (
      (!ViewState.selectedRow && ViewState.page !== 'practiceZone') ||
      !Dom.byId('practicePicker')
    )
      return;
    const sheet = Dom.byId('sheet'),
      top = sheet?.scrollTop;
    Dom.byId('practicePicker').outerHTML = DrawPicker.picker(RandomDraw.createDraw());
    if (sheet && top !== undefined) sheet.scrollTop = top;
  }

  static entry(r, small = false) {
    if (!QuestionBank.hasBank(r?.k || ViewState.course)) return '';
    if (!small)
      return ViewState.page === 'practiceZone'
        ? Dom.button(
            'tab',
            Dom.icon('map', 17) + (Language.english ? 'Back to map' : '返回地图'),
            'light',
            'map',
          )
        : '<div class="qentry homePick">' +
            Dom.button(
              'drawOptions',
              Dom.icon('shuffle', 16) + 'MCQ',
              'qstart',
              'M',
              Language.english ? 'MCQs by unit' : '按单元抽 MCQ',
            ) +
            Dom.button(
              'drawOptions',
              ViewState.course === 'csp' ? 'Create' : 'FRQ',
              'qmore',
              'F',
              ViewState.course === 'csp'
                ? Language.english
                  ? 'Practice Create'
                  : '抽 Create 练习'
                : Language.english
                  ? 'Regular FRQs by unit'
                  : '按单元抽常规 FRQ',
            ) +
            '</div>';
    return DrawPicker.picker(RandomDraw.createDraw(RandomDraw.scopeFor(r)));
  }

  static selectField(id, name, values, current) {
    return (
      '<label class="qfield"><span>' +
      name +
      '</span><select id="' +
      id +
      '">' +
      values
        .map(
          ([value, label]) =>
            '<option value="' +
            Dom.escape(value) +
            '"' +
            (String(value) === String(current) ? ' selected' : '') +
            '>' +
            Dom.escape(label) +
            '</option>',
        )
        .join('') +
      '</select></label>'
    );
  }

  static choicesOf(rows, field, first) {
    let counts = new Map();
    for (let q of rows) counts.set(q[field], (counts.get(q[field]) || 0) + 1);
    return [
      ['', first],
      ...[...counts.entries()]
        .sort(
          (a, b) =>
            b[1] - a[1] ||
            Language.text(a[0]).localeCompare(
              Language.text(b[0]),
              Language.english ? 'en' : 'zh-CN',
            ),
        )
        .map(([name, n]) => [
          name,
          Language.text(name) +
            (Language.english ? ' (' : '（') +
            n +
            (Language.english ? ')' : '）'),
        ]),
    ];
  }

  static labelFor(s) {
    return s.scope.r
      ? s.scope.label
      : s.range === 'all'
        ? (Language.english ? 'All ' : '全部') + QuestionBank.bankName()
        : s.scope.label;
  }

  static showDrawOptions() {
    const s = DrawPicker.selection,
      ctx = s.scope;
    const formatRows = RandomDraw.candidates({
      ...s,
      group: '',
      method: '',
      difficulty: '',
    });
    const groupRows = RandomDraw.candidates({
      ...s,
      method: '',
      difficulty: '',
    });
    const methodRows = RandomDraw.candidates({
      ...s,
      difficulty: '',
    });
    const rows = RandomDraw.candidates(s),
      fresh = rows.filter((q) => !DrawHistory.recent.includes(q.id)).length;
    let scope =
      ctx.r || ctx.zone
        ? ''
        : DrawPicker.selectField(
            'qRange',
            Language.english ? 'Choose units' : '抽题范围',
            [
              ['here', ctx.label],
              [
                'all',
                (Language.english ? 'All ' : '全部') +
                  QuestionBank.bankName() +
                  (Language.english ? ' units' : '单元'),
              ],
            ],
            s.range,
          );
    let extras =
      scope +
      '<div class="qgrid">' +
      DrawPicker.selectField(
        'qGroup',
        Language.english ? 'Category' : '题型',
        DrawPicker.choicesOf(
          formatRows,
          'group',
          Language.english ? 'All categories' : '全部题型',
        ),
        s.group,
      ) +
      DrawPicker.selectField(
        'qDifficulty',
        Language.english ? 'Difficulty' : '难度',
        [
          ['', Language.english ? 'Any' : '不限'],
          ...[1, 2, 3, 4, 5].map((i) => [
            i,
            i + ' / 5（' + methodRows.filter((q) => q.difficulty === i).length + '）',
          ]),
        ],
        s.difficulty,
      ) +
      '</div>' +
      DrawPicker.selectField(
        'qMethod',
        Language.english ? 'Method' : '解法分类',
        DrawPicker.choicesOf(groupRows, 'method', Language.english ? 'All methods' : '全部解法'),
        s.method,
      );
    let last = DrawHistory.lastSet(s);
    let history = last
      ? Dom.button(
          'resumeSet',
          Dom.icon('time', 14) +
            (Language.english ? 'Continue · ' : '继续上次 · ') +
            (last.at + 1) +
            ' / ' +
            last.items.length,
          'text',
        )
      : '';
    let lead =
      '<div class="pair chooseHead"><b>' +
      Dom.escape(DrawPicker.labelFor(s)) +
      '</b>' +
      history +
      '</div>' +
      Calculus.calcToggle() +
      DrawPicker.formatPicker(s) +
      (['geo', 'csp', 'csa', 'bc', 'p1', 'p2', 'em'].includes(ViewState.course)
        ? ''
        : '<div class="qsources">' +
          [
            ['', Language.english ? 'Extra questions first' : '优先册外'],
            ['new', Language.english ? 'Extra questions only' : '只抽册外'],
            ['old', Language.english ? 'Original set only' : '只抽旧册'],
          ]
            .map(([k, label]) => Dom.button('sourceFilter', label, s.source === k ? 'on' : '', k))
            .join('') +
          '</div>');
    let summary =
      DrawPicker.countBar(s.n, rows.length, 'qSize') +
      '<div class="qsummary"><div><b>' +
      rows.length +
      (Language.english ? ' matches</b><small>New to you · ' : ' 道符合条件</b><small>未抽过 ') +
      fresh +
      (Language.english ? (fresh === 1 ? ' question' : ' questions') : ' 道') +
      (['geo', 'csp', 'csa', 'bc', 'p1', 'p2', 'em'].includes(ViewState.course)
        ? ''
        : (Language.english ? ' · Extra practice ' : ' · 册外 ') +
          rows.filter((q) => q.extra).length +
          (Language.english ? ' questions' : ' 道')) +
      '</small></div><button type="button" data-act="launchDraw" class="primary" ' +
      (DrawPicker.sizeOK(s.n, rows.length) ? '' : 'disabled') +
      '>' +
      DrawPicker.drawText(s, DrawPicker.sizeOK(s.n, rows.length)) +
      '</button></div>';
    Dialogs.modal(
      'drawOptions',
      DrawPicker.scopeTitle(s) + (Language.english ? ' · Practice filters' : ' · 抽题筛选'),
      lead +
        extras +
        Difficulty.sortField('drawSort') +
        summary +
        (Language.english
          ? '<details class="numFinder"><summary>Find similar questions by ID</summary><div class="qlook">' +
            '<input id="likeNum" aria-label="Question ID" maxlength="8" placeholder="'
          : '<details class="numFinder"><summary>按题号查找同解法</summary><div class="qlook">' +
            '<input id="likeNum" aria-label="旧题号" maxlength="8" placeholder="') +
        (['bc', 'csa', 'csp', 'geo', 'p1', 'p2', 'em'].includes(ViewState.course)
          ? Language.english
            ? 'e.g. M009, F001'
            : '例如 M009、F001'
          : ViewState.course === 'stats'
            ? Language.english
              ? 'e.g. M009, F093, D049'
              : '例如 M009、F093、D049'
            : Language.english
              ? 'e.g. 009, F02, E03, D049'
              : '例如 009、F02、E03、D049') +
        '">' +
        Dom.button(
          'lookupNum',
          Language.english ? 'Find similar questions' : '查找同解法',
          'light',
        ) +
        (Language.english
          ? '</div><small>We’ll look for other questions that use the same method and match your filters.</small>' +
            '<div id="qFound"></div></details>'
          : '</div><small>只查同一题型、当前范围和题源，自动排除原题。</small><div id="qFound"></div></details>'),
      'drawModal',
    );
  }
}

/** 按原题编号查找题目、核对版本并显示匹配结果。 */
class QuestionLookup {
  static numLookup(str) {
    if (ViewState.course === 'mech') {
      const m = String(str)
        .trim()
        .toUpperCase()
        .match(/^([MDEFR]?)[ -]?(\d{1,4})$/);
      if (!m) return null;
      const b = m[1] || 'M',
        n = String(+m[2]),
        q =
          QuestionBank.byId[
            QuestionSources.mechAlias(b + n.padStart('FE'.includes(b) ? 2 : 3, '0'))
          ] || QuestionBank.byId[QuestionSources.mechAlias(b + n.padStart(3, '0'))];
      return q && QuestionBank.isEligible(q) ? q : null;
    }
    let code = String(str).trim().toUpperCase();
    if (/^R\d{1,4}$/.test(code)) {
      const r = QuestionBank.byId['R' + String(+code.slice(1)).padStart(3, '0')];
      return r && QuestionBank.isEligible(r) ? r : null;
    }
    let m = String(str)
      .toUpperCase()
      .trim()
      .match(/^([MEFDSR]?)[ -]?(\d{1,4})$/);
    if (!m) return null;
    let b = m[1] || 'M',
      n = String(Number(m[2]));
    if (ViewState.course === 'stats') {
      const q = QuestionBank.byId[b + n.padStart(b === 'S' ? 2 : 3, '0')];
      return q && QuestionBank.isEligible(q) ? q : null;
    }
    if (ViewState.course === 'bc' || ViewState.course === 'csa' || Physics.isPhysicsBank()) {
      const q =
        QuestionBank.byId[QuestionBank.canonicalRef(b + n.padStart(3, '0'))] ||
        QuestionBank.byId[b + n.padStart(4, '0')];
      return q && QuestionBank.isEligible(q) ? q : null;
    }
    return (
      QuestionBank.byId[
        b +
          n.padStart(
            b === 'S'
              ? 2
              : ViewState.course === 'stats' ||
                  ViewState.course === 'geo' ||
                  ViewState.course === 'csp' ||
                  b === 'M' ||
                  b === 'D'
                ? 3
                : 2,
            '0',
          )
      ] || null
    );
  }

  static findByNumber() {
    let q = QuestionLookup.numLookup(Dom.byId('likeNum').value);
    if (!q) {
      Dom.byId('qFound').innerHTML = Language.english
        ? '<p class="error">Enter a valid question ID.</p>'
        : '<p class="error">请填写有效的题号。</p>';
      return;
    }
    if (q.book !== DrawPicker.selection.format) {
      Dom.byId('qFound').innerHTML =
        (Language.english
          ? '<p class="error">This ID belongs to'
          : '<p class="error">此编号属于') +
        Labels.typeText[q.book] +
        (Language.english
          ? '. Switch to that question type to find similar problems.</p>'
          : '，请在对应题型查找。</p>');
      return;
    }
    const s = {
      ...RandomDraw.createDraw(DrawPicker.selection.scope, 1, DrawPicker.selection.format),
      source: DrawPicker.selection.source,
      range: DrawPicker.selection.range,
      ref: q,
      method: q.method,
    };
    const available = RandomDraw.candidates(s),
      n = available.length;
    Dom.byId('qFound').innerHTML =
      '<div class="qfound"><div><strong>' +
      Dom.escape(Language.text(q.method)) +
      '</strong><small>' +
      QuestionSources.displayId(q) +
      QuestionTags.badges(q) +
      ' · ' +
      (n
        ? (Language.english ? 'Found ' : '另有 ') +
          n +
          (Language.english
            ? n === 1
              ? ' similar question'
              : ' similar questions'
            : ' 道同解法题') +
          (['geo', 'csp', 'csa', 'bc', 'p1', 'p2', 'em'].includes(ViewState.course)
            ? ''
            : (Language.english ? ' · Extra questions ' : '，其中册外 ') +
              available.filter((v) => v.extra).length +
              (Language.english ? ' ' : ' 道'))
        : Language.english
          ? 'No other questions match this method and your current filters.'
          : '当前范围没有其他同解法原题') +
      '</small></div>' +
      (n
        ? Dom.button(
            'chooseMethod',
            Language.english ? 'Practice this method' : '选择这类题',
            'light',
            q.id,
          )
        : '') +
      '</div>';
    if (n)
      Dom.byId('qFound').innerHTML +=
        '<div class="qlist">' +
        available
          .sort((a, b) => Difficulty.difficultyCompare(a, b))
          .map(
            (x) =>
              '<div class="qmatch"><div><strong>' +
              Dom.escape(QuestionSources.displayId(x)) +
              QuestionTags.badges(x) +
              ' · ' +
              (['geo', 'csp', 'csa', 'bc', 'p1', 'p2', 'em'].includes(ViewState.course)
                ? Dom.escape(Language.text(x.group))
                : x.extra
                  ? Language.english
                    ? 'Extra'
                    : '册外'
                  : Language.english
                    ? 'Original set'
                    : '旧册') +
              (Language.english ? ' · Difficulty ' : ' · 难度 ') +
              x.difficulty +
              '/5</strong><small>' +
              Dom.escape(Language.text(QuestionBank.driveDocs[x.drive.src].name)) +
              (Language.english ? ' · Question ' : ' · 原题 ') +
              x.drive.num +
              ' · ' +
              QuestionSources.drivePage(x) +
              '</small></div>' +
              Dom.button(
                'exactDraw',
                Language.english ? 'View question' : '查看原题',
                'light',
                x.id,
              ) +
              '</div>',
          )
          .join('') +
        '</div>';
    Dom.byId('qFound').scrollIntoView?.({
      block: 'nearest',
    });
  }
}

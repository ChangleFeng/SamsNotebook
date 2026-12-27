/** 题目难度说明、难度筛选与排序。 */
class Difficulty {
  static sortModes = new Map();

  static sortOptions() {
    const opts = [
      ['asc', Language.english ? 'Easiest first' : '难度从低到高'],
      ['desc', Language.english ? 'Hardest first' : '难度从高到低'],
      ['unit', Language.english ? 'Unit & difficulty' : '按单元和难度'],
      ['id', Language.english ? 'Question ID' : '按题号'],
    ];
    opts.push(['year', Language.english ? 'Newest first' : '年份从新到旧']);
    return opts;
  }

  static sortMode() {
    if (!Difficulty.sortModes.has(ViewState.course)) {
      let saved;
      try {
        saved = localStorage.getItem(QuestionBank.bankKey(ViewState.course) + '.order');
      } catch {}
      Difficulty.sortModes.set(
        ViewState.course,
        Difficulty.sortOptions().some((x) => x[0] === saved) ? saved : 'asc',
      );
    }
    return Difficulty.sortModes.get(ViewState.course);
  }

  static setSort(v) {
    if (!Difficulty.sortOptions().some((x) => x[0] === v)) return false;
    Difficulty.sortModes.set(ViewState.course, v);
    try {
      localStorage.setItem(QuestionBank.bankKey(ViewState.course) + '.order', v);
    } catch {}
    return true;
  }

  static sortField(id) {
    return (
      '<div class="sortField">' +
      DrawPicker.selectField(
        id,
        id === 'drawSort'
          ? Language.english
            ? 'Question order'
            : '抽题后排序'
          : Language.english
            ? 'Sort'
            : '排序',
        Difficulty.sortOptions(),
        Difficulty.sortMode(),
      ) +
      '</div>'
    );
  }

  static difficultyCompare(a, b) {
    const mode = Difficulty.sortMode(),
      d = a.difficulty - b.difficulty;
    if (mode === 'id')
      return a.id.localeCompare(b.id, 'en', {
        numeric: true,
      });
    if (mode === 'year') return ReleasedExams.cbNewer(a, b);
    const u = QuestionBank.primaryUnit(a) - QuestionBank.primaryUnit(b);
    return (
      (mode === 'unit' ? u || d : mode === 'desc' ? -d || u : d || u) ||
      a.id.localeCompare(b.id, 'en', {
        numeric: true,
      })
    );
  }

  static ratingChange(q) {
    return !q.prior ? 'same' : q.prior > q.difficulty ? 'down' : 'up';
  }

  static difficultyGuide(q) {
    if (!q)
      return (
        (Language.english
          ? '<details class="scaleHelp"><summary>How we rate difficulty</summary>' +
            '<p>When we don’t have scores, we look at the steps and calculations needed. A long question, a lab ' +
            'setting or a newer edition alone won’t make it harder.</p><ol>'
          : '<details class="scaleHelp"><summary>难度如何划分</summary><p>没有答对率时，按实际设问需要的推理和计算估计。实验背景、题目长度和新旧版本不单独计分。</p><ol>') +
        Labels.difficultyLevels.map((t) => '<li>' + t + '</li>').join('') +
        '</ol><p>' +
        Labels.rateScale +
        (Language.english
          ? ' These numbers only describe the students who took that exam. Your level is tracked separately.</p>' +
            '<p>Harder MCQs are levels 4 and 5. In “Make a test”, choose “More filters” to find questions whose ' +
            'difficulty changed.</p></details>'
          : ' 这只反映该批考生的表现。难度是本站的练习分级，和你的掌握等级分开记录。</p><p>综合难题收录 4–5 级 MCQ。可在组卷的「更多筛选」中查看本次上调或下调的题。</p></details>')
      );
    const mark = q.prior
      ? (Language.english ? 'Previously ' : '上次 ') +
        q.prior +
        (Language.english ? '/5 → now ' : '/5 → 本次 ') +
        q.difficulty +
        '/5'
      : (Language.english ? 'Still rated ' : '本次复核维持 ') + q.difficulty + '/5';
    const desc =
      q.correctRate != null
        ? (Language.english ? 'Students who got it right ' : '原卷答对率 ') +
          Dom.escape(q.correctRate) +
          (Language.english ? '% · On this exam' : '% · 仅反映这批考生的表现')
        : Labels.difficultyLevels[q.difficulty - 1] + (Language.english ? '.' : '。');
    const note =
      q.correctRate != null
        ? Labels.rateScale
        : Dom.escape(
            Language.english
              ? Language.lexicon[q.ratingNote] || Language.text(q.method)
              : q.ratingNote || q.method,
          );
    return (
      (Language.english
        ? '<details class="paperExtra ratingDetails"><summary>Why is this rated '
        : '<details class="paperExtra ratingDetails"><summary>难度 ') +
      q.difficulty +
      (Language.english ? '/5?</summary><div><b>' : '/5 的依据</summary><div><b>') +
      mark +
      '</b> · ' +
      (q.correctRate != null
        ? Language.english
          ? 'Based on exam scores'
          : '按原卷答对率分档'
        : Language.english
          ? 'Based on the steps needed'
          : '按解题步骤估计') +
      '</div><div>' +
      desc +
      '</div><small>' +
      note +
      '</small></details>'
    );
  }
}

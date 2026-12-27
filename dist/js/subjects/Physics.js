/** 物理题库的新旧版本、来源标签与版本切换。 */
class Physics {
  static isPhysicsBank(k = ViewState.course) {
    return ['p1', 'p2', 'em'].includes(k);
  }

  static physicsEnglish() {
    return {
      p1: 'AP PHYSICS 1',
      p2: 'AP PHYSICS 2',
      em: 'AP PHYSICS C E&M',
    }[ViewState.course];
  }

  static practiceUnit(id) {
    return Courses.catalog[ViewState.course].units.find((u) => Number(u.id) === Number(id));
  }

  static editions = new Map();

  static edition() {
    return ViewState.course === 'stats'
      ? Physics.editions.get(ViewState.course) || 'current'
      : ['p1', 'p2', 'em', 'csa', 'mech'].includes(ViewState.course)
        ? Physics.editions.get(ViewState.course) || ''
        : '';
  }

  static editionMatches(q) {
    if (ViewState.course === 'stats')
      return (
        Physics.edition() === 'expanded' ||
        (Physics.edition() === 'archived' ? !!q.legacyOnly : !q.legacyOnly)
      );
    switch (Physics.edition()) {
      case 'modern':
        return !!q.modern;
      case 'legacy':
        return !!q.legacy;
      case 'both':
        return !!(q.legacy && q.modern);
      case 'added':
        return q.modern && !q.legacy;
      default:
        return true;
    }
  }

  static physicsBadge(q) {
    const tag = q.premium
      ? 'Premium 2027'
      : q.modern
        ? q.legacy
          ? Language.english
            ? 'Both editions'
            : '新旧共有'
          : Language.english
            ? '2026 edition'
            : '2026 新版'
        : ViewState.course === 'em'
          ? q.progress
            ? Language.english
              ? 'Progress check'
              : '进度检测'
            : ''
          : Language.english
            ? 'Older edition'
            : '旧版';
    return tag ? '<span class="edTag' + (q.modern ? ' fresh' : '') + '">' + tag + '</span>' : '';
  }

  static physicsFrequency(q) {
    const wt = Physics.practiceUnit(QuestionBank.primaryUnit(q))?.weight;
    return q.book === 'M' && wt
      ? (Language.english ? 'Unit exam weight ' : '单元权重 ') + wt
      : Language.english
        ? 'No estimate for this question'
        : '单题概率待定';
  }

  static editionPicker() {
    if (ViewState.course === 'stats') {
      const old = QuestionBank.questions.filter((q) => q.legacyOnly).length;
      if (!old) return '';
      return (
        (Language.english
          ? '<div class="editionPicker" role="group" aria-label="Statistics topics">'
          : '<div class="editionPicker" role="group" aria-label="统计考纲范围">') +
        [
          ['current', Language.english ? 'Current topics' : '现行考纲'],
          ['expanded', Language.english ? 'Include older topics' : '含旧纲拓展'],
          [
            'archived',
            (Language.english ? 'Older topics only ' : '仅旧纲 ') +
              old +
              (Language.english ? ' questions' : ' 题'),
          ],
        ]
          .map(
            ([k, t]) =>
              '<button type="button" data-act="edition" data-id="' +
              k +
              '" aria-pressed="' +
              (k === Physics.edition()) +
              '">' +
              t +
              '</button>',
          )
          .join('') +
        '</div>'
      );
    }
    if (!['p1', 'p2', 'em', 'csa', 'mech'].includes(ViewState.course)) return '';
    const opts = [
      ['', Language.english ? 'All editions' : '全部版本'],
      ['modern', Language.english ? '2026 edition' : '2026 新版'],
      ['added', Language.english ? 'New questions only' : '仅新版新增'],
      ['legacy', Language.english ? 'Older edition' : '旧版'],
    ];
    if (QuestionSources.dualBank())
      opts.push(['both', Language.english ? 'Both editions' : '新旧共有']);
    return (
      (Language.english
        ? '<div class="editionPicker" role="group" aria-label="Question edition">'
        : '<div class="editionPicker" role="group" aria-label="题库版本">') +
      opts
        .map(
          ([k, t]) =>
            '<button type="button" data-act="edition" data-id="' +
            k +
            '" aria-pressed="' +
            (k === Physics.edition()) +
            '">' +
            t +
            '</button>',
        )
        .join('') +
      '</div>'
    );
  }

  static updateEdition(id) {
    if (
      !(ViewState.course === 'stats'
        ? ['current', 'expanded', 'archived'].includes(id)
        : ['p1', 'p2', 'em', 'csa', 'mech'].includes(ViewState.course) &&
          (['', 'modern', 'added', 'legacy'].includes(id) ||
            (QuestionSources.dualBank() && id === 'both'))) ||
      !['', 'drawOptions', 'learn'].includes(ViewState.popup)
    )
      return;
    Physics.editions.set(ViewState.course, id);
    CatalogFilters.catalogState().offset = 0;
    KnowledgeMap.topicSizes.clear();
    Layout.refresh();
    if (ViewState.popup === 'drawOptions') {
      const n = DrawPicker.selection.n,
        range = DrawPicker.selection.range;
      DrawPicker.selection = RandomDraw.createDraw(
        RandomDraw.basePickerScope(),
        n,
        DrawPicker.selection.format,
      );
      DrawPicker.selection.range = range;
      DrawPicker.showDrawOptions();
    }
    if (ViewState.popup === 'learn') ReviewPlan.showPlan();
  }

  static physicsInfo() {
    const n = QuestionBank.questions.filter((q) => q.modern).length,
      b = QuestionBank.questions.filter((q) => q.modern && q.legacy).length;
    return (
      '<div class="calcTools">' +
      Physics.editionPicker() +
      (Language.english
        ? '<details class="cspNote"><summary>Where the questions come from</summary><p>'
        : '<details class="cspNote"><summary>题源与去重</summary><p>') +
      (ViewState.course === 'em'
        ? Language.english
          ? 'Includes unit questions and progress checks for Units 8–13 in the current course guide.'
          : '收录分单元题库与进度检测，按当前考纲的 U8–U13 归类。'
        : (Language.english ? 'The new edition includes ' : '新版目录中有 ') +
          n +
          (Language.english ? ' questions. ' : ' 道，其中 ') +
          b +
          (Language.english
            ? ' of them also appear in the older edition. Each question counts once. “New questions only” shows ' +
              'questions that weren’t in the older edition.'
            : ' 道也出现在旧版。两个版本都可找到同题，混合抽取只计一次。仅新版新增指本次收录中未匹配到旧版的题。')) +
      (Language.english
        ? 'Open the link below a question to see the original exam. Lab FRQs are separate. You’ll find ' +
          'questions in every unit they cover. Unit weights come from the course guide. We don’t know how ' +
          'likely a specific question is to appear.</p></details></div>'
        : '点题目下方的来源可回到原卷。实验 FRQ 单列，跨单元题在相关单元都能找到。单元权重来自考纲，单题的实际考查概率未知。</p></details></div>')
    );
  }
}

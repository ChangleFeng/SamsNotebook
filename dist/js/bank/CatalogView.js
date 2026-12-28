/** 题库列表、结果数量、分页及界面操作。 */
class CatalogView {
  static catalogHead() {
    const c = CatalogFilters.catalogState(),
      progress = ReviewLog.latestReview();
    const buttons = Object.entries(CatalogFilters.courseKinds())
      .map(
        ([k, v]) =>
          '<button type="button" data-act="catKind" data-id="' +
          k +
          '" aria-pressed="' +
          (c.kind === k) +
          '">' +
          v +
          '<small>' +
          QuestionBank.questions.filter(
            (q) =>
              QuestionBank.isEligible(q) &&
              ReleasedExams.cbMatches(q, c) &&
              CatalogFilters.catalogKind(q, k),
          ).length +
          '</small></button>',
      )
      .join('');
    const topics = (
      c.unit ? Physics.practiceUnit(c.unit).topics : Courses.catalog[ViewState.course].ts
    ).map((t) => [t.id, t.id + ' ' + t.cn + Calculus.calcTopicTag(t)]);
    return (
      '<div class="bankTitle"><div><h2>' +
      QuestionBank.bankName() +
      (Language.english ? ' Question Bank</h2><span>' : '题库</h2><span>') +
      QuestionBank.questions.length.toLocaleString('en-US') +
      (Language.english ? ' questions · ' : ' 道原题　·　') +
      Courses.catalog[ViewState.course].units.length +
      (ViewState.course === 'csp'
        ? Language.english
          ? ' big ideas'
          : ' 个大概念'
        : Language.english
          ? ' units'
          : ' 个单元') +
      '</span></div><div>' +
      Dom.button(
        'tab',
        Dom.icon('paper', 16) + (Language.english ? 'Make a test' : '组卷'),
        'pkLaunch',
        'compose',
      ) +
      Dom.button(
        'learnMiss',
        Dom.icon('time', 16) +
          (Language.english ? 'Review mistakes ' : '错题重练 ') +
          progress.wrong.size,
        'text',
      ) +
      Statistics.statLaunch() +
      '</div></div>' +
      ReleasedExams.cbPanel() +
      (Language.english
        ? '<div class="catKinds" role="group" aria-label="Question type and practice set">'
        : '<div class="catKinds" role="group" aria-label="题型及专项">') +
      buttons +
      '</div>' +
      (ViewState.course === 'stats'
        ? Physics.editionPicker()
        : QuestionSources.dualBank()
          ? QuestionSources.dualInfo()
          : Physics.isPhysicsBank()
            ? Physics.physicsInfo()
            : ViewState.course === 'bc'
              ? Calculus.calcBankInfo()
              : ViewState.course === 'geo'
                ? Geography.geoInfo(c)
                : ViewState.course === 'csp'
                  ? ComputerScience.cspStudyInfo()
                  : '') +
      Difficulty.difficultyGuide() +
      '<div class="catFilters">' +
      DrawPicker.selectField(
        'catUnit',
        ViewState.course === 'csp'
          ? Language.english
            ? 'Big idea'
            : '大概念'
          : Language.english
            ? 'Unit'
            : '单元',
        [
          [
            0,
            ViewState.course === 'csp'
              ? Language.english
                ? 'All big ideas'
                : '全部大概念'
              : Language.english
                ? 'All units'
                : '全部单元',
          ],
          ...Courses.catalog[ViewState.course].units.map((u) => [
            u.id,
            (ViewState.course === 'csp' ? '' : 'U') +
              u.id +
              ' ' +
              u.cn +
              (ViewState.course === 'bc' && u.topics.every((t) => t.bcOnly) ? ' · BC only' : ''),
          ]),
        ],
        c.unit,
      ) +
      DrawPicker.selectField(
        'catTopic',
        Language.english ? 'Topic' : '考点',
        [['', Language.english ? 'All topics' : '全部考点'], ...topics],
        c.topic,
      ) +
      DrawPicker.selectField(
        'catLevel',
        Language.english ? 'Difficulty' : '难度',
        [
          ['', Language.english ? 'All levels' : '全部难度'],
          ...[1, 2, 3, 4, 5].map((d) => [
            d,
            (Language.english ? 'Difficulty ' : '难度 ') + d + ' / 5',
          ]),
        ],
        c.level,
      ) +
      DrawPicker.selectField(
        'catStatus',
        Language.english ? 'Practice history' : '练习记录',
        [
          ['', Language.english ? 'All questions' : '全部记录'],
          ['fresh', Language.english ? 'Not marked' : '未标记'],
          ['wrong', Language.english ? 'Missed or guessed' : '错题与猜对'],
          ['done', Language.english ? 'On my own' : '独立完成'],
        ],
        c.status,
      ) +
      '<label class="catFind">' +
      Dom.icon('search', 16) +
      (Language.english
        ? '<input type="search" id="catQuery" maxlength="80" aria-label="Search by ID, topic or method" ' +
          'placeholder="ID, topic or method" value="'
        : '<input type="search" id="catQuery" maxlength="80" aria-label="搜题号、考点或方法" placeholder="题号、考点或解法" value="') +
      Dom.escape(c.text) +
      '" autocomplete="off"></label></div>'
    );
  }

  static catalogResults() {
    const c = CatalogFilters.catalogState(),
      scope = CatalogFilters.catalogScope(),
      qs = scope.qs,
      n = qs.length;
    const pageCount = Math.ceil(n / CatalogFilters.catalogSize);
    c.offset = Math.max(0, Math.min(c.offset, pageCount - 1));
    const start = c.offset * CatalogFilters.catalogSize;
    const records = ReviewLog.questionStates();
    const match = QuestionLookup.numLookup(c.text);
    const filtered =
      c.cb ||
      (c.kind === 'F' && (c.year || c.form)) ||
      c.unit ||
      c.topic ||
      c.status ||
      c.level ||
      c.text;
    const title =
      '<div class="catResultHead"><b aria-live="polite">' +
      (n
        ? (Language.english ? 'Showing ' : '第 ') +
          (start + 1) +
          '–' +
          Math.min(n, start + CatalogFilters.catalogSize) +
          (Language.english ? ' of ' : ' 道　/　共 ') +
          n +
          (Language.english ? (n === 1 ? ' question' : ' questions') : ' 道')
        : Language.english
          ? 'No matches'
          : '当前没有匹配的题目') +
      '</b>' +
      (filtered
        ? Dom.button('catReset', Language.english ? 'Clear filters' : '清除筛选', 'text')
        : '') +
      Difficulty.sortField('catSort') +
      '</div>';
    const shortcut =
      match && QuestionBank.isEligible(match) && !qs.includes(match)
        ? (Language.english
            ? '<div class="catDirect">Found outside your filters '
            : '<div class="catDirect">在其他范围找到 ') +
          Dom.escape(match.id) +
          Dom.button(
            'catExact',
            (Language.english ? 'Open ' : '打开') +
              Labels.typeText[match.book] +
              Dom.icon('right', 14),
            'text',
            match.id,
          ) +
          '</div>'
        : '';
    if (
      !n &&
      ViewState.course === 'csp' &&
      c.topic &&
      !QuestionBank.questions.some((q) => q.topics.includes(c.topic))
    ) {
      const t = Statistics.statLesson(c.topic);
      return (
        shortcut +
        title +
        (Language.english
          ? '<p class="catEmpty">No question in this set directly tests “'
          : '<p class="catEmpty">这批原题没有直接考查「') +
        Dom.escape(t.cn) +
        (Language.english
          ? '”. Review the notes and try two quick checks.</p>'
          : '」。仍可复习要点并做两道概念自测。</p>') +
        Dom.button(
          'open',
          (Language.english ? 'Notes & practice ' : '查看要点与自测 ') + Dom.icon('right', 15),
          'light',
          t.key,
        )
      );
    }
    if (!n && Calculus.calcRestricted())
      return shortcut + title + '<p class="catEmpty">' + Calculus.calcNoMatch(scope) + '</p>';
    if (!n && Physics.edition() && ViewState.course !== 'stats')
      return (
        shortcut +
        title +
        (Language.english
          ? '<p class="catEmpty">No matches in this edition. Try “All editions” above.</p>'
          : '<p class="catEmpty">此版本在所选范围没有匹配题目。可在上方切换到全部版本。</p>')
      );
    if (!n)
      return (
        shortcut +
        title +
        (Language.english
          ? '<p class="catEmpty">Try a different question type or change your filters. Only matching questions will appear.</p>'
          : '<p class="catEmpty">可更换题型或放宽筛选条件。抽题不会自动加入范围外的题。</p>')
      );
    const num = Math.min(c.qty, n),
      s = RandomDraw.createDraw(scope, num, scope.f),
      last = DrawHistory.lastSet(s);
    const picker =
      '<div id="practicePicker" class="catDraw">' +
      DrawPicker.countBar(num, n, 'sSize') +
      '<div class="catDrawBtns">' +
      Dom.button('quickDraw', DrawPicker.drawText(s), 'primary') +
      Dom.button(
        'drawOptions',
        Dom.icon('options', 15) + (Language.english ? 'Filter by method' : '按解法筛选'),
        'light',
      ) +
      (last
        ? Dom.button(
            'resumeSet',
            Dom.icon('time', 15) +
              (Language.english ? 'Continue ' : '继续上次 ') +
              (last.at + 1) +
              '/' +
              last.items.length,
            'text',
          )
        : '') +
      '</div></div>';
    const cards = qs
      .slice(start, start + CatalogFilters.catalogSize)
      .map((q) => {
        const state = records.get(q.id),
          score = state?.last.value,
          u = QuestionBank.primaryUnit(q);
        const status =
          score === undefined
            ? ''
            : '<span class="catMark ' +
              (!state.pending ? 'good' : '') +
              '">' +
              (state.pending
                ? (Language.english ? 'Retry ' : '待复测 ') + state.streak + '/3'
                : state.streak === 3
                  ? (Language.english ? 'Mastered' : '已掌握')
                  : (Language.english ? 'On my own' : '独立完成')) +
              '</span>';
        const names = q.topics.map((k) => k + ' ' + Statistics.statLesson(k).cn).join(' · ');
        const chance = QuestionSources.dualBank()
          ? QuestionSources.dualFrequency(q)
          : q.legacyOnly
            ? Language.english
              ? 'Older topics'
              : '旧纲拓展'
            : Physics.isPhysicsBank()
              ? Physics.physicsFrequency(q)
              : ViewState.course === 'geo'
                ? Geography.geoBadge(q)
                : q.chance
                  ? (['bc', 'csp'].includes(ViewState.course)
                      ? Language.english
                        ? 'How often it’s tested · '
                        : 'AP 同类 · '
                      : ViewState.course === 'mech'
                        ? Language.english
                          ? 'Final exam estimate '
                          : '期末原估 '
                        : Language.english
                          ? 'Final '
                          : '期末 ') + Language.text(q.chance)
                  : Language.english
                    ? 'No estimate yet'
                    : '考查概率待定';
        return (
          '<button type="button" class="catRow" data-act="catOpen" data-id="' +
          q.id +
          '">' +
          '<span class="catNumber">' +
          q.id +
          '<small>' +
          (u ? 'U' + u : Language.english ? 'Older topic' : '旧纲') +
          ' · ' +
          (q.cbNew || ViewState.course === 'csa'
            ? Labels.typeText[q.book]
            : Physics.isPhysicsBank()
              ? q.multiple
                ? Language.english
                  ? 'Select two'
                  : '双选'
                : Labels.typeText[q.book]
              : ViewState.course === 'bc'
                ? q.book === 'F'
                  ? 'FRQ'
                  : 'MCQ'
                : ViewState.course === 'geo'
                  ? q.year
                    ? 'FRQ'
                    : q.web
                      ? Language.english
                        ? 'Sample'
                        : '样题'
                      : 'MCQ'
                  : ViewState.course === 'csp'
                    ? q.book === 'F'
                      ? 'Create'
                      : q.multiple
                        ? Language.english
                          ? 'Select two'
                          : '双选'
                        : Language.english
                          ? 'Select one'
                          : '单选'
                    : q.extra
                      ? Language.english
                        ? 'Extra'
                        : '册外'
                      : Language.english
                        ? 'Original set'
                        : '原册') +
          '</small></span>' +
          '<span class="catDesc"><b>' +
          QuestionTags.badges(q) +
          Dom.escape(Language.text(q.method)) +
          '</b><small>' +
          Dom.escape(names) +
          '</small></span>' +
          status +
          (Language.english
            ? '<span class="catScore"><b>Difficulty '
            : '<span class="catScore"><b>难度 ') +
          q.difficulty +
          '/5</b><small>' +
          Dom.escape(chance) +
          '</small></span>' +
          Dom.icon('right', 16) +
          '</button>'
        );
      })
      .join('');
    const pages = Array.from(
      {
        length: pageCount,
      },
      (_, i) => i,
    ).filter((i) => i === 0 || i === pageCount - 1 || Math.abs(i - c.offset) < 2);
    const pager =
      pageCount < 2
        ? ''
        : '<div class="catPages">' +
          (c.offset
            ? Dom.button(
                'catGo',
                Dom.icon('left', 16),
                'square',
                c.offset - 1,
                Language.english ? 'Previous' : '上一页',
              )
            : '') +
          pages
            .map(
              (v, i) =>
                (i && v - pages[i - 1] > 1 ? '<span>…</span>' : '') +
                Dom.button('catGo', v + 1 + '', v === c.offset ? 'selected' : '', v),
            )
            .join('') +
          (c.offset + 1 < pageCount
            ? Dom.button(
                'catGo',
                Dom.icon('right', 16),
                'square',
                c.offset + 1,
                Language.english ? 'Next' : '下一页',
              )
            : '') +
          '</div>';
    return shortcut + picker + title + '<div id="catList">' + cards + '</div>' + pager;
  }

  static render() {
    return (
      '<section class="card panel catalog">' +
      CatalogView.catalogHead() +
      '<div id="catResults">' +
      CatalogView.catalogResults() +
      '</div></section>'
    );
  }
}

/** 按单元、考点、解题方法、难度等筛选试题。 */
class PaperFilters {
  static paperIdOrder = new Intl.Collator('en', {
    numeric: true,
  });
  static paperCompare(order) {
    return (a, b) => {
      const d = a.difficulty - b.difficulty;
      const u = (QuestionBank.primaryUnit(a) || 999) - (QuestionBank.primaryUnit(b) || 999);
      if (order === 'year') return ReleasedExams.cbNewer(a, b);
      if (order === 'desc' && d) return -d;
      if (order === 'asc' && d) return d;
      if (order !== 'id' && u) return u;
      if (order === 'unit') {
        const topicN = (q) => Number((q.topics[0] || '').split('.')[1]) || 999;
        const t = topicN(a) - topicN(b);
        if (t) return t;
        if (a.book !== b.book) return 'MFE'.indexOf(a.book) - 'MFE'.indexOf(b.book);
        if (d) return d;
      }
      return PaperFilters.paperIdOrder.compare(a.id, b.id);
    };
  }

  // 从当前课程题库筛选，保持已勾选试题及其顺序。
  static filteredQuestions(skipMethod = false) {
    const st = PaperSelection.current(),
      f = st.filter;
    if (st.chosen && !skipMethod)
      return st.ids.map((id) => QuestionBank.byId[id]).filter(Boolean);
    const marks = f.status
      ? new Map((ProgressStore.data[ReviewLog.logField()] || []).map((r) => [r.ref, r.value]))
      : null;
    const terms = f.text.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const token = /^[a-z]\d{1,4}$/i.test(f.text.trim())
      ? QuestionBank.canonicalRef(f.text.trim().toUpperCase())
      : '';
    const exact = token && Object.hasOwn(QuestionBank.byId, token) ? token : '';
    const rows = QuestionBank.questions.filter((q) => {
      if (
        f.kind &&
        ('MFE'.includes(f.kind) ? q.book !== f.kind : !CatalogFilters.catalogKind(q, f.kind))
      )
        return false;
      if (
        (f.unit && !QuestionBank.inPracticeUnit(q, +f.unit)) ||
        (f.topic && !q.topics.includes(f.topic))
      )
        return false;
      if (
        (f.level && q.difficulty !== +f.level) ||
        (!skipMethod && f.method && q.method !== f.method) ||
        (f.group && q.group !== f.group)
      )
        return false;
      if (
        (f.track === 'ab' && Calculus.calcOnly(q)) ||
        (f.track === 'bc' && !Calculus.calcOnly(q))
      )
        return false;
      if (f.longOnly && LongQuestions.canReadFilter(f) && !LongQuestions.longReason(q))
        return false;
      if (
        f.revision &&
        (f.revision === 'rate'
          ? q.correctRate == null
          : Difficulty.ratingChange(q) !== f.revision)
      )
        return false;
      if (f.year && !q.cb?.some((x) => String(x.year) === f.year)) return false;
      switch (f.source) {
        case 'cb':
          if (!q.cb) return false;
          break;
        case 'image':
          if (q.reference) return false;
          break;
        case 'ref':
          if (!q.reference) return false;
          break;
        case 'new':
          if (!q.modern) return false;
          break;
        case 'added':
          if (!q.modern || q.legacy) return false;
          break;
        case 'old':
          if (!q.legacy) return false;
          break;
        case 'both':
          if (!q.legacy || !q.modern) return false;
          break;
        case 'core':
          if (q.historical || q.legacyOnly) return false;
          break;
        case 'extra':
          if (!(q.historical || q.legacyOnly)) return false;
          break;
        case 'sample':
          if (!q.sample) return false;
          break;
      }
      if (
        (f.status === 'wrong' && !(marks.get(q.id) < 2)) ||
        (f.status === 'done' && marks.get(q.id) !== 2) ||
        (f.status === 'fresh' && marks.has(q.id))
      )
        return false;
      if (exact) return q.id === exact;
      if (terms.length) {
        if (!PaperSelection.paperIndex.has(q))
          PaperSelection.paperIndex.set(
            q,
            (
              CatalogFilters.catalogQuery(q) +
              ' ' +
              Labels.formats[q.book] +
              ' ' +
              q.topics.join(' ')
            ).toLowerCase(),
          );
        return terms.every((t) => PaperSelection.paperIndex.get(q).includes(t));
      }
      return true;
    });
    return skipMethod ? rows : rows.sort(PaperFilters.paperCompare(st.sort));
  }

  static paperText(n) {
    return n.toLocaleString('en-US');
  }

  static paperSelect(key, title, opts, value, caption = true) {
    return (
      '<label class="pkField pkF-' +
      key +
      '">' +
      (caption ? '<span>' + title + '</span>' : '') +
      '<select aria-label="' +
      title +
      '" data-pick-filter="' +
      key +
      '">' +
      opts
        .map(
          ([v, label]) =>
            '<option value="' +
            Dom.escape(v) +
            '"' +
            (String(v) === String(value) ? ' selected' : '') +
            '>' +
            Dom.escape(label) +
            '</option>',
        )
        .join('') +
      '</select></label>'
    );
  }

  static paperFilters() {
    const st = PaperSelection.current(),
      f = st.filter,
      c = Courses.catalog[ViewState.course];
    const topics = (f.unit ? Physics.practiceUnit(+f.unit)?.topics : c.ts) || [];
    const kinds = Object.entries(CatalogFilters.courseKinds()).map(([k, v]) => [
      k,
      k === 'M' ? (Language.english ? 'MCQ' : '选择题 MCQ') : v,
    ]);
    let fields =
      PaperFilters.paperSelect(
        'unit',
        ViewState.course === 'csp'
          ? Language.english
            ? 'Big idea'
            : '大概念'
          : Language.english
            ? 'Unit'
            : '单元',
        [
          [
            '',
            ViewState.course === 'csp'
              ? Language.english
                ? 'All big ideas'
                : '全部大概念'
              : Language.english
                ? 'All units'
                : '全部单元',
          ],
          ...c.units.map((u) => [
            u.id,
            (ViewState.course === 'csp' ? '' : 'U') + u.id + ' ' + u.cn,
          ]),
        ],
        f.unit,
      ) +
      PaperFilters.paperSelect(
        'topic',
        Language.english ? 'Topic' : '考点',
        [
          ['', Language.english ? 'All topics' : '全部考点'],
          ...topics.map((t) => [t.id, t.id + ' ' + t.cn + Calculus.calcTopicTag(t)]),
        ],
        f.topic,
      ) +
      (Language.english
        ? '<div class="pkField pkF-method"><span>Method</span>'
        : '<div class="pkField pkF-method"><span>做题方法</span>') +
      Dom.button(
        'pkMethods',
        '<span>' +
          Dom.escape(Language.text(f.method) || (Language.english ? 'All methods' : '全部方法')) +
          '</span>' +
          Dom.icon('down', 14),
        'pkMethod' + (f.method ? ' pkSet' : ''),
        '',
        Language.english ? 'Filter methods' : '筛选做题方法',
      ) +
      '</div>' +
      PaperFilters.paperSelect(
        'kind',
        Language.english ? 'Type' : '题型',
        [['', Language.english ? 'All types' : '全部题型'], ...kinds],
        f.kind,
      ) +
      PaperFilters.paperSelect(
        'level',
        Language.english ? 'Difficulty' : '难度',
        [
          ['', Language.english ? 'All levels' : '全部难度'],
          ...[1, 2, 3, 4, 5].map((i) => [
            i,
            (Language.english ? 'Difficulty ' : '难度 ') + i + ' / 5',
          ]),
        ],
        f.level,
      );
    if (st.extra) {
      let source = [
        ['', Language.english ? 'All sources' : '全部来源'],
        ['image', Language.english ? 'Has an image' : '有原题图'],
      ];
      const add = (test, m, l) => {
        if (QuestionBank.questions.some(test)) source.push([m, l]);
      };
      add((q) => q.cb, 'cb', Language.english ? 'Past AP exams' : 'CB 历年真题');
      add((q) => q.sample, 'sample', Language.english ? 'AP sample' : 'CB 样题');
      add((q) => q.modern, 'new', Language.english ? '2026 edition' : '2026 新版');
      add(
        (q) => q.modern && !q.legacy,
        'added',
        Language.english ? 'New questions only' : '仅新版新增',
      );
      add((q) => q.legacy, 'old', Language.english ? 'Older edition' : '旧版');
      add((q) => q.legacy && q.modern, 'both', Language.english ? 'Both editions' : '新旧共有');
      if (QuestionBank.questions.some((q) => q.historical || q.legacyOnly))
        source.push(
          ['core', Language.english ? 'Current topics' : '现行考纲'],
          ['extra', Language.english ? 'Older topics' : '旧纲拓展'],
        );
      add((q) => q.reference, 'ref', Language.english ? 'Exam link only' : '仅原卷定位');
      const years = [
        ...new Set(QuestionBank.questions.flatMap((q) => (q.cb || []).map((r) => r.year))),
      ].sort((a, b) => b - a);
      const groups = [
        ...new Set(QuestionBank.questions.map((q) => q.group).filter(Boolean)),
      ].sort((a, b) =>
        Language.text(a).localeCompare(Language.text(b), Language.english ? 'en' : 'zh'),
      );
      fields +=
        PaperFilters.paperSelect(
          'source',
          Language.english ? 'Source & edition' : '题源与版本',
          source,
          f.source,
        ) +
        (years.length
          ? PaperFilters.paperSelect(
              'year',
              Language.english ? 'Exam year' : '真题年份',
              [
                ['', Language.english ? 'All years' : '全部年份'],
                ...years.map((y) => [y, y + (Language.english ? ' ' : ' 年')]),
              ],
              f.year,
            )
          : '') +
        PaperFilters.paperSelect(
          'group',
          Language.english ? 'Category' : '解法分类',
          [
            ['', Language.english ? 'All categories' : '全部分类'],
            ...groups.map((g) => [g, Language.text(g)]),
          ],
          f.group,
        ) +
        PaperFilters.paperSelect(
          'revision',
          Language.english ? 'Difficulty changes' : '难度调整',
          [
            ['', Language.english ? 'All questions' : '全部题目'],
            ['down', Language.english ? 'Lowered' : '下调 · 原先偏高'],
            ['up', Language.english ? 'Raised' : '上调 · 原先偏低'],
            ['same', Language.english ? 'Unchanged' : '维持原级'],
            ...(QuestionBank.questions.some((q) => q.correctRate != null)
              ? [['rate', Language.english ? 'With exam scores' : '有原卷答对率']]
              : []),
          ],
          f.revision,
        ) +
        PaperFilters.paperSelect(
          'status',
          Language.english ? 'Practice history' : '做题记录',
          [
            ['', Language.english ? 'All questions' : '全部记录'],
            ['wrong', Language.english ? 'Missed or guessed' : '错题与猜对'],
            ['fresh', Language.english ? 'Not marked' : '未标记'],
            ['done', Language.english ? 'On my own' : '独立完成'],
          ],
          f.status,
        ) +
        (ViewState.course === 'bc'
          ? PaperFilters.paperSelect(
              'track',
              Language.english ? 'Course' : '考试范围',
              [
                ['', Language.english ? 'AB and BC' : 'AB 与 BC'],
                ['ab', Language.english ? 'AB only' : '只选 AB'],
                ['bc', 'BC only'],
              ],
              f.track,
            )
          : '');
    }
    return fields;
  }
}

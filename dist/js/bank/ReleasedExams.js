/** College Board 历年真题、年份、原卷链接与评分指南。 */
class ReleasedExams {
  static cbMatches(q, c = CatalogFilters.catalogState()) {
    if (!c.cb && !c.cbYear && !c.cbForm && !c.cbTrack) return true;
    return (q.cb || []).some(
      (r) =>
        (!c.cbYear || String(r.year) === c.cbYear) &&
        (!c.cbForm || r.form === c.cbForm) &&
        (!c.cbTrack || r.track?.includes(c.cbTrack)),
    );
  }

  static cbName(r) {
    return [
      r.year,
      r.track,
      r.form && r.form !== 'Main'
        ? /^\d+$/.test(r.form)
          ? 'Set ' + r.form
          : r.form + (Language.english ? ' set' : ' 卷')
        : '',
      'Q' + r.num,
    ]
      .filter(Boolean)
      .join(' · ');
  }

  static cbPrimary(q) {
    const c = CatalogFilters.catalogPrefs.get(ViewState.course);
    const a = q.cb || [];
    return (
      (c?.cb &&
        a.find(
          (r) =>
            (!c.cbYear || r.year + '' === c.cbYear) &&
            (!c.cbForm || r.form === c.cbForm) &&
            (!c.cbTrack || r.track?.includes(c.cbTrack)),
        )) ||
      a[0]
    );
  }

  static cbNewer(a, b) {
    const x = ReleasedExams.cbPrimary(a),
      y = ReleasedExams.cbPrimary(b);
    return (
      (y?.year || 0) - (x?.year || 0) ||
      String(x?.form || '').localeCompare(String(y?.form || '')) ||
      String(x?.track || '').localeCompare(String(y?.track || '')) ||
      (x?.num || 0) - (y?.num || 0) ||
      a.id.localeCompare(b.id, 'en', {
        numeric: true,
      })
    );
  }

  static cbBadge(q) {
    const r = ReleasedExams.cbPrimary(q);
    return r
      ? (Language.english
          ? '<span class="cbStamp">Past AP exam · '
          : '<span class="cbStamp">CB 真题 · ') +
          Dom.escape(ReleasedExams.cbName(r)) +
          (q.cb.length > 1 ? ' +' + (q.cb.length - 1) : '') +
          (q.reference ? (Language.english ? ' · Exam link' : ' · 原卷链接') : '') +
          '</span>'
      : q.sample
        ? Language.english
          ? '<span class="edTag">Official sample</span>'
          : '<span class="edTag">CB 官方样题</span>'
        : '';
  }

  static cbLink(r) {
    return r.url.split('#')[0] + '#page=' + r.page;
  }

  static cbSources(q) {
    if (!q.cb) return '';
    return (
      '<div class="cbOrigins">' +
      q.cb
        .map((r) =>
          Dom.externalLink(
            ReleasedExams.cbLink(r),
            Dom.escape(ReleasedExams.cbName(r)) +
              ' · ' +
              (Geography.geoPublic(r.url)
                ? Language.english
                  ? 'AP exam'
                  : 'CB 原卷'
                : Language.english
                  ? 'Past exam'
                  : '原卷存档') +
              ' · ' +
              QuestionSources.pageRef(r),
            'text',
          ),
        )
        .join('') +
      '</div>'
    );
  }

  static cbAnswerLinks(q) {
    let refs = (q.cb || []).filter((x) => x.sg);
    if (!refs.length) return '';
    return (
      '<div class="cbOrigins">' +
      refs
        .map((a) =>
          Dom.externalLink(
            a.sg.split('#')[0] + (a.sp ? '#page=' + a.sp : ''),
            Dom.escape(ReleasedExams.cbName(a)) +
              ' · ' +
              (q.book === 'M'
                ? Language.english
                  ? 'Answer key'
                  : '答案页'
                : Language.english
                  ? 'Scoring guide'
                  : '评分标准') +
              (a.sp
                ? (Language.english ? ' · p. ' : ' · 第 ') +
                  a.sp +
                  (Language.english ? ' ' : ' 页')
                : '') +
              (Geography.geoPublic(a.sg) ? '' : Language.english ? '(archive)' : '（存档）'),
            'text',
          ),
        )
        .join('') +
      '</div>'
    );
  }

  static cbPanel() {
    const c = CatalogFilters.catalogState(),
      official = QuestionBank.questions.filter((q) => q.cb),
      a = official.flatMap((q) => q.cb);
    if (!a.length) return '';
    const years = [...new Set(a.map((r) => r.year))].sort((a, b) => b - a);
    const forms = [
      ...new Set(a.filter((r) => !c.cbYear || r.year + '' === c.cbYear).map((x) => x.form)),
    ].sort();
    const tags =
      (Language.english
        ? '<div class="editionPicker" role="group" aria-label="Question source">' +
          '<button type="button" data-act="catOrigin" data-id="all" aria-pressed="'
        : '<div class="editionPicker" role="group" aria-label="试题来源">' +
          '<button type="button" data-act="catOrigin" data-id="all" aria-pressed="') +
      !c.cb +
      (Language.english
        ? '">All sources</button><button type="button" data-act="catOrigin" data-id="released" aria-pressed="'
        : '">全部题源</button><button type="button" data-act="catOrigin" data-id="released" aria-pressed="') +
      !!c.cb +
      (Language.english ? '">Past AP exams · ' : '">CB 历年真题 · ') +
      official.length +
      '</button></div>';
    const fields =
      DrawPicker.selectField(
        'cbYear',
        Language.english ? 'Exam year' : '真题年份',
        [
          ['', Language.english ? 'All years' : '全部年份'],
          ...years.map((y) => [y, y + (Language.english ? ' ' : ' 年')]),
        ],
        c.cbYear || '',
      ) +
      (forms.length > 1
        ? DrawPicker.selectField(
            'cbForm',
            Language.english ? 'Set' : '套卷',
            [
              ['', Language.english ? 'All sets' : '全部套卷'],
              ...forms.map((f) => [
                f,
                f === 'Main'
                  ? Language.english
                    ? 'Main set'
                    : '主卷'
                  : /^\d+$/.test(f)
                    ? 'Set ' + f
                    : f + (Language.english ? ' set' : ' 卷'),
              ]),
            ],
            c.cbForm || '',
          )
        : '') +
      (ViewState.course === 'bc'
        ? DrawPicker.selectField(
            'cbTrack',
            Language.english ? 'Original exam' : '原卷课程',
            [
              ['', 'AB / BC'],
              ['AB', Language.english ? 'AB exam' : 'AB 原卷'],
              ['BC', Language.english ? 'BC exam' : 'BC 原卷'],
            ],
            c.cbTrack || '',
          )
        : '');
    const ms = official.filter((q) => q.book === 'M').length,
      archived = ViewState.course === 'stats' ? official.filter((q) => q.legacyOnly).length : 0;
    return (
      '<div class="cbLine">' +
      tags +
      fields +
      (Language.english
        ? '<details class="cbNotes"><summary>Years covered · '
        : '<details class="cbNotes"><summary>收录范围 · ') +
      years.length +
      (Language.english ? ' years</summary><p>Total ' : ' 个年份</summary><p>共 ') +
      (ViewState.course === 'csa'
        ? official.length + (Language.english ? ' Java FRQs' : ' 道 Java 编程题')
        : ms +
          (Language.english ? ' MCQs and ' : ' 道选择题、') +
          (official.length - ms) +
          (Language.english ? ' written questions (including labs)' : ' 道书面题（含实验题）')) +
      (Language.english
        ? '. Questions already in the bank keep their IDs. Only questions we can trace to an actual exam count ' +
          'as past exam questions. Official samples and questions with unknown sources are left out of this ' +
          'count.</p><p>We checked '
        : '。已与题库合并的原题沿用原题号。只有可追溯到正式考试的题目标为 CB 真题。未核实出处的练习和官方样题不计入真题数。</p><p>已核对 ') +
      years.join('、') +
      (Language.english
        ? ' years of exams. We use saved copies for some years. The available question types and sets vary by ' +
          'year. For questions with only a link, use the page and question number. We flag missing scoring guides.'
        : ' 年。部分年份采用存档副本。各年份收录的题型和套卷可能不同。仅提供原卷链接的题目会显示页码和题号。没有核实评分材料的题会单独提示。') +
      (archived
        ? (Language.english ? 'Statistics includes ' : '统计有 ') +
          archived +
          (Language.english
            ? ' questions from older course guides. Select “Include older topics” to see them.'
            : ' 道真题属于旧纲，选「含旧纲拓展」可查看。')
        : '') +
      (ViewState.course === 'csa'
        ? Language.english
          ? 'All past programming questions here use Java.'
          : '本题库仅含 Java 编程真题。'
        : '') +
      (ViewState.course === 'bc'
        ? Language.english
          ? '“Original exam” filters by the paper a question came from. “AB only” uses the current course guide. ' +
            'Some older AB questions, such as integration by parts, are now BC only.'
          : '「原卷课程」按试卷来源筛选。「只抽 AB」按现行考纲过滤，旧 AB 卷中的分部积分等题也会标为 BC only。'
        : '') +
      (ViewState.course === 'mech'
        ? Language.english
          ? 'Question 23 from 1998 was canceled and is excluded.'
          : '1998 年第 23 题被取消，未计入。'
        : '') +
      '</p></details></div>'
    );
  }

  static cbFilterChange(c, key, value) {
    if (key === 'cb') {
      c.cb = value === 'released';
      c.cbYear = c.cbForm = c.cbTrack = '';
    } else {
      c[key] = value;
      c.cb = true;
      if (key === 'cbYear') c.cbForm = '';
    }
    c.offset = 0;
    if (c.cb) {
      const pool = QuestionBank.questions.filter(
        (q) => QuestionBank.isEligible(q) && ReleasedExams.cbMatches(q, c),
      );
      if (!pool.some((q) => CatalogFilters.catalogKind(q, c.kind)) && pool.length)
        c.kind = pool.some((q) => q.book === 'F') ? 'F' : pool[0].book;
    }
    Layout.render();
  }

  static cbPDFName(r) {
    return ['CB', r.year, r.track, r.form === 'Main' ? '' : r.form, 'Q' + r.num]
      .filter(Boolean)
      .join(' ');
  }

  static cbReference(q) {
    const r = ReleasedExams.cbPrimary(q);
    return (
      '<div class="cbReference"><small>COLLEGE BOARD · ' +
      Dom.escape(ReleasedExams.cbName(r)) +
      '</small><h3>' +
      Dom.escape(Language.text(q.method)) +
      (Language.english
        ? '</h3><p>To find this question, open page '
        : '</h3><p>这道题按原卷页码收录。打开第 ') +
      r.page +
      (Language.english ? ' and find question ' : ' 页，找到第 ') +
      r.num +
      (Language.english
        ? ' . Come back here to check your answer.</p>'
        : ' 题。作答后回到这里核对答案。</p>') +
      Dom.externalLink(
        ReleasedExams.cbLink(r),
        (Language.english ? 'Open exam · p. ' : '打开原卷 · 第 ') +
          r.page +
          (Language.english ? ' ↗' : ' 页 ↗'),
        'primary',
      ) +
      '</div>'
    );
  }

  static cbOnlyAnswer(q, a) {
    let html = ReleasedExams.cbAnswerLinks(q);
    if (a?.answer)
      html =
        '<div class="answerRow">' +
        ComputerScience.cspFeedback(q, a) +
        (Language.english
          ? '<div class="answerResult"><b>Correct answer</b><strong>'
          : '<div class="answerResult"><b>正确选项</b><strong>') +
        Dom.escape(a.answer) +
        '</strong></div></div>' +
        html;
    if (q.book === 'M' && !a?.answer && q.clarify?.includes('不计分'))
      html = '<p>这道题当年不计分，官方答案表没有给出标准选项。</p>' + html;
    if (!html)
      html = Language.english
        ? '<p>We haven’t found a scoring guide for this question yet.</p>'
        : '<p>这道题还没有核实过的评分材料。</p>';
    return html;
  }
}

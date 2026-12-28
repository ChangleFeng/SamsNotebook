/** 复习计划、错题筛选与复测入口。 */
class ReviewPlan {
  static planSize = 3;
  static planFilter = 'plan';

  static showPlan() {
    if (!QuestionBank.hasBank()) return;
    const { topics, today, due, wrong, backlog } = ReviewLog.latestReview();
    const next = Courses.catalog[ViewState.course].ts
      .map((t) => {
        const rec = topics.get(t.id),
          m = backlog.get(t.id),
          l = Levels.grade(t).level;
        let rank, why;
        if (rec?.due <= today) {
          rank = m ? 0 : 1;
          why = m
            ? Language.english
              ? 'Review a missed question'
              : '错题到期'
            : Language.english
              ? 'Time to review'
              : '到期复测';
        } else if (rec) {
          rank = 8;
          why =
            (Language.english
              ? 'Review on ' + ReviewLog.statDate(rec.due)
              : ReviewLog.statDate(rec.due)) + (Language.english ? '' : ' 复测');
        } else if (l !== null && l <= 3) {
          rank = 2;
          why = (Language.english ? 'Review L' : '复习 L') + l;
        } else if (ViewState.course === 'stats' && t.id === '3.8' && l == null) {
          rank = 3;
          why = Language.english ? 'New topic' : '新增重点';
        } else if (l === null) {
          rank = 4;
          why = Language.english ? 'Not tried yet' : '尚未自测';
        } else {
          rank = 6;
          why = (Language.english ? 'Practice L' : '巩固 L') + l;
        }
        return {
          t,
          rank,
          why,
          rec,
          m,
        };
      })
      .sort((a, b) => a.rank - b.rank || (a.rec?.due || 0) - (b.rec?.due || 0));
    const rows = next
      .filter((o) => o.rank !== 8 && (!Calculus.calcRestricted() || !o.t.bcOnly))
      .slice(0, ReviewPlan.planSize);
    const last = ReviewLog.reviewLog().at(-1);
    const total = [...topics.values()].filter((o) => ReviewLog.statDay(o.time) === today).length;
    let header =
      '<div class="planTop"><span>' +
      (Physics.isPhysicsBank()
        ? Physics.physicsEnglish()
        : ViewState.course === 'bc'
          ? 'AP CALCULUS AB/BC'
          : ViewState.course === 'geo'
            ? 'AP HUMAN GEOGRAPHY'
            : ViewState.course === 'csa'
              ? 'AP COMPUTER SCIENCE A'
              : ViewState.course === 'csp'
                ? 'AP COMPUTER SCIENCE PRINCIPLES'
                : ViewState.course === 'stats'
                  ? 'AP STATISTICS'
                  : 'AP PHYSICS C · MECHANICS') +
      '　/　' +
      ReviewLog.statDate(today) +
      (Language.english ? '</span><h3>Today’s practice · ' : '</span><h3>今日已练 ') +
      total +
      (Language.english ? ' topics</h3><small>Due ' : ' 个主题</h3><small>到期 ') +
      due.length +
      (Language.english ? ' topics · Missed or guessed ' : ' 项　·　错题与猜对 ') +
      wrong.size +
      (Language.english ? ' questions · Topics tried ' : ' 道　·　自测过 ') +
      topics.size +
      ' / ' +
      Courses.catalog[ViewState.course].ts.length +
      '</small></div>';
    let bar =
      '<div class="learnBar">' +
      [
        ['plan', Language.english ? 'Today’s plan' : '今日安排'],
        ['miss', (Language.english ? 'Mistakes ' : '错题 ') + wrong.size],
        [
          'index',
          ['bc', 'geo', 'csa', 'p1', 'p2', 'em'].includes(ViewState.course)
            ? Language.english
              ? 'Topics'
              : '考点目录'
            : Language.english
              ? 'Study guides'
              : '学案目录',
        ],
      ]
        .map(([k, n]) =>
          Dom.button('learnFilter', n, ReviewPlan.planFilter === k ? 'isOn' : '', k),
        )
        .join('') +
      '</div>';
    const lineFor = ({ t, why, m }) =>
      '<div class="learnLine">' +
      Dom.button(
        'open',
        '<b>' +
          Dom.escape(t.id) +
          '</b><span>' +
          Dom.escape(t.cn) +
          Calculus.calcTopicTag(t) +
          '</span>' +
          Dom.icon('right', 15),
        'learnLink',
        t.key,
      ) +
      '<div class="learnMeta"><small>' +
      Dom.escape(why) +
      '</small>' +
      (['bc', 'csa', 'geo', 'csp', 'p1', 'p2', 'em'].includes(ViewState.course)
        ? Dom.externalLink(
            Courses.catalog[ViewState.course].url + '#page=' + t.page,
            (Language.english ? 'Course guide ' : '考纲 ') + t.page,
            'text',
          )
        : Statistics.statJump(
            ViewState.course,
            t.pages[0],
            (Language.english ? 'Study guide ' : '学案 ') + t.pages[0],
          )) +
      (m
        ? Dom.button(
            'learnRetry',
            (Language.english ? 'Try again ' : '重做 ') + m[0].ref,
            'text',
            m[0].ref,
          )
        : '') +
      '</div></div>';
    let body;
    if (ReviewPlan.planFilter === 'plan') {
      body =
        (Language.english
          ? '<div class="learnLimit">Topics to review '
          : '<div class="learnLimit">本轮主题数 ') +
        [1, 3, 5]
          .map((n) =>
            Dom.button('learnSize', String(n), n === ReviewPlan.planSize ? 'isOn' : '', n),
          )
          .join('') +
        '</div>' +
        (rows.length
          ? rows.map(lineFor).join('')
          : (Language.english
              ? '<p>Done for now. Next review '
              : '<p>本轮已经完成。下次复测在 ') +
            ReviewLog.statDate(
              next.find((o) => o.rec && (!Calculus.calcRestricted() || !o.t.bcOnly))?.rec.due ??
                today + 1,
            ) +
            (Language.english ? '.</p>' : '。</p>')) +
        (last
          ? '<div class="learnExtra">' +
            Dom.button(
              'open',
              Dom.icon('time', 14) +
                (Language.english ? 'Continue · ' : '回到上次 · ') +
                last.topic +
                ' ' +
                Dom.escape(Statistics.statLesson(last.topic).cn),
              'text',
              Statistics.statLesson(last.topic).key,
            ) +
            '</div>'
          : '') +
        (Language.english
          ? '<p class="learnHelp">Start with missed questions that are due, then try topics you’re less sure ' +
            'about. Each time you solve one on your own, your next review moves out to 1, 3, 7, 14 and then 30 ' +
            'days. If you guessed or needed a hint, try again tomorrow. You decide when to change your level.</p>'
          : '<p class="learnHelp">优先复测到期错题，再看低等级和未测主题。核对后按实际情况记录，独立完成的间隔依次为 1、3、7、14、30 天。猜对或需要提示，次日再测。等级由你确认。</p>');
    } else if (ReviewPlan.planFilter === 'miss') {
      body = (Language.english
        ? '<p class="learnHelp">Solve the original question independently three times in a row to clear it. A miss or a guess resets the streak. Similar questions are tracked separately.</p>'
        : '<p class="learnHelp">连续 3 次独立完成同一道原题后移出错题。答错、猜对或使用提示会重新计数。举一反三的练习单独记录。</p>') +
        (wrong.size
        ? [...wrong.values()]
            .sort((a, b) => b.time - a.time)
            .map((e) => {
              const q = QuestionBank.byId[e.ref],
                t = Statistics.statLesson(e.topic);
              return (
                '<div class="learnLine">' +
                Dom.button(
                  'learnRetry',
                  '<b>' +
                    Dom.escape(q.id) +
                    '</b><span>' +
                    QuestionTags.badges(q) +
                    Dom.escape(t.cn) +
                    '</span>' +
                    Dom.icon('right', 15),
                  'learnLink',
                  q.id,
                ) +
                '<div class="learnMeta"><small>' +
                Dom.escape(Labels.formats[q.book]) +
                ' · ' +
                Labels.statLabels[e.value] +
                ' · ' +
                ReviewLog.streakLabel(e.streak) +
                '</small>' +
                ReviewPlan.similarButton(q) +
                Dom.button(
                  'open',
                  (Language.english ? 'Review ' : '复习 ') + e.topic,
                  'text',
                  t.key,
                ) +
                (['bc', 'csa', 'geo', 'csp', 'p1', 'p2', 'em'].includes(ViewState.course)
                  ? Dom.externalLink(
                      Courses.catalog[ViewState.course].url + '#page=' + t.page,
                      (Language.english ? 'Course guide ' : '考纲 ') + t.page,
                      'text',
                    )
                  : Statistics.statJump(
                      ViewState.course,
                      t.pages[0],
                      (Language.english ? 'Study guide ' : '学案 ') + t.pages[0],
                    )) +
                '</div></div>'
              );
            })
            .join('')
        : Language.english
          ? '<p>Nothing to review yet. After you choose “Show answer”, select “Need more practice” or “Guessed or ' +
            'got help” to save that question here.</p>'
          : '<p>暂无待重做的原题。练习时点「显示答案」，再选「还不会」或「猜对 / 有提示」，原题就会留在这里。</p>');
    } else {
      body =
        '<div class="learnExtra">' +
        (Physics.isPhysicsBank()
          ? Dom.externalLink(
              Courses.catalog[ViewState.course].url,
              QuestionBank.bankName() + (Language.english ? 'Course guide' : '考纲'),
              'text',
            )
          : ViewState.course === 'bc'
            ? Dom.externalLink(
                Courses.catalog.bc.url,
                Language.english ? 'Calculus AB/BC course guide' : '微积分 AB/BC 考纲',
                'text',
              )
            : ViewState.course === 'geo'
              ? Dom.externalLink(
                  Courses.catalog.geo.url,
                  Language.english ? 'Human Geography course guide' : '人文地理考纲',
                  'text',
                ) +
                Dom.externalLink(
                  Geography.geoPast,
                  Language.english ? 'Past exams' : 'CB 公开卷',
                  'text',
                )
              : ViewState.course === 'csp'
                ? Dom.externalLink(
                    Courses.catalog.csp.url,
                    Language.english ? 'CSP course guide' : 'CSP 考纲',
                    'text',
                  ) +
                  Dom.externalLink(
                    'https://apcentral.collegeboard.org/courses/ap-computer-science-principles/exam',
                    Language.english ? 'Create requirements' : 'Create 要求',
                    'text',
                  )
                : ViewState.course === 'csa'
                  ? Dom.externalLink(
                      Courses.catalog.csa.url,
                      Language.english ? 'CSA course guide' : 'CSA 考纲',
                      'text',
                    )
                  : ViewState.course === 'mech'
                    ? Mechanics.mechanicsQuick()
                    : Statistics.statJump(
                        'stats',
                        1,
                        Language.english ? 'Full guide' : '整本学案',
                      ) +
                      Statistics.statJump(
                        'stats',
                        2,
                        Language.english ? 'Key formulas' : '基础公式',
                      ) +
                      Statistics.statJump(
                        'stats',
                        App.data.statQuick,
                        Language.english ? 'Which test or interval to use' : '推断选法',
                      ) +
                      Statistics.statJump(
                        'stats',
                        321,
                        Language.english ? 'Sampling & bias' : '抽样与偏差',
                      ) +
                      Statistics.statJump(
                        'statskey',
                        1,
                        Language.english ? 'Find answers' : '答案目录',
                      )) +
        '</div>' +
        Courses.catalog[ViewState.course].units
          .map(
            (u) =>
              '<details class="learnUnit"' +
              (u === Courses.currentUnit() ? ' open' : '') +
              '><summary>U' +
              u.id +
              '　' +
              Dom.escape(u.cn) +
              '</summary>' +
              u.topics.map((t) => lineFor(next.find((o) => t === o.t))).join('') +
              '</details>',
          )
          .join('');
    }
    Dialogs.modal(
      'learn',
      Language.english ? 'Today' : '今日学习',
      header + Calculus.calcToggle() + bar + body,
      'planBox',
    );
  }

  static similarButton(q) {
    return Dom.button('learnSimilar', Language.english ? 'Similar question' : '举一反三', 'text', q.id);
  }

  // 仅从原记录所对应的考点抽取，优先做未练过的同型、同解法、相近难度题。
  static practiceSimilar(id) {
    const missed = ReviewLog.latestReview().wrong.get(id), q = QuestionBank.byId[id];
    if (!missed || !q) return;
    const topic = Statistics.statLesson(missed.topic);
    const scope = RandomDraw.scopeFor(topic);
    scope.qs = scope.qs.filter((candidate) =>
      !candidate.reference && RandomDraw.family(candidate.id) !== RandomDraw.family(id));
    if (!scope.qs.length) {
      Dom.notify(Language.english
        ? 'No other questions for this topic in the current edition.'
        : '当前版本中这个考点没有其他可练的原题。');
      return;
    }
    const seen = new Set([...DrawHistory.recent, ...ReviewLog.questionStates().keys()]);
    const rank = (x) => (x.book !== q.book ? 40 : 0) + (seen.has(x.id) ? 20 : 0) +
      (x.method !== q.method ? 5 : 0) + Math.abs(x.difficulty - q.difficulty);
    const next = RandomDraw.shuffled(scope.qs).sort((a, b) => rank(a) - rank(b))[0];
    scope.label = (Language.english ? 'Similar to ' : '举一反三 · ') + id + ' · ' + scope.label;
    TopicDetails.open(topic.key, true);
    return PracticeView.beginPractice(RandomDraw.createDraw(scope, 1, next.book), [], next);
  }

  static learnAction(act, id) {
    if (!QuestionBank.hasBank()) return;
    if (act === 'learnSimilar') return ReviewPlan.practiceSimilar(id);
    if (act === 'learnPeriod') return Insights.setRange(id);
    const t = ViewState.selectedRow?.t || ViewState.selectedRow;
    const [ref, val] = String(id || '').split('|');
    if (act === 'learnHome') {
      ReviewPlan.planFilter = 'plan';
      if (ViewState.popup === 'practice') ReviewPlan.planFilter = 'miss';
      ReviewPlan.showPlan();
    }
    if (act === 'learnMiss') {
      ReviewPlan.planFilter = 'miss';
      ReviewPlan.showPlan();
    }
    if (act === 'learnFilter') {
      ReviewPlan.planFilter = id;
      ReviewPlan.showPlan();
    }
    if (act === 'learnSize') {
      ReviewPlan.planSize = Number(id);
      ReviewPlan.showPlan();
    }
    if (
      act === 'learnFind' &&
      QuestionBank.byId[id] &&
      QuestionBank.isEligible(QuestionBank.byId[id])
    ) {
      const q = QuestionBank.byId[id];
      const scope = Statistics.statLesson(
        q.topics.find((k) => k.startsWith(QuestionBank.primaryUnit(q) + '.')) || q.topics[0],
      );
      TopicDetails.open(scope.key, true);
      PracticeView.beginPractice(
        RandomDraw.createDraw(RandomDraw.scopeFor(scope), 1, q.book),
        [],
        q,
      );
    }
    if (
      act === 'learnExample' &&
      t &&
      QuestionBank.byId[id] &&
      QuestionBank.isEligible(QuestionBank.byId[id]) &&
      QuestionBank.byId[id].topics.includes(t.id)
    ) {
      const q = QuestionBank.byId[id];
      PracticeView.beginPractice(RandomDraw.createDraw(RandomDraw.scopeFor(t), 1, q.book), [], q);
    }
    if (act === 'learnRetry') {
      const e = ReviewLog.latestReview().wrong.get(id),
        q = QuestionBank.byId[id];
      if (e && q) {
        TopicDetails.open(Statistics.statLesson(e.topic).key, true);
        PracticeView.beginPractice(
          RandomDraw.createDraw(RandomDraw.scopeFor(ViewState.selectedRow), 1, q.book),
          [],
          q,
        );
      }
    }
    if (act === 'learnScore' && t?.recall && ['a', 'b'].includes(ref) && /^[012]$/.test(val)) {
      ReviewLog.saveCheck(t, ref, val);
      Layout.refresh();
      const el = document.querySelector(
        ref === 'a'
          ? '#sheet .studyPath .learnQuiz details'
          : '#sheet .studyAfter .learnQuiz details',
      );
      if (el) el.open = true;
    }
    if (
      act === 'learnQuestion' &&
      ViewState.popup === 'practice' &&
      PracticeView.session?.items[PracticeView.session.at]?.id === ref &&
      /^[012]$/.test(val)
    ) {
      const q = QuestionBank.byId[ref],
        target =
          t && t.type === 't' && q.topics.includes(t.id)
            ? t
            : Statistics.statLesson(
                PracticeView.session.s.scope.topic ||
                  (['bc', 'geo', 'csa', 'p1', 'p2', 'em'].includes(ViewState.course) &&
                  PracticeView.session.s.scope.zoneUnit
                    ? q.topics.find((k) =>
                        k.startsWith(PracticeView.session.s.scope.zoneUnit + '.'),
                      )
                    : null) ||
                  q.topics.find((id) => id.startsWith(QuestionBank.primaryUnit(q) + '.')) ||
                  q.topics[0],
              );
      // 每轮练习每题只记录一次，防止连续点击同一个按钮直接移出错题。
      const marked = (PracticeView.session.marked ??= new Set());
      if (marked.has(q.id)) {
        Dom.notify(Language.english
          ? 'Already recorded. Start a new attempt to mark this question again.'
          : '本轮已记录，请重新练习这道题后再标记。');
        return;
      }
      marked.add(q.id);
      ReviewLog.saveCheck(target, q.id, val);
      const el = Dom.byId('learnTrack');
      if (el) el.outerHTML = Statistics.statTrack(q);
      Layout.refresh();
    }
  }
}

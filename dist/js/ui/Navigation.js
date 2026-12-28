/** 课程侧栏、顶部导航、搜索入口和窄屏菜单。 */
class Navigation {
  static sideBar(c) {
    const rated = Levels.count(c.ts);
    const rows = c.units
      .map((v, i) => {
        const done = Levels.count(v.topics),
          total = v.topics.length;
        return Dom.button(
          'unit',
          '<span class="unitIndex">' +
            CoverArt.padUnit(v.id) +
            '</span><span class="railTitle">' +
            KnowledgeMap.shortLabel(v.cn) +
            Calculus.bcMapBadge(v) +
            '</span><span class="meter" aria-hidden="true" style="--part:' +
            Math.round((360 * done) / total) +
            'deg"></span>',
          (ViewState.unitIndex === i && ViewState.page === 'map') ||
            (ViewState.page === 'compose' &&
              !PaperSelection.current().chosen &&
              PaperSelection.current().filter.unit === String(v.id))
            ? 'selected'
            : '',
          i,
          Courses.unitName(ViewState.course, v) +
            ' ' +
            v.cn +
            Calculus.bcMapSuffix(v) +
            (Language.english ? ', rated ' : '，已评级 ') +
            done +
            '/' +
            total,
        );
      })
      .join('');
    return (
      (Language.english
        ? '<aside class="rail" id="unitRail" aria-label="Courses and units"><div class="railBrand">'
        : '<aside class="rail" id="unitRail" aria-label="课程和单元"><div class="railBrand">') +
      Dom.button(
        'home',
        StickFigures.readerMark + '<span>' + App.siteName + '</span>',
        'wordmark',
        '',
        App.siteName + (Language.english ? ' · Back to course' : ' · 返回课程首页'),
      ) +
      Dom.button(
        'rail',
        Dom.icon('close', 19),
        'railClose square',
        '',
        Language.english ? 'Close sidebar' : '关闭目录',
      ) +
      '</div>' +
      '<div class="railScroll" id="railScroll" data-for="' +
      ViewState.course +
      '" >' +
      Dom.button(
        'courses',
        '<span class="courseEmblem">' +
          Dom.icon(c.icon, 20) +
          '</span><span><b>' +
          Dom.escape(c.name) +
          (Language.english
            ? '</b><small>Switch courses</small></span>'
            : '</b><small>切换课程</small></span>') +
          Dom.icon('sort', 16),
        'chooseCourse',
        '',
        (Language.english ? 'Switch ' : '切换 ') +
          Courses.courseIds.length +
          (Language.english ? ' courses. You’re on ' : ' 门课程，当前') +
          c.name,
      ) +
      '<div class="railCaption">' +
      (ViewState.course === 'csp'
        ? Language.english
          ? 'Big idea'
          : '大概念'
        : Language.english
          ? 'Unit'
          : '单元') +
      (Language.english ? ' outline<span>' : '目录<span>') +
      CoverArt.padUnit(c.units.length) +
      '</span></div><div class="unitlist">' +
      rows +
      '</div>' +
      PracticeGroups.sectionNav() +
      (Language.english
        ? '<div class="railBottom"><div class="pair"><b>Topics rated</b><span><b>'
        : '<div class="railBottom"><div class="pair"><b>主题已评级</b><span><b>') +
      rated +
      '</b> / ' +
      c.ts.length +
      '</span></div><div class="track"><div style="width:' +
      (100 * rated) / c.ts.length +
      (Language.english
        ? '%"></div></div><div class="pair"><small>L4 and up · '
        : '%"></div></div><div class="pair"><small>L4 及以上 ') +
      Levels.count(c.ts, 4) +
      (Language.english ? ' </small>' : ' 项</small>') +
      Dom.externalLink(c.url, Language.english ? 'Course guide' : '官方考纲', 'text') +
      '</div></div>' +
      Dom.button('offline', Dom.icon('download', 17) + (Language.english ? 'Offline study' : '离线学习'), 'offlineEntry') +
      '<div class="railTools">' +
      Dom.button(
        'manage',
        Dom.icon('manage', 17) + (Language.english ? 'Settings' : '进度管理'),
      ) +
      '<span class="saved ' +
      (ProgressStore.persistent ? '' : 'warn') +
      '"><i></i>' +
      (ProgressStore.persistent
        ? Language.english
          ? 'Saved here'
          : '本机保存'
        : Language.english
          ? 'Not saved'
          : '临时会话') +
      '</span></div></div></aside>' +
      Dom.button('rail', '', 'railShade', '', Language.english ? 'Close menu' : '收起目录')
    );
  }

  static topLine() {
    const views = Object.entries(Labels.tabs);
    if (QuestionBank.hasBank())
      views.splice(
        1,
        0,
        [
          'catalog',
          [
            'booklet',
            (Language.english ? '' : QuestionBank.bankName()) +
              (Language.english ? ' Questions ' : '题库'),
          ],
        ],
        ['compose', ['paper', Language.english ? 'Make a test' : '组卷']],
      );
    const bar = views
      .map(([k, [ico, v]]) =>
        Dom.button(
          'tab',
          Dom.icon(ico, 17) + v,
          ViewState.page === k || (ViewState.page === 'practiceZone' && k === 'catalog')
            ? 'active'
            : '',
          k,
        ),
      )
      .join('');
    return (
      '<div class="topLine"><div class="barBody">' +
      Dom.button(
        'rail',
        StickFigures.readerMark +
          Dom.icon('rail', 21) +
          (Language.english ? '<span>Menu</span>' : '<span>目录</span>'),
        'railOpen',
        '',
        Language.english ? 'Units and practice' : '单元目录和专项练习',
      ) +
      (Language.english ? '<nav aria-label="Study views">' : '<nav aria-label="学习视图">') +
      bar +
      '</nav><div class="barActions">' +
      Dom.button(
        'search',
        Dom.icon('search', 17) +
          (Language.english
            ? '<span>Search topics or skills</span><kbd>⌘ K</kbd>'
            : '<span>搜索主题或技能</span><kbd>⌘ K</kbd>'),
        'findTopic',
        '',
        Language.english ? 'Search topics or skills' : '搜索主题或技能',
      ) +
      Appearance.button() +
      Language.languageButton() +
      '</div></div></div>'
    );
  }

  static toggleRail(force) {
    const studio = Dom.byId('studio');
    if (!studio) return;
    const show = force ?? !studio.classList.contains('railShown');
    studio.classList.toggle('railShown', show);
    studio.querySelector('.railOpen')?.setAttribute('aria-expanded', String(show));
    if (Dom.byId('desk')) Dom.byId('desk').inert = show;
    if (show) {
      studio.querySelector('.railClose')?.focus({
        preventScroll: true,
      });
      studio.querySelector('.unitlist .selected')?.scrollIntoView({
        block: 'nearest',
      });
    } else
      studio.querySelector('.railOpen')?.focus({
        preventScroll: true,
      });
  }
}

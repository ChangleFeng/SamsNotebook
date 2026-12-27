/** 根据当前页面、课程和筛选状态渲染主界面。 */
class Layout {
  // 只在有题库的学科显示组卷和刷题页面。
  static pageContent(course, unit) {
    if (QuestionBank.hasBank()) {
      switch (ViewState.page) {
        case 'compose':
          return PaperView.render();
        case 'catalog':
          return CatalogView.render();
        case 'practiceZone':
          return PracticeGroups.zoneView();
      }
    }
    switch (ViewState.page) {
      case 'map':
        return KnowledgeMap.render(course, unit);
      case 'skills':
        return Overview.skills(course);
      case 'overview':
        return Overview.render(course);
      default:
        return HistoryView.render(course);
    }
  }

  // 在课程、页面或语言切换后更新主视图。
  static render() {
    CourseTheme.applyCourseTheme();
    QuestionBank.selectCourse();
    let c = Courses.catalog[ViewState.course],
      u = Courses.currentUnit();
    try {
      localStorage.setItem(
        ProgressStore.storageKey + '.ui',
        JSON.stringify({
          course: ViewState.course,
          unit: ViewState.unitIndex,
          mode: ViewState.mapMode,
          page: ['catalog', 'compose'].includes(ViewState.page) ? ViewState.page : 'map',
        }),
      );
    } catch {}
    document.title = c.name + (Language.english ? ' · Atlas' : ' · 知图 Atlas');
    if (ViewState.page !== 'map') KnowledgeMap.focusedMap = false;
    if (
      PaperSelection.paperRun &&
      (ViewState.page !== 'compose' || PaperSelection.paperRun.key !== ViewState.course)
    )
      PaperSelection.paperRun = null;
    const body = Layout.pageContent(c, u);
    const previous = Dom.byId('railScroll');
    const scrollTop = previous?.dataset?.for === ViewState.course ? previous.scrollTop : 0;
    Dom.byId('page').innerHTML =
      '<div id="studio" class="studio' +
      (KnowledgeMap.focusedMap ? ' mapFocus' : '') +
      '">' +
      Navigation.sideBar(c) +
      '<div id="desk">' +
      Navigation.topLine() +
      '<main class="stage">' +
      (ViewState.page === 'compose' ? '' : CoverArt.courseHeading(c)) +
      (ViewState.page !== 'compose' &&
      ViewState.page !== 'catalog' &&
      ViewState.page !== 'map' &&
      QuestionBank.hasBank()
        ? '<div class="extraBar">' +
          (ViewState.page === 'practiceZone'
            ? ''
            : '<span>' +
              Dom.escape(Courses.unitName(ViewState.course, u) + ' · ' + u.cn) +
              '</span>') +
          DrawPicker.entry(null) +
          '</div>'
        : '') +
      '<div class="content">' +
      body +
      '</div></main></div></div>';
    if (scrollTop && Dom.byId('railScroll')) Dom.byId('railScroll').scrollTop = scrollTop;
    const navBtn = Dom.byId('studio')?.querySelector?.('.railOpen');
    navBtn?.setAttribute?.('aria-controls', 'unitRail');
    navBtn?.setAttribute?.('aria-expanded', 'false');
  }

  static refresh() {
    Layout.render();
    if (ViewState.selectedRow) TopicDetails.render();
  }

  static switchTo(k, view = 'map') {
    KnowledgeMap.focusedMap = false;
    Overview.threshold = -2;
    Dialogs.dismiss();
    Dialogs.closeSheet();
    ViewState.course = k;
    ViewState.page = view;
    ViewState.unitIndex = 0;
    ViewState.mapPage = 0;
    Layout.render();
  }
}

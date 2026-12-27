/** 处理列表翻页、筛选变化、关键字输入和键盘操作。 */
class CatalogActions {
  static catalogRefresh() {
    if (ViewState.page === 'catalog' && !ViewState.selectedRow && Dom.byId('catResults'))
      Dom.byId('catResults').innerHTML = CatalogView.catalogResults();
  }

  static catalogAction(act, id) {
    if (ViewState.page !== 'catalog' || !QuestionBank.hasBank()) return;
    const c = CatalogFilters.catalogState();
    if (act === 'catOpen') {
      const scope = CatalogFilters.catalogScope(),
        q = QuestionBank.byId[id];
      if (q && scope.qs.includes(q))
        PracticeView.beginPractice(RandomDraw.createDraw(scope, 1, q.book), [], q);
      return;
    }
    if (
      act === 'catExact' &&
      QuestionBank.byId[id] &&
      QuestionBank.isEligible(QuestionBank.byId[id])
    ) {
      const q = QuestionBank.byId[id];
      Object.assign(c, {
        cb: false,
        cbYear: '',
        cbForm: '',
        cbTrack: '',
        kind: ViewState.course === 'geo' && q.web && q.book === 'M' ? 'P' : q.book,
        year: '',
        form: '',
        unit: 0,
        topic: '',
        level: '',
        status: '',
        offset: 0,
        text: q.id,
      });
      Layout.render();
      return CatalogActions.catalogAction('catOpen', id);
    }
    if (act === 'catGo' && /^\d+$/.test(id)) {
      c.offset = Number(id);
      CatalogActions.catalogRefresh();
      document.querySelector('.catResultHead')?.scrollIntoView?.({
        block: 'start',
      });
      return;
    }
    if (act === 'catOrigin') return ReleasedExams.cbFilterChange(c, 'cb', id);
    if (act === 'catReset') {
      CatalogFilters.catalogPrefs.delete(ViewState.course);
      CatalogFilters.catalogState().kind = c.kind;
    }
    if (act === 'catKind' && Object.hasOwn(CatalogFilters.courseKinds(), id)) {
      c.kind = id;
      c.offset = 0;
    }
    Layout.render();
  }

  static catalogChange(e) {
    if (ViewState.page !== 'catalog' || ViewState.popup || ViewState.selectedRow) return;
    if (['cbYear', 'cbForm', 'cbTrack'].includes(e.target.id))
      return ReleasedExams.cbFilterChange(
        CatalogFilters.catalogState(),
        e.target.id,
        e.target.value,
      );
    const field = {
      catUnit: 'unit',
      catTopic: 'topic',
      catLevel: 'level',
      catStatus: 'status',
      geoYear: 'year',
      geoForm: 'form',
    }[e.target.id];
    if (!field) return;
    const c = CatalogFilters.catalogState();
    c.offset = 0;
    if (field === 'unit') {
      c.unit = Number(e.target.value);
      c.topic = '';
    } else c[field] = e.target.value;
    if (field === 'year') c.form = '';
    Layout.render();
    Dom.byId(e.target.id)?.focus?.({
      preventScroll: true,
    });
  }

  static catalogInput(e) {
    if (ViewState.page !== 'catalog' || ViewState.popup || ViewState.selectedRow) return;
    const c = CatalogFilters.catalogState();
    if (e.target.id === 'catQuery') {
      c.text = e.target.value;
      c.offset = 0;
      CatalogActions.catalogRefresh();
    }
  }

  static catalogKeydown(e) {
    if (
      e.key === 'Enter' &&
      !e.isComposing &&
      e.target.id === 'catQuery' &&
      ViewState.page === 'catalog'
    ) {
      const match = QuestionLookup.numLookup(CatalogFilters.catalogState().text),
        qs = CatalogFilters.catalogScope().qs;
      if (match && !qs.includes(match)) CatalogActions.catalogAction('catExact', match.id);
      else if (qs.length === 1) CatalogActions.catalogAction('catOpen', qs[0].id);
    }
  }
}

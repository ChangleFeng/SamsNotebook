/** 处理练习操作、题目切换、快捷键与答案开关。 */
class PracticeActions {
  static bankAction(act, id) {
    if (!QuestionBank.hasBank()) return;
    if (act === 'edition') return Physics.updateEdition(id);
    if (act === 'calcToggle') return Calculus.calcModeChange();
    if (act === 'preset') {
      let [key, n] = id.split('-');
      Dom.byId(key).value = n;
      DrawPicker.countUpdate(key);
    } else if (['zone', 'zoneUnit', 'labType', 'zoneOpen'].includes(act)) {
      return PracticeGroups.handleZone(act, id);
    } else if (act === 'changeType') {
      if (ViewState.popup === 'drawOptions') {
        if (DrawPicker.selection.format === id) return;
        DrawPicker.selection = RandomDraw.changingType(DrawPicker.selection, id);
        DrawPicker.showDrawOptions();
        DrawPicker.refreshPicker();
      } else {
        let state = RandomDraw.createDraw();
        if (state.format === id) return;
        RandomDraw.changingType(state, id);
        DrawPicker.refreshPicker();
      }
    } else if (act === 'quickDraw')
      return PracticeView.beginPractice(
        RandomDraw.createDraw(RandomDraw.basePickerScope(), DrawPicker.countValue('sSize')),
      );
    else if (act === 'drawOptions') {
      let scope = RandomDraw.basePickerScope();
      DrawPicker.selection = RandomDraw.createDraw(
        scope,
        ViewState.selectedRow || scope.zone ? DrawPicker.countValue('sSize') : undefined,
        id || undefined,
      );
      DrawPicker.showDrawOptions();
    } else if (act === 'sourceFilter') {
      DrawPicker.selection.source = id;
      DrawPicker.selection.ref = null;
      DrawPicker.selection.group =
        DrawPicker.selection.method =
        DrawPicker.selection.difficulty =
          '';
      DrawPicker.showDrawOptions();
    } else if (act === 'launchDraw') {
      DrawPicker.selection.n = DrawPicker.countValue('qSize');
      return PracticeView.beginPractice(DrawPicker.selection);
    } else if (act === 'lookupNum') QuestionLookup.findByNumber();
    else if (
      act === 'chooseMethod' &&
      QuestionBank.byId[id]?.book === DrawPicker.selection.format
    ) {
      DrawPicker.selection = {
        ...RandomDraw.createDraw(
          DrawPicker.selection.scope,
          DrawPicker.selection.n,
          DrawPicker.selection.format,
        ),
        range: DrawPicker.selection.range,
        source: DrawPicker.selection.source,
        ref: QuestionBank.byId[id],
        method: QuestionBank.byId[id].method,
      };
      DrawPicker.showDrawOptions();
    } else if (act === 'exactDraw' && Object.hasOwn(QuestionBank.byId, id)) {
      PracticeView.beginPractice(
        {
          ...RandomDraw.createDraw(DrawPicker.selection.scope, 1, DrawPicker.selection.format),
          range: DrawPicker.selection.range,
          source: DrawPicker.selection.source,
        },
        [],
        QuestionBank.byId[id],
      );
    } else if (act === 'resumeSet') {
      const last = DrawHistory.lastSet(
        ViewState.popup === 'drawOptions' ? DrawPicker.selection : RandomDraw.createDraw(),
      );
      if (last) {
        PracticeView.session = last;
        PracticeView.render();
      }
    } else if (ViewState.popup === 'practice' && PracticeView.session) {
      if (act === 'cspPick')
        return ComputerScience.cspChoose(PracticeView.session.items[PracticeView.session.at], id);
      if (act === 'paperZoom') {
        const el = Dom.byId('paperZoom'),
          zoom = el.classList.toggle('enlarged');
        el.setAttribute('aria-pressed', String(zoom));
        el.scrollLeft = 0;
        return;
      }
      if (act === 'answerToggle') return Answers.toggleCurrentAnswer();
      if (act === 'stepPaper') PracticeView.setPaper(PracticeView.session.at + Number(id));
      if (act === 'gotoQuestion') PracticeView.setPaper(Number(id));
      if (act === 'jumpIndex') PracticeView.setPaper(DrawPicker.countValue('jumpNumber') - 1);
      if (act === 'repeatSet' && PracticeView.session.s)
        PracticeView.beginPractice(
          PracticeView.session.s,
          PracticeView.session.items.map((q) => q.id),
        );
      if (act === 'savePractice') PdfExport.downloadSet();
    }
  }

  // 页面启动时绑定一次事件。
  static listen() {
    document.addEventListener('change', (e) => {
      if (['drawSort', 'zoneSort', 'catSort'].includes(e.target.id)) {
        if (!Difficulty.setSort(e.target.value)) return;
        if (e.target.id === 'drawSort') {
          if (!ViewState.selectedRow && ['catalog', 'practiceZone'].includes(ViewState.page))
            Layout.render();
          return;
        }
        if (e.target.id === 'catSort') CatalogFilters.catalogState().offset = 0;
        Layout.render();
        Dom.byId(e.target.id)?.focus?.({
          preventScroll: true,
        });
        return;
      }
      CatalogActions.catalogChange(e);
      if (ViewState.popup !== 'drawOptions' || !DrawPicker.selection) return;
      let id = e.target.id,
        key = {
          qRange: 'range',
          qGroup: 'group',
          qMethod: 'method',
          qDifficulty: 'difficulty',
        }[id];
      if (!key) return;
      let fields = ['range', 'group', 'method', 'difficulty'];
      DrawPicker.selection[key] = e.target.value;
      if (key !== 'difficulty') DrawPicker.selection.ref = null;
      for (let f of fields.slice(fields.indexOf(key) + 1)) DrawPicker.selection[f] = '';
      DrawPicker.showDrawOptions();
      Dom.byId(id)?.focus({
        preventScroll: true,
      });
    });
    document.addEventListener('keydown', (e) => {
      CatalogActions.catalogKeydown(e);
      if (e.key === 'Enter' && e.target?.id === 'likeNum') {
        e.preventDefault();
        QuestionLookup.findByNumber();
      }
      if (e.key === 'Enter' && e.target?.id === 'sSize') {
        e.preventDefault();
        PracticeActions.bankAction('quickDraw');
      }
      if (e.key === 'Enter' && e.target?.id === 'qSize') {
        e.preventDefault();
        PracticeActions.bankAction('launchDraw');
      }
      if (ViewState.popup !== 'practice') return;
      if (e.target?.id === 'paperZoom' && ['Enter', ' '].includes(e.key)) {
        e.preventDefault();
        PracticeActions.bankAction('paperZoom');
        return;
      }
      if (e.key === 'Enter' && e.target?.id === 'jumpNumber') {
        e.preventDefault();
        PracticeActions.bankAction('jumpIndex');
      }
      if (
        !['ArrowLeft', 'ArrowRight'].includes(e.key) ||
        e.metaKey ||
        e.altKey ||
        e.ctrlKey ||
        e.target?.tagName === 'INPUT'
      )
        return;
      e.preventDefault();
      PracticeView.setPaper(PracticeView.session.at + (e.key === 'ArrowRight' ? 1 : -1));
    });
  }
}

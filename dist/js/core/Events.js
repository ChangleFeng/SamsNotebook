/** 绑定页面点击、键盘操作、笔记保存和跨标签页同步。 */
class Events {
  // 页面启动时绑定一次事件。
  static listen() {
    document.addEventListener('animationend', Marker.finishMarker);
    document.addEventListener('animationcancel', Marker.finishMarker);
    document.addEventListener('click', (e) => {
      const el = e.target.closest('[data-act]');
      if (!el) return;
      const move = Marker.markerChange(el);
      Actions.action(el.dataset.act, el.dataset.id);
      move?.();
    });
    document.addEventListener('input', (e) => {
      CatalogActions.catalogInput(e);
      Geography.geoDraft(e);
      if (['sSize', 'qSize'].includes(e.target.id)) DrawPicker.countUpdate(e.target.id);
      if (e.target.id === 'find') Search.searchResults(e.target.value);
      if (e.target.id === 'note' && ViewState.selectedRow) {
        ProgressStore.data.notes[ViewState.selectedRow.key] = {
          text: e.target.value,
          time: Date.now(),
        };
        ProgressStore.save();
        Dom.byId('noteSave').textContent = ProgressStore.persistent
          ? Language.english
            ? 'Saved'
            : '已保存'
          : Language.english
            ? 'Download a backup'
            : '请导出备份';
        if (ViewState.page === 'history') Layout.render();
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (ViewState.popup) Dialogs.dismiss();
        else if (ViewState.selectedRow) Dialogs.closeSheet();
        else if (Dom.byId('studio')?.classList?.contains?.('railShown'))
          Navigation.toggleRail(false);
        else if (KnowledgeMap.focusedMap) Actions.action('focusMap');
      }
      if (
        (e.metaKey || e.ctrlKey) &&
        e.key.toLowerCase() === 'k' &&
        !ViewState.popup &&
        !ViewState.selectedRow
      ) {
        e.preventDefault();
        Actions.action('search');
      }
    });
    window.addEventListener('storage', (e) => {
      if (e.key !== ProgressStore.storageKey || !e.newValue) return;
      try {
        let remote = ProgressStore.validate(JSON.parse(e.newValue));
        ProgressStore.data = ProgressStore.combine(remote, ProgressStore.data);
        Levels.indexGrades();
        Layout.render();
        if (ViewState.selectedRow && document.activeElement?.id !== 'note') TopicDetails.render();
      } catch {}
    });
    if (typeof matchMedia === 'function')
      matchMedia('(max-width: 1000px)').addEventListener?.('change', () => {
        if (Dom.byId('studio')?.classList.contains('railShown')) Navigation.toggleRail(false);
      });
  }
}

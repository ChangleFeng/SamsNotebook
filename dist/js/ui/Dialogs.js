/** 对话框、详情抽屉和返回上一页时的界面状态。 */
class Dialogs {
  static finishOverlay() {
    document.body.classList.toggle('lock', !!(ViewState.selectedRow || ViewState.popup));
    if (Dom.byId('sheet')) Dom.byId('sheet').inert = !!ViewState.popup;
    Dom.byId('page').inert = !!(ViewState.selectedRow || ViewState.popup);
  }

  static dismiss() {
    const closing = ViewState.popup;
    ViewState.popup = '';
    ViewState.pending = null;
    Dom.byId('dialog').innerHTML = '';
    Dialogs.finishOverlay();
    if (closing === 'pkPreview') {
      const id = PaperPreview.paperOpenId,
        previous = PaperPreview.paperTrigger;
      PaperPreview.paperOpenId = '';
      PaperPreview.paperTrigger = null;
      const target =
        document.querySelector('[data-act="pkPreview"][data-id="' + id + '"]') || previous;
      target?.focus?.({
        preventScroll: true,
      });
    }
    if (closing === 'pkMethods')
      document.querySelector('[data-act="pkMethods"]')?.focus?.({
        preventScroll: true,
      });
  }

  static closeSheet() {
    ViewState.selectedRow = null;
    ViewState.trail = [];
    Dom.byId('over').innerHTML = '';
    Dialogs.finishOverlay();
    if (ViewState.returnView && ViewState.returnView.course === ViewState.course) {
      ViewState.page = ViewState.returnView.page;
      ViewState.unitIndex = ViewState.returnView.unit;
      ViewState.mapPage = ViewState.returnView.batch;
      Layout.render();
      for (let ix of ViewState.returnView.expanded) {
        let el = document.querySelectorAll('.summaryrow')[ix];
        if (el) el.open = true;
      }
      if (typeof window.scrollTo === 'function') window.scrollTo(0, ViewState.returnView.y);
    }
    ViewState.returnView = null;
  }

  static modal(id, title, html, cl = '') {
    if (ViewState.popup === id) cl += ' reframe';
    ViewState.popup = id;
    Dom.byId('dialog').innerHTML =
      '<div class="veil" data-act="dismiss"></div><div class="center"><section role="dialog" aria-modal="true" aria-label="' +
      Dom.escape(title) +
      '" class="modal card ' +
      cl +
      '"><div class="modalhead"><h2>' +
      Dom.escape(title) +
      '</h2>' +
      Dom.button(
        'dismiss',
        Dom.icon('close', 21),
        'square',
        '',
        Language.english ? 'Close' : '关闭',
      ) +
      '</div>' +
      html +
      '</section></div>';
    Dialogs.finishOverlay();
    Dom.byId('dialog').querySelector('button')?.focus({
      preventScroll: true,
    });
  }
}

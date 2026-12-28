/** 处理选题、命名、预览操作和生成 PDF。 */
class PaperActions {
  static paperChanged(id) {
    const st = PaperSelection.current();
    if (st.chosen) {
      PaperView.paperUpdate();
      return;
    }
    const el = Dom.byId('pkResults')?.querySelector('[data-card="' + id + '"]');
    const checked = st.ids.includes(id);
    if (el) {
      el.classList.toggle('picked', checked);
      el.querySelector('input').checked = checked;
    }
    const dock = Dom.byId('pkDock');
    if (dock) dock.outerHTML = PaperView.paperDock();
    const tab = document.querySelector('.pkTabs [data-act="pkChosen"]');
    if (tab) tab.textContent = (Language.english ? 'Selected ' : '已选 ') + st.ids.length;
    const batch = Dom.byId('pkBatch');
    if (batch) batch.outerHTML = PaperView.paperBatch(PaperView.paperSlice(), new Set(st.ids));
  }

  static paperGive(blob, name) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 120000);
  }

  // 按勾选顺序收集原题图片，导出一份命名好的 PDF。
  static async buildPdf() {
    const s = PaperSelection.current();
    if (PaperSelection.paperRun || !s.ids.length) return;
    const key = ViewState.course,
      items = s.ids.map((id) => QuestionBank.byId[id]),
      file = PaperSelection.paperFile(s.name, items.length);
    const run = (PaperSelection.paperRun = {
        key,
      }),
      cancelled = () =>
        PaperSelection.paperRun !== run ||
        ViewState.page !== 'compose' ||
        key !== ViewState.course;
    PaperView.paperUpdate();
    try {
      const blob = await PdfExport.exportPickedPaper(
        items,
        (done, total) => {
          if (!cancelled() && Dom.byId('pkProgress'))
            Dom.byId('pkProgress').textContent =
              done === total
                ? Language.english
                  ? 'Making PDF…'
                  : '正在排版…'
                : (Language.english ? 'Making your test ' : '正在组卷 ') + done + ' / ' + total;
        },
        cancelled,
      );
      if (cancelled()) return;
      PaperActions.paperGive(blob, file);
      Dom.notify(
        (Language.english ? 'PDF ready · ' : '已生成 ') +
          items.length +
          (Language.english
            ? items.length === 1
              ? ' question · '
              : ' questions · '
            : ' 题的试卷 · ') +
          file,
      );
    } catch (e) {
      if (!cancelled() && e.name !== 'AbortError')
        Dom.notify(
          (Language.english ? 'Couldn’t make the PDF.' : '组卷失败，') +
            (e.message ||
              (Language.english ? 'Check your connection and try again' : '请检查网络后重试')),
        );
    } finally {
      if (PaperSelection.paperRun === run) {
        PaperSelection.paperRun = null;
        if (ViewState.page === 'compose') PaperView.paperUpdate();
      }
    }
  }

  static paperUnit(n) {
    const s = PaperSelection.current();
    s.filter.unit = String(n || '');
    s.filter.topic = '';
    s.chosen = false;
    s.offset = 0;
    PaperView.paperUpdate(true, true);
  }

  static paperAction(act, id) {
    if (ViewState.page !== 'compose' || !QuestionBank.hasBank()) return;
    const s = PaperSelection.current(),
      f = s.filter;
    if (act === 'pkStop') {
      PaperSelection.paperRun = null;
      PaperView.paperUpdate();
      Dom.notify(Language.english ? 'Canceled. Your choices are saved.' : '已取消，保留选题');
      return;
    }
    if (act === 'pkBuild') return PaperActions.buildPdf();
    if (act === 'pkPreview') return PaperPreview.paperPreview(id);
    if (act === 'pkPrev' || act === 'pkNext')
      return PaperPreview.paperPageBy(act === 'pkPrev' ? -1 : 1);
    if (act === 'pkZoom') {
      const panel = Dom.byId('pkFull');
      if (!panel) return;
      PaperPreview.paperZoomed = !PaperPreview.paperZoomed;
      panel.classList.toggle('enlarged', PaperPreview.paperZoomed);
      panel
        .querySelector('button')
        .setAttribute('aria-pressed', String(PaperPreview.paperZoomed));
      document.querySelector('.pkZoomBtn span').textContent = PaperPreview.paperZoomed
        ? Language.english
          ? 'Reset zoom'
          : '还原'
        : Language.english
          ? 'Zoom in'
          : '放大';
      return;
    }
    if (act === 'pkToggle' && !PaperSelection.paperRun && PaperPreview.paperOpenId) {
      const target = PaperPreview.paperOpenId;
      PaperSelection.toggle(target);
      PaperActions.paperChanged(target);
      if (s.chosen) {
        Dialogs.dismiss();
        return;
      }
      const checked = s.ids.includes(target),
        button = document.querySelector('.pkAdd');
      button.setAttribute('aria-pressed', String(checked));
      button.innerHTML =
        Dom.icon('ok', 17) +
        (checked
          ? Language.english
            ? 'Remove from test'
            : '已选入 · 取消'
          : Language.english
            ? 'Add to test'
            : '选入试卷');
      return;
    }
    if (act === 'pkMethods') return PaperPreview.paperMethods();
    if (act === 'pkSetMethod') {
      Dialogs.dismiss();
      f.method = id;
      s.offset = 0;
      PaperView.paperUpdate(true, true);
      return;
    }
    if (act === 'pkChosen' || act === 'pkList') {
      s.chosen = act === 'pkChosen';
      s.chosenOffset = 0;
      PaperView.paperUpdate(true, true);
      return;
    }
    if (act === 'pkLong' && !s.chosen && LongQuestions.canReadFilter(f)) {
      f.longOnly = !f.longOnly;
      s.offset = 0;
      PaperView.paperUpdate(false);
      document.querySelector('[data-act="pkLong"]')?.focus?.({
        preventScroll: true,
      });
      return;
    }
    if (act === 'pkReset') {
      s.filter = PaperSelection.paperDefaults();
      s.offset = 0;
      s.extra = false;
      PaperView.paperUpdate(true, true);
      return;
    }
    if (act === 'pkMore') {
      s.extra = !s.extra;
      PaperView.paperUpdate(true);
      return;
    }
    if (act === 'pkPage') {
      const n = Number(id);
      if (Number.isInteger(n)) {
        s[s.chosen ? 'chosenOffset' : 'offset'] = Math.max(0, n);
        PaperView.paperUpdate(false, true);
      }
      return;
    }
    if (PaperSelection.paperRun) {
      Dom.notify(
        Language.english
          ? 'Wait for the PDF to finish or cancel it first'
          : '请先等待组卷完成或取消',
      );
      return;
    }
    if (act.startsWith('pkSmart')) return SmartPaper.action(act, id);
    if (act === 'pkSwap') return SmartPaper.swap(id);
    if (act === 'pkPickPage' || act === 'pkPickAll' || act === 'pkRandom') {
      if (s.chosen) return;
      const { rows, visible } = PaperView.paperSlice();
      if (!rows.length) return;
      if (act === 'pkRandom') {
        const field = Dom.byId('pkRandomCount');
        const pool = PaperSelection.remaining(rows);
        if (!field || !pool.length) return;
        const n = Number(field.value);
        if (!DrawPicker.sizeOK(n, pool.length)) {
          Dom.notify(
            Language.english
              ? `Enter a whole number from 1 to ${pool.length}.`
              : `请输入 1 到 ${pool.length} 之间的整数。`,
          );
          field.focus();
          field.select?.();
          return;
        }
        PaperSelection.addRandom(pool, n);
        Dom.notify(
          Language.english
            ? `Added ${n} random question${n === 1 ? '' : 's'} to your test.`
            : `已随机追加 ${n} 道题，可在「已选」中查看。`,
        );
      } else {
        PaperSelection.toggleGroup(act === 'pkPickPage' ? visible : rows);
      }
      PaperView.paperUpdate();
      document.querySelector('[data-act="' + act + '"]')?.focus({ preventScroll: true });
      return;
    }
    if (act === 'pkClear') {
      Dialogs.modal(
        'pkClear',
        Language.english ? 'Clear your choices?' : '清空已选题目？',
        (Language.english
          ? s.ids.length === 1
            ? '<p>Remove this '
            : '<p>Remove all '
          : '<p>清空本次选中的 ') +
          s.ids.length +
          (Language.english
            ? (s.ids.length === 1 ? ' selected question?' : ' selected questions?') +
              ' Your practice history and levels will stay saved.</p><div class="pkConfirm">'
            : ' 道题，练习记录和掌握等级会保留。</p><div class="pkConfirm">') +
          Dom.button('dismiss', Language.english ? 'Cancel' : '取消', 'light') +
          Dom.button('pkEmpty', Language.english ? 'Clear selection' : '确认清空', 'primary') +
          '</div>',
      );
      return;
    }
    if (act === 'pkEmpty') {
      Dialogs.dismiss();
      s.ids = [];
      s.chosenOffset = 0;
      s.chosen = false;
      PaperSelection.paperStore();
      PaperView.paperUpdate(true, true);
      return;
    }
    if (!s.chosen) return;
    const i = s.ids.indexOf(id);
    if (act === 'pkRemove' && i >= 0) {
      PaperSelection.toggle(id);
      PaperView.paperUpdate();
      return;
    }
    if (act === 'pkSort') {
      s.ids = s.ids
        .map((v) => QuestionBank.byId[v])
        .sort(PaperFilters.paperCompare('asc'))
        .map((q) => q.id);
      s.chosenOffset = 0;
      PaperSelection.paperStore();
      PaperView.paperUpdate(false, true);
      return;
    }
    if ((act === 'pkEarlier' || act === 'pkLater') && i >= 0) {
      const j = i + (act === 'pkEarlier' ? -1 : 1);
      if (j < 0 || j >= s.ids.length) {
        Dom.notify(
          j < 0
            ? Language.english
              ? 'You’re on the first question'
              : '已经是第一题'
            : Language.english
              ? 'You’re on the last question'
              : '已经是最后一题',
        );
        return;
      }
      [s.ids[i], s.ids[j]] = [s.ids[j], s.ids[i]];
      s.chosenOffset = Math.floor(j / PaperSelection.paperPageSize);
      PaperSelection.paperStore();
      PaperView.paperUpdate();
      const dest = document.querySelector('[data-card="' + id + '"]');
      dest?.scrollIntoView?.({
        block: 'nearest',
      });
      dest?.querySelector('[data-act="' + act + '"]')?.focus?.({
        preventScroll: true,
      });
    }
  }

  // 页面启动时绑定一次事件。
  static listen() {
    document.addEventListener('change', (e) => {
      if (ViewState.page !== 'compose' || ViewState.popup || ViewState.selectedRow) return;
      const el = e.target,
        k = el.dataset?.pickFilter,
        id = el.dataset?.pickId;
      if (!k && !id) return;
      const st = PaperSelection.current(),
        f = st.filter;
      if (id) {
        if (el.checked !== st.ids.includes(id)) PaperSelection.toggle(id);
        PaperActions.paperChanged(id);
        return;
      }
      if (k === 'sort') st.sort = el.value;
      else if (Object.hasOwn(f, k)) {
        f[k] = el.value;
        if (k === 'unit') f.topic = '';
        if (k === 'kind' && !LongQuestions.canReadFilter(f)) f.longOnly = false;
      }
      st.offset = 0;
      PaperView.paperUpdate(true, true);
      document.querySelector('[data-pick-filter="' + k + '"]')?.focus?.({
        preventScroll: true,
      });
    });
    document.addEventListener('input', (e) => {
      if (ViewState.popup === 'pkSmart') return SmartPaper.edit(e.target);
      if (ViewState.page !== 'compose' || ViewState.popup || ViewState.selectedRow) return;
      if (e.target.id === 'pkRandomCount') {
        PaperSelection.current().randomCount = e.target.value;
      }
      if (e.target.id === 'pkName') {
        const st = PaperSelection.current();
        st.name = e.target.value;
        const suffix = e.target.nextElementSibling;
        if (suffix) suffix.hidden = /\.pdf\s*$/i.test(st.name);
        PaperSelection.paperStore();
      }
      if (e.target.id === 'pkSearch') {
        const st = PaperSelection.current();
        st.filter.text = e.target.value;
        st.offset = 0;
        Dom.byId('pkResults').innerHTML = PaperView.paperResults();
      }
    });
    document.addEventListener('keydown', (e) => {
      if (ViewState.page !== 'compose' || e.isComposing || e.ctrlKey || e.metaKey || e.altKey)
        return;
      if (ViewState.popup === 'pkSmart' && e.key === 'Enter' && e.target?.dataset?.smart === 'count') {
        e.preventDefault();
        if (!e.repeat) SmartPaper.update(true);
        return;
      }
      if (
        ViewState.popup === 'pkPreview' &&
        ['ArrowLeft', 'ArrowRight'].includes(e.key) &&
        !PaperPreview.paperZoomed
      ) {
        e.preventDefault();
        PaperPreview.paperPageBy(e.key === 'ArrowLeft' ? -1 : 1);
        return;
      }
      if (ViewState.popup || ViewState.selectedRow) return;
      if (e.key === 'Enter' && e.target?.id === 'pkRandomCount') {
        e.preventDefault();
        if (!e.repeat) PaperActions.paperAction('pkRandom');
        return;
      }
      if (e.key === 'Enter' && e.target?.hasAttribute?.('data-pick-page')) {
        e.preventDefault();
        PaperActions.paperAction('pkPage', Number(e.target.value) - 1);
      }
      if (e.key === 'Enter' && e.target?.id === 'pkName') {
        e.preventDefault();
        PaperActions.buildPdf();
      }
    });
    document.addEventListener(
      'error',
      (e) => {
        const img = e.target;
        if (img?.tagName !== 'IMG' || !img.closest?.('.pkThumb,.pkFull')) return;
        const tip = document.createElement('span');
        tip.className = 'pkFailed';
        tip.textContent = Language.english
          ? 'Can’t load the image. Open the exam from the preview.'
          : '题图加载失败，可从预览中查看原卷';
        img.replaceWith(tip);
      },
      true,
    );
  }
}

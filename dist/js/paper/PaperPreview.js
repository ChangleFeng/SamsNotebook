/** 解题方法多选、放大原题与左右切换。 */
class PaperPreview {
  static paperOpenId = '';
  static paperZoomed = false;
  static paperTrigger = null;

  static paperMethods() {
    const opts = new Map();
    for (const q of PaperFilters.filteredQuestions(true))
      opts.set(q.method, (opts.get(q.method) || 0) + 1);
    const sorted = [...opts].sort(
      (a, b) =>
        b[1] - a[1] ||
        Language.text(a[0]).localeCompare(Language.text(b[0]), Language.english ? 'en' : 'zh'),
    );
    Dialogs.modal(
      'pkMethods',
      Language.english ? 'Filter by method' : '按做题方法筛选',
      '<label class="pkMethodFind">' +
        Dom.icon('search', 18) +
        (Language.english
          ? '<input type="search" autocomplete="off" placeholder="Search methods" aria-label="Search solution ' +
            'methods"></label><div class="pkMethodList"></div>'
          : '<input type="search" autocomplete="off" placeholder="搜索方法关键词" aria-label="搜索做题方法"></label><div class="pkMethodList"></div>'),
      'pkMethodsModal',
    );
    const list = document.querySelector('.pkMethodList'),
      field = document.querySelector('.pkMethodFind input');
    function show() {
      const terms = field.value.trim().toLowerCase().split(/\s+/);
      const matches = sorted.filter(([name]) =>
        terms.every((t) =>
          (name + ' ' + (Language.lexicon[name] || '')).toLowerCase().includes(t),
        ),
      );
      list.innerHTML =
        Dom.button(
          'pkSetMethod',
          (Language.english ? 'All methods' : '全部方法') + Dom.icon('right', 15),
          'pkEvery',
        ) +
        (matches.length
          ? matches
              .map(([name, n]) =>
                Dom.button(
                  'pkSetMethod',
                  '<span>' +
                    Dom.escape(Language.text(name)) +
                    '</span><b>' +
                    n +
                    (Language.english ? ' questions</b>' : ' 道</b>'),
                  PaperSelection.current().filter.method === name ? 'pkCurrent' : '',
                  name,
                ),
              )
              .join('')
          : Language.english
            ? '<p>No methods match. Try a different keyword or change the filters.</p>'
            : '<p>没有匹配的方法，试试其他关键词或放宽筛选条件。</p>');
      list.scrollTop = 0;
    }
    field.addEventListener('input', show);
    show();
    field.focus();
  }

  static paperPreview(id) {
    const q = QuestionBank.byId[id],
      s = PaperSelection.current(),
      rows = PaperFilters.filteredQuestions(),
      i = rows.indexOf(q);
    if (!q || i < 0) return;
    if (!PaperPreview.paperOpenId) PaperPreview.paperTrigger = document.activeElement;
    PaperPreview.paperOpenId = id;
    PaperPreview.paperZoomed = false;
    const urls = PracticeView.imageUrls(q),
      selected = s.ids.includes(id);
    const src = QuestionBank.driveDocs[q.drive.src],
      ref = q.drive;
    const info =
      '<div class="pkInfo"><span>' +
      Dom.escape(Labels.formats[q.book]) +
      (Language.english ? '</span><b>Difficulty ' : '</span><b>难度 ') +
      q.difficulty +
      '/5</b>' +
      QuestionTags.badges(q) +
      (LongQuestions.longReason(q)
        ? '<span class="readWhy">' + LongQuestions.longReason(q) + '</span>'
        : '') +
      '<strong>' +
      Dom.escape(Language.text(q.method)) +
      '</strong></div>';
    const inner = urls.length
      ? (Language.english
          ? '<div id="pkFull" class="pkFull"><button type="button" data-act="pkZoom" aria-label="Zoom in or out" aria-pressed="false">'
          : '<div id="pkFull" class="pkFull"><button type="button" data-act="pkZoom" aria-label="放大或还原原题" aria-pressed="false">') +
        urls
          .map(
            (url, j) =>
              '<img src="' +
              Dom.escape(url) +
              '" alt="' +
              Dom.escape(id) +
              (Language.english ? ' Question image ' : ' 原题第 ') +
              (j + 1) +
              (Language.english ? ' of ' : ' 张，共 ') +
              urls.length +
              (Language.english ? ' images" decoding="async">' : ' 张" decoding="async">'),
          )
          .join('') +
        '</button></div>'
      : '<div class="pkRef">' +
        ReleasedExams.cbReference(q) +
        (Language.english
          ? '<p>No image is available for this question. The PDF will list its number and the exam page.</p></div>'
          : '<p>这道题没有独立截图。组卷后只打印原卷页码和题号。</p></div>');
    const foot =
      '<div class="pkOrigin"><span>' +
      Dom.escape(
        q.topics.map((t) => t + ' ' + (Statistics.statLesson(t)?.cn || '')).join(' · ') ||
          (Language.english ? 'Older topics' : '旧纲拓展'),
      ) +
      '</span>' +
      Dom.externalLink(
        q.cb
          ? ReleasedExams.cbLink(ReleasedExams.cbPrimary(q))
          : q.web
            ? Geography.geoPageURL(src.url, ref)
            : src.url.split('#')[0] + '#page=' + ref.page,
        Language.english ? 'View exam' : '查看原卷',
        'text',
      ) +
      '</div>';
    const nav =
      (Language.english
        ? '<div class="pkControls"><button type="button" class="pkSquare" data-act="pkPrev" aria-label="Previous" '
        : '<div class="pkControls"><button type="button" class="pkSquare" data-act="pkPrev" aria-label="上一题" ') +
      (i ? '' : 'disabled') +
      '>' +
      Dom.icon('left') +
      '</button><small>' +
      (i + 1) +
      ' / ' +
      rows.length +
      (Language.english
        ? '</small><button type="button" class="pkSquare" data-act="pkNext" aria-label="Next" '
        : '</small><button type="button" class="pkSquare" data-act="pkNext" aria-label="下一题" ') +
      (i < rows.length - 1 ? '' : 'disabled') +
      '>' +
      Dom.icon('right') +
      '</button>' +
      (urls.length
        ? Dom.button(
            'pkZoom',
            Dom.icon('inspect', 16) +
              (Language.english ? '<span>Zoom in</span>' : '<span>放大</span>'),
            'pkZoomBtn',
          )
        : '') +
      '<button type="button" data-act="pkToggle" class="pkAdd" aria-pressed="' +
      selected +
      '" ' +
      (PaperSelection.paperRun ? 'disabled' : '') +
      '>' +
      Dom.icon('ok', 17) +
      (selected
        ? Language.english
          ? 'Remove from test'
          : '已选入 · 取消'
        : Language.english
          ? 'Add to test'
          : '选入试卷') +
      '</button></div>';
    Dialogs.modal(
      'pkPreview',
      (Language.english ? 'Question preview · ' : '原题预览 · ') + id,
      info + Difficulty.difficultyGuide(q) + inner + foot + nav,
      'pkPreviewModal',
    );
  }

  static paperPageBy(delta) {
    const st = PaperSelection.current(),
      rows = PaperFilters.filteredQuestions(),
      pos = rows.indexOf(QuestionBank.byId[PaperPreview.paperOpenId]) + delta;
    if (pos < 0 || pos >= rows.length) return;
    const key = st.chosen ? 'chosenOffset' : 'offset';
    if (st[key] !== Math.floor(pos / PaperSelection.paperPageSize)) {
      st[key] = Math.floor(pos / PaperSelection.paperPageSize);
      PaperView.paperUpdate(false, true);
    }
    PaperPreview.paperPreview(rows[pos].id);
  }
}

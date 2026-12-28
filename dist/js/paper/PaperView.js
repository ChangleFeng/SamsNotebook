/** 组卷页面、题图缩略图、分页和选题清单。 */
class PaperView {
  static paperThumb(q, selected, index, ordered) {
    const imgs = PracticeView.imageUrls(q),
      format =
        q.book === 'E'
          ? Language.english
            ? 'Lab FRQ'
            : '实验 FRQ'
          : q.book === 'F' && ViewState.course === 'csp'
            ? 'Create'
            : q.book === 'M' && q.multiple
              ? Language.english
                ? 'Choose two'
                : '双选 MCQ'
              : q.book === 'M'
                ? 'MCQ'
                : 'FRQ';
    const name =
      q.topics.map((t) => t + ' ' + (Statistics.statLesson(t)?.cn || '')).join(' · ') ||
      (Language.english ? 'Older topics' : '旧纲拓展');
    const tag = [
      ViewState.course === 'bc' && Calculus.calcOnly(q) ? 'BC only' : '',
      q.cb
        ? 'CB ' + ReleasedExams.cbPrimary(q).year
        : q.modern
          ? '2026'
          : q.sample
            ? Language.english
              ? 'AP sample'
              : 'CB 样题'
            : '',
      q.legacyOnly || q.historical ? (Language.english ? 'Older topic' : '旧纲') : '',
    ]
      .filter(Boolean)
      .join(' · ');
    const media = imgs.length
      ? '<img src="' +
        Dom.escape(imgs[0]) +
        '" alt="' +
        Dom.escape(q.id) +
        (Language.english
          ? ' Question thumbnail" loading="lazy" decoding="async">'
          : ' 原题缩略图" loading="lazy" decoding="async">') +
        (imgs.length > 1
          ? '<span class="pkPages">' +
            Dom.icon('copy', 12) +
            imgs.length +
            (Language.english ? ' images</span>' : ' 张</span>')
          : '')
      : '<span class="pkNoImage">' +
        Dom.icon('booklet', 23) +
        (Language.english ? '<b>Exam link only</b><small>' : '<b>仅原卷定位</b><small>') +
        Dom.escape(ReleasedExams.cbName(ReleasedExams.cbPrimary(q))) +
        (Language.english ? ' · p. ' : ' · 第 ') +
        Dom.escape(ReleasedExams.cbPrimary(q).page) +
        (Language.english
          ? ' </small><small>The PDF lists the question number and exam page only</small></span>'
          : ' 页</small><small>PDF 仅含题号和原卷页码</small></span>');
    return (
      '<article class="pkCard' +
      (selected ? ' picked' : '') +
      '" data-card="' +
      Dom.escape(q.id) +
      '">' +
      '<div class="pkCardHead">' +
      (ordered ? '<span class="pkIndex">' + (index + 1) + '</span>' : '') +
      '<b>' +
      Dom.escape(q.id) +
      '</b><span>' +
      format +
      '</span><span class="pkLevel">' +
      (PaperSelection.current().filter.revision && !ordered && q.prior
        ? (Language.english ? 'Was ' : '原 ') + q.prior + ' → '
        : Language.english
          ? 'Difficulty '
          : '难度 ') +
      q.difficulty +
      '/5</span>' +
      '<label class="pkCheck"><input type="checkbox" data-pick-id="' +
      Dom.escape(q.id) +
      (Language.english ? '" aria-label="Select ' : '" aria-label="选入 ') +
      Dom.escape(q.id) +
      '" ' +
      (selected ? 'checked ' : '') +
      (PaperSelection.paperRun ? 'disabled' : '') +
      '><span>' +
      Dom.icon('ok', 16) +
      '</span></label></div>' +
      '<button type="button" class="pkThumb" data-act="pkPreview" data-id="' +
      Dom.escape(q.id) +
      (Language.english ? '" aria-label="Preview ' : '" aria-label="放大查看 ') +
      Dom.escape(q.id) +
      '">' +
      media +
      '<span class="pkMagnify">' +
      Dom.icon('inspect', 17) +
      '</span></button>' +
      '<div class="pkCaption"><strong title="' +
      Dom.escape(Language.text(q.method)) +
      '">' +
      LongQuestions.longBadge(q) +
      Dom.escape(Language.text(q.method)) +
      '</strong><div><small title="' +
      Dom.escape(name) +
      '">' +
      Dom.escape(name) +
      '</small>' +
      (tag ? '<em>' + Dom.escape(tag) + '</em>' : '') +
      '</div></div>' +
      (ordered
        ? '<div class="pkReorder">' +
          Dom.button(
            'pkEarlier',
            Dom.icon('earlier', 15) + (Language.english ? 'Move up' : '上移'),
            '',
            q.id,
            (Language.english ? 'Move up ' : '上移 ') + q.id,
          ) +
          Dom.button(
            'pkLater',
            Dom.icon('later', 15) + (Language.english ? 'Move down' : '下移'),
            '',
            q.id,
            (Language.english ? 'Move down ' : '下移 ') + q.id,
          ) +
          Dom.button(
            'pkSwap',
            Dom.icon('rotate', 15) + (Language.english ? 'Swap' : '一键换题'),
            'pkSwap',
            q.id,
            (Language.english ? 'Swap ' : '一键换题 ') + q.id,
          ) +
          Dom.button(
            'pkRemove',
            Dom.icon('close', 15) + (Language.english ? 'Remove' : '移除'),
            '',
            q.id,
            (Language.english ? 'Remove ' : '移除 ') + q.id,
          ) +
          '</div>'
        : '') +
      '</article>'
    );
  }

  static paperPagination(offset, total) {
    if (total < 2) return '';
    const cur = offset + 1;
    return (
      '<div class="pkPagesNav">' +
      Dom.button(
        'pkPage',
        Dom.icon('left', 15),
        'pkSquare',
        Math.max(0, offset - 1),
        Language.english ? 'Previous' : '上一页',
      ) +
      '<label><input type="number" min="1" max="' +
      total +
      '" value="' +
      cur +
      (Language.english
        ? '" data-pick-page aria-label="Go to page"> / '
        : '" data-pick-page aria-label="跳转页码"> / ') +
      total +
      '</label>' +
      Dom.button(
        'pkPage',
        Dom.icon('right', 15),
        'pkSquare',
        Math.min(total - 1, offset + 1),
        Language.english ? 'Next' : '下一页',
      ) +
      '</div>'
    );
  }

  static paperSlice() {
    const st = PaperSelection.current(),
      rows = PaperFilters.filteredQuestions(),
      key = st.chosen ? 'chosenOffset' : 'offset';
    const total = Math.ceil(rows.length / PaperSelection.paperPageSize);
    const at = (st[key] = Math.max(0, Math.min(st[key], total - 1)));
    return {
      rows,
      total,
      at,
      visible: rows.slice(
        at * PaperSelection.paperPageSize,
        (at + 1) * PaperSelection.paperPageSize,
      ),
    };
  }

  static paperBatch({ rows, visible }, chosen) {
    const s = PaperSelection.current();
    if (s.chosen || !rows.length) return '';
    const en = Language.english;
    const remaining = PaperSelection.remaining(rows, chosen).length;
    const all = remaining === 0;
    const pageFull = visible.every((q) => chosen.has(q.id));
    const count = all ? '' : (s.randomCount ?? Math.min(10, remaining));
    const locked = PaperSelection.paperRun ? 'disabled' : '';
    const disabled = all ? 'disabled' : locked;
    const allText = all
      ? (en ? 'Deselect all matches' : '取消全选')
      : (en ? 'Select all matches' : '一键全选');
    const pageText = pageFull
      ? (en ? 'Clear this page' : '取消本页全选')
      : (en ? 'Select this page' : '全选本页');
    const scope = en
      ? `All ${rows.length} matching questions across pages`
      : `所有页中符合筛选条件的 ${rows.length} 道题`;
    const left = PaperFilters.paperText(remaining);
    return `<div class="pkBatch" id="pkBatch">
      <div class="pkBatchSelect">
        <button type="button" data-act="pkPickAll" class="pkMore" aria-pressed="${all}"
          title="${scope}" ${locked}>${Dom.icon(all ? 'close' : 'ok', 16)}${allText}</button>
        ${rows.length > visible.length
          ? `<button type="button" data-act="pkPickPage" class="pkText" ${locked}>${pageText}</button>`
          : ''}
        <button type="button" data-act="pkSmart" class="pkMore" aria-haspopup="dialog" ${disabled}>
          ${Dom.icon('options', 16)}${en ? 'Smart builder' : '智能组卷'}
        </button>
      </div>
      <div class="pkRandom">
        <span id="pkAvailable">${en ? left + ' available' : '还可抽 ' + left + ' 道'}</span>
        <input id="pkRandomCount" type="number" inputmode="numeric" min="1" max="${remaining}"
          step="1" value="${Dom.escape(count)}" aria-describedby="pkAvailable"
          aria-label="${en ? 'Number of random questions' : '随机抽题数量'}" ${disabled}>
        <button type="button" data-act="pkRandom" class="pkMore" ${disabled}>
          ${Dom.icon('shuffle', 16)}${en ? 'Add random' : '随机抽题'}
        </button>
      </div>
    </div>`;
  }

  static paperResults() {
    const s = PaperSelection.current(),
      { rows, total, at, visible } = PaperView.paperSlice(),
      chosen = new Set(s.ids);
    const pagination = PaperView.paperPagination(at, total),
      first = at * PaperSelection.paperPageSize;
    let bar =
      '<div class="pkTools"><div class="pkToolsCount"><b aria-live="polite">' +
      (s.chosen
        ? Language.english
          ? 'Selected '
          : '已选 '
        : Language.english
          ? 'Total '
          : '共 ') +
      PaperFilters.paperText(rows.length) +
      (Language.english ? (rows.length === 1 ? ' question</b>' : ' questions</b>') : ' 道</b>') +
      (s.chosen
        ? Language.english
          ? '<span>Print in this order</span>'
          : '<span>按下方顺序打印</span>'
        : '') +
      LongQuestions.longReadFilter(s) +
      '</div><div class="pkToolsEnd">' +
      (s.chosen
        ? Dom.button('pkSort', Language.english ? 'Sort by difficulty' : '按难度排卷', 'pkText')
        : PaperFilters.paperSelect(
            'sort',
            Language.english ? 'Order' : '排列顺序',
            [
              ['unit', Language.english ? 'By unit' : '单元顺序'],
              ['asc', Language.english ? 'Easy to hard' : '由易到难'],
              ['desc', Language.english ? 'Hard to easy' : '由难到易'],
              ['id', Language.english ? 'Question ID' : '题号顺序'],
              ['year', Language.english ? 'Exam year' : '真题年份'],
            ],
            s.sort,
            false,
          )) +
      pagination +
      '</div></div>';
    return (
      bar +
      PaperView.paperBatch({ rows, visible }, chosen) +
      (rows.length
        ? '<div class="pkGrid">' +
          visible
            .map((q, i) => PaperView.paperThumb(q, chosen.has(q.id), first + i, s.chosen))
            .join('') +
          '</div>' +
          (total > 1 ? '<div class="pkBottom">' + pagination + '</div>' : '')
        : '<div class="pkEmpty">' +
          Dom.icon('search', 30) +
          '<b>' +
          (s.chosen
            ? Language.english
              ? 'No questions selected'
              : '还没有选题'
            : Language.english
              ? 'No matching questions'
              : '没有符合这些条件的题') +
          '</b>' +
          (s.chosen
            ? Dom.button('pkList', Language.english ? 'Back to questions' : '返回选题', 'light')
            : Dom.button('pkReset', Language.english ? 'Clear filters' : '清空筛选', 'light')) +
          '</div>')
    );
  }

  static paperCounts() {
    const counts = {
        M: 0,
        F: 0,
        E: 0,
      },
      s = PaperSelection.current();
    let refs = 0;
    for (const id of s.ids) {
      const q = QuestionBank.byId[id];
      counts[q.book]++;
      if (q.reference) refs++;
    }
    const text = ['M', 'F', 'E']
      .filter((k) => counts[k])
      .map(
        (k) =>
          ({
            M: 'MCQ',
            F: ViewState.course === 'csp' ? 'Create' : 'FRQ',
            E: Language.english ? 'Lab' : '实验',
          })[k] +
          ' ' +
          counts[k],
      )
      .join(' · ');
    return (
      (Language.english ? '<b>Selected ' : '<b>已选 ') +
      s.ids.length +
      (Language.english
        ? s.ids.length === 1
          ? ' question</b><small>'
          : ' questions</b><small>'
        : ' 道</b><small>') +
      (refs
        ? refs + (Language.english ? ' questions with links only' : ' 道仅原卷定位')
        : text || (Language.english ? 'In the order you picked them' : '按勾选顺序排卷')) +
      '</small>'
    );
  }

  static paperDock() {
    const s = PaperSelection.current(),
      locked = !!PaperSelection.paperRun;
    return (
      '<footer id="pkDock" class="pkDock"><div class="pkSummary">' +
      Dom.button(
        'pkChosen',
        Dom.icon('stack', 20) + '<span id="pkCount">' + PaperView.paperCounts() + '</span>',
        'pkCountBtn',
        '',
        Language.english ? 'Review your test' : '查看已选与调整顺序',
      ) +
      (s.ids.length && !locked
        ? Dom.button('pkClear', Language.english ? 'Clear' : '清空', 'pkText')
        : '') +
      '</div>' +
      (Language.english
        ? '<label class="pkName"><span>File name</span>' +
          '<input id="pkName" type="text" autocomplete="off" maxlength="100" aria-label="PDF file name" placeholder="'
        : '<label class="pkName"><span>文件名</span>' +
          '<input id="pkName" type="text" autocomplete="off" maxlength="100" aria-label="PDF 文件名" placeholder="') +
      Dom.escape(PaperSelection.paperFile('', s.ids.length).slice(0, -4)) +
      '" value="' +
      Dom.escape(s.name) +
      '" ' +
      (locked ? 'disabled' : '') +
      '><i' +
      (/\.pdf\s*$/i.test(s.name) ? ' hidden' : '') +
      '>.pdf</i></label>' +
      AnswerSheet.button(locked, !!s.ids.length) +
      '<button type="button" class="pkExport" data-act="pkBuild" ' +
      (!s.ids.length || locked ? 'disabled' : '') +
      '>' +
      Dom.icon('download', 17) +
      '<span id="pkProgress" aria-live="polite">' +
      (locked
        ? Language.english
          ? 'Making PDF…'
          : '正在生成…'
        : Language.english
          ? 'Download PDF'
          : '组卷并下载 PDF') +
      '</span></button>' +
      (locked ? Dom.button('pkStop', Language.english ? 'Cancel' : '取消', 'pkText') : '') +
      '</footer>'
    );
  }

  static render() {
    const st = PaperSelection.current(),
      f = st.filter;
    const n = ['source', 'year', 'group', 'status', 'track', 'revision'].filter(
      (k) => f[k],
    ).length;
    return (
      (Language.english
        ? '<section class="pkStudio" aria-label="Make a test"><div class="pkTop"><div class="pkHero">' +
          '<div class="pkTitle"><h2>Make a test</h2><span>'
        : '<section class="pkStudio" aria-label="自选组卷"><div class="pkTop"><div class="pkHero"><div class="pkTitle"><h2>组卷</h2><span>') +
      Dom.escape(Courses.catalog[ViewState.course].name) +
      '</span></div>' +
      '<div class="pkTabs">' +
      Dom.button(
        'pkList',
        Language.english ? 'All questions' : '全部题目',
        st.chosen ? '' : 'on',
      ) +
      Dom.button(
        'pkChosen',
        (Language.english ? 'Selected ' : '已选 ') + st.ids.length,
        st.chosen ? 'on' : '',
      ) +
      '</div></div>' +
      (st.chosen
        ? Dom.button(
            'pkList',
            Dom.icon('left', 15) + (Language.english ? 'Pick more questions' : '继续选题'),
            'light',
          )
        : '<div class="pkFind"><label>' +
          Dom.icon('search', 16) +
          (Language.english
            ? '<input type="search" autocomplete="off" maxlength="90" id="pkSearch" placeholder="ID, topic or ' +
              'method" aria-label="Search questions" value="'
            : '<input type="search" autocomplete="off" maxlength="90" id="pkSearch" placeholder="题号、考点或方法" aria-label="搜索组卷题目" value="') +
          Dom.escape(f.text) +
          '"></label>' +
          '<button type="button" class="pkMore" aria-expanded="' +
          st.extra +
          '" data-act="pkMore">' +
          Dom.icon('manage', 16) +
          (st.extra
            ? Language.english
              ? 'Hide filters'
              : '收起筛选'
            : Language.english
              ? 'More filters'
              : '更多筛选') +
          (n ? ' (' + n + ')' : '') +
          '</button>' +
          Dom.button('pkReset', Language.english ? 'Reset' : '重置', 'pkText') +
          '</div>') +
      '</div>' +
      (!st.chosen
        ? '<div class="pkFilters" id="pkFilters">' + PaperFilters.paperFilters() + '</div>'
        : '') +
      '<div id="pkResults">' +
      PaperView.paperResults() +
      '</div>' +
      PaperView.paperDock() +
      '</section>'
    );
  }

  static paperUpdate(full = false, back = false) {
    if (ViewState.page !== 'compose' || !QuestionBank.hasBank()) return;
    if (full) {
      Layout.render();
    } else {
      if (Dom.byId('pkResults')) Dom.byId('pkResults').innerHTML = PaperView.paperResults();
      if (Dom.byId('pkDock')) Dom.byId('pkDock').outerHTML = PaperView.paperDock();
      const tab = document.querySelector('.pkTabs [data-act="pkChosen"]');
      if (tab)
        tab.textContent =
          (Language.english ? 'Selected ' : '已选 ') + PaperSelection.current().ids.length;
    }
    if (back) window.scrollTo?.(0, 0);
  }
}

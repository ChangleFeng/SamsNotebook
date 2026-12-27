/** 保存选中题号、勾选顺序和自定义试卷名称。 */
class PaperSelection {
  static papers = new Map();
  static paperPageSize = 18;
  static paperIndex = new WeakMap();

  static paperDefaults() {
    return {
      unit: '',
      topic: '',
      kind: '',
      method: '',
      level: '',
      text: '',
      source: '',
      year: '',
      status: '',
      track: '',
      group: '',
      revision: '',
      longOnly: false,
    };
  }

  static paperKey() {
    return QuestionBank.bankKey(ViewState.course) + '.manual-paper.v1';
  }

  static paperRun = null;

  // 每门课独立保存组卷草稿。切换课程时读取对应的选择和文件名。
  static current() {
    if (!PaperSelection.papers.has(ViewState.course)) {
      let st = {
        ids: [],
        name: '',
        filter: PaperSelection.paperDefaults(),
        sort: 'unit',
        offset: 0,
        extra: false,
        chosen: false,
        chosenOffset: 0,
      };
      try {
        const saved = JSON.parse(localStorage.getItem(PaperSelection.paperKey()) || '{}');
        if (Array.isArray(saved.ids))
          st.ids = [
            ...new Set(
              saved.ids
                .filter((x) => typeof x === 'string')
                .map(QuestionBank.canonicalRef)
                .filter((x) => Object.hasOwn(QuestionBank.byId, x)),
            ),
          ];
        if (typeof saved.name === 'string') st.name = saved.name.slice(0, 100);
      } catch {}
      PaperSelection.papers.set(ViewState.course, st);
    }
    return PaperSelection.papers.get(ViewState.course);
  }

  static paperStore() {
    const st = PaperSelection.current();
    try {
      localStorage.setItem(
        PaperSelection.paperKey(),
        JSON.stringify({
          ids: st.ids,
          name: st.name,
        }),
      );
    } catch {
      if (!st.volatile) {
        st.volatile = true;
        Dom.notify(
          Language.english
            ? 'Your draft can’t be saved in this browser. You can still download the PDF.'
            : '当前浏览器无法保存组卷草稿，仍可直接下载。',
        );
      }
    }
  }

  static paperFile(name, count) {
    const clean = (s) =>
      Array.from(
        String(s || '')
          .normalize('NFC')
          .replace(/[\u0000-\u001f\u007f\\\/:*?"<>|]+/g, '-')
          .trim()
          .replace(/(?:\s*\.pdf)+\s*$/i, '')
          .replace(/^[.\s-]+|[.\s-]+$/g, ''),
      )
        .slice(0, 72)
        .join('');
    let stem =
      clean(name) ||
      clean(
        Courses.catalog[ViewState.course].name +
          '_' +
          count +
          (Language.english ? (count === 1 ? ' question' : ' questions') : '题'),
      );
    if (/^(con|prn|aux|nul|com\d|lpt\d)(?:\.|$)/i.test(stem)) stem = '_' + stem;
    const chars = Array.from(stem);
    while (new Blob([chars.join('')]).size > 240) chars.pop();
    return chars.join('') + '.pdf';
  }

  // 再次点击已选题时取消勾选。
  static toggle(id) {
    const st = PaperSelection.current();
    if (!Object.hasOwn(QuestionBank.byId, id) || PaperSelection.paperRun) return;
    const i = st.ids.indexOf(id);
    if (i < 0) st.ids.push(id);
    else st.ids.splice(i, 1);
    PaperSelection.paperStore();
  }
}

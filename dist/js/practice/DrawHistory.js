/** 记录最近的抽题结果，恢复上次的练习。 */
class DrawHistory {
  static recent = [];

  static readDraws() {
    try {
      let a = JSON.parse(localStorage.getItem(QuestionBank.recentKey) || '[]');
      if (Array.isArray(a))
        DrawHistory.recent = [
          ...new Set(
            a.map(QuestionBank.canonicalRef).filter((id) => Object.hasOwn(QuestionBank.byId, id)),
          ),
        ].slice(-QuestionBank.questions.length);
    } catch {}
  }

  static storeSet() {
    if (!PracticeView.session || PracticeView.session.preview) return;
    let { items, at, label, s } = PracticeView.session,
      key = RandomDraw.practiceKey(s);
    RandomDraw.resumable.set(key, PracticeView.session);
    try {
      localStorage.setItem(
        key,
        JSON.stringify({
          items: items.map((q) => q.id),
          at,
          label,
        }),
      );
    } catch {}
  }

  static lastSet(s) {
    let key = RandomDraw.practiceKey(s),
      saved = RandomDraw.resumable.get(key);
    const matching = new Set(RandomDraw.candidates(s));
    if (saved)
      return saved.items.every((q) => matching.has(q))
        ? {
            ...saved,
            label: DrawPicker.labelFor(s),
            s: {
              ...s,
              n: saved.items.length,
            },
          }
        : null;
    try {
      let raw = localStorage.getItem(key),
        z = JSON.parse(raw || localStorage.getItem(QuestionBank.setKey));
      if (Array.isArray(z?.items)) QuestionSources.preserveSet(z);
      if (
        !z ||
        !Array.isArray(z.items) ||
        !z.items.length ||
        new Set(z.items).size !== z.items.length ||
        !z.items.every((i) => Object.hasOwn(QuestionBank.byId, i)) ||
        !(Number.isInteger(z.at) && z.at >= 0 && z.at < z.items.length)
      )
        return null;
      let previous = z.items.map((i) => QuestionBank.byId[i]);
      if (!raw && (s.scope.zone || z.label !== DrawPicker.labelFor(s))) return null;
      let items = raw ? previous : previous.filter((q) => q.book === s.format);
      if (!items.length || items.some((q) => q.book !== s.format || !matching.has(q)))
        return null;
      let at = raw
        ? z.at
        : Math.min(
            items.length - 1,
            previous.slice(0, z.at).filter((q) => q.book === s.format).length,
          );
      let state = {
        ...s,
        n: items.length,
      };
      return {
        items,
        at,
        label: DrawPicker.labelFor(state),
        s: state,
      };
    } catch {
      return null;
    }
  }

  static trackSet(items) {
    DrawHistory.readDraws();
    let seen = new Set(items.map((q) => q.id));
    DrawHistory.recent = DrawHistory.recent
      .filter((id) => !seen.has(id))
      .concat([...seen])
      .slice(-QuestionBank.questions.length);
    try {
      localStorage.setItem(QuestionBank.recentKey, JSON.stringify(DrawHistory.recent));
    } catch {}
  }
}

/** 根据考点、题型、版本与数量选题，处理重复题和共同题干。 */
class RandomDraw {
  static scopeLabel(r, k = ViewState.course, u = Courses.currentUnit()) {
    return r
      ? (r.type === 's'
          ? Language.english
            ? 'Skill '
            : '技能 '
          : r.type === 'l'
            ? Language.english
              ? 'Objective '
              : '目标 '
            : '') +
          r.id +
          ' ' +
          r.cn
      : Courses.unitName(k, u) + ' ' + u.cn;
  }

  // 把知识地图的主题、目标或技能转换为可抽取的题目范围。
  static scopeFor(r = ViewState.selectedRow) {
    let k = r?.k || ViewState.course,
      u = r?.u || Courses.currentUnit();
    let ts = r?.type === 's' ? r.ts.map((t) => t.id) : r ? [(r.t || r).id] : null;
    let label = RandomDraw.scopeLabel(r, k, u);
    let selected =
      r?.type === 'l' &&
      (((Physics.isPhysicsBank(k) || k === 'csa') && Object.hasOwn(QuestionBank.loMatch, r.id)) ||
        k === 'geo' ||
        k === 'stats' ||
        k === 'csp' ||
        (k === 'bc' && Object.hasOwn(QuestionBank.loMatch, r.id)) ||
        (!Physics.isPhysicsBank(k) && k !== 'csa' && r.t.ls.length > 1))
        ? new Set(QuestionBank.loMatch[r.id] || [])
        : null;
    let qs =
      !QuestionBank.hasBank(k) || k !== QuestionBank.activeBank
        ? []
        : QuestionBank.questions.filter(
            (q) =>
              QuestionBank.isEligible(q) &&
              (ts
                ? q.topics.some((t) => ts.includes(t))
                : QuestionBank.inPracticeUnit(q, u.id)) &&
              (!selected || selected.has(q.id)),
          );
    return {
      k,
      r,
      u,
      ts,
      label,
      qs,
    };
  }

  static formatChoice = new Map();
  static amountChoice = new Map();
  static resumable = new Map();

  static basePickerScope() {
    return !ViewState.selectedRow && ViewState.page === 'catalog'
      ? CatalogFilters.catalogScope()
      : !ViewState.selectedRow && ViewState.page === 'practiceZone'
        ? PracticeGroups.zoneScope()
        : RandomDraw.scopeFor();
  }

  static scopeId(ctx) {
    return ctx.zone
      ? 'group.' + ctx.zone + '.' + ctx.zoneUnit + (ctx.catalogKey || '')
      : ctx.r?.key || 'unit.' + ctx.u.id;
  }

  static practiceKey(s) {
    return (
      QuestionBank.bankKey(s.scope.k) +
      '.practice.v3.' +
      (Calculus.calcRestricted()
        ? 'ab.'
        : Physics.edition() && Physics.edition() !== 'current'
          ? Physics.edition() + '.'
          : '') +
      RandomDraw.scopeId(s.scope) +
      '.' +
      s.range +
      '.' +
      s.format
    );
  }

  static baseRows(s) {
    const { scope, range } = s;
    if (!QuestionBank.hasBank(scope.k) || scope.k !== QuestionBank.activeBank) return [];
    const rows =
      scope.zone || scope.r ? scope.qs : range === 'all' ? QuestionBank.questions : scope.qs;
    return Calculus.calcRestricted() ||
      Physics.isPhysicsBank() ||
      QuestionSources.dualBank() ||
      ViewState.course === 'stats'
      ? rows.filter(QuestionBank.isEligible)
      : rows;
  }

  // 创建本次抽题的条件，实际选题在 pickSet 中完成。
  static createDraw(scope = RandomDraw.basePickerScope(), n, format) {
    let preference = scope.f || format || RandomDraw.formatChoice.get(RandomDraw.scopeId(scope));
    if (!scope.f && !format && (!preference || !scope.qs.some((q) => q.book === preference)))
      preference = ['M', 'F', 'E'].find((f) => scope.qs.some((q) => q.book === f)) || 'M';
    const s = {
      scope,
      range: 'here',
      source: '',
      format: preference,
      group: '',
      method: '',
      difficulty: '',
      ref: null,
      n,
    };
    if (n === undefined)
      s.n =
        scope.zone === 'catalog'
          ? Math.min(CatalogFilters.catalogState().qty, scope.qs.length)
          : RandomDraw.amountChoice.get(RandomDraw.practiceKey(s)) || 1;
    return s;
  }

  static candidates(s) {
    const { scope, source, format, group, method, difficulty, ref } = s;
    if (!Object.hasOwn(Labels.formats, format) || (scope.f && scope.f !== format)) return [];
    return RandomDraw.baseRows(s).filter(
      (q) =>
        q.book === format &&
        (!source || q.extra === (source === 'new')) &&
        (!ref || q.id !== ref.id) &&
        (!group || q.group === group) &&
        (!method || q.method === method) &&
        (!difficulty || q.difficulty === Number(difficulty)),
    );
  }

  static changingType(s, f) {
    if (!Object.hasOwn(Labels.formats, f) || s.scope.zone) return s;
    let next = {
      ...RandomDraw.createDraw(s.scope, undefined, f),
      range: s.range,
    };
    next.n = RandomDraw.amountChoice.get(RandomDraw.practiceKey(next)) || 1;
    RandomDraw.formatChoice.set(RandomDraw.scopeId(s.scope), f);
    return next;
  }

  static shuffled(rows) {
    let a = rows.slice();
    for (let i = a.length - 1; i > 0; i--) {
      let j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // 优先选近期没练过的题目，避免同一原题和它的拆分小问重复出现。
  static pickSet(pool, n, seen = DrawHistory.recent, avoid = []) {
    if (!Number.isInteger(n) || n < 1 || n > pool.length) return [];
    let prior = new Map(seen.map((v, i) => [v, i])),
      last = new Set(avoid);
    let fresh = pool.filter((q) => !prior.has(q.id) && !last.has(q.id));
    let sorted = pool
      .filter((q) => prior.has(q.id) && !last.has(q.id))
      .sort((a, b) => prior.get(a.id) - prior.get(b.id));
    const order = [
      ...RandomDraw.shuffled(fresh.filter((q) => q.extra)),
      ...RandomDraw.shuffled(fresh.filter((q) => !q.extra)),
      ...sorted,
      ...RandomDraw.shuffled(pool.filter((q) => last.has(q.id))),
    ];
    if (ViewState.course !== 'bc') return order.slice(0, n);
    // A whole problem and a separately indexed part can share a prompt.
    const family = {
        F151: 'F152',
        F156: 'F152',
        F161: 'F152',
        F007: 'F037',
      },
      seenFamilies = new Set(),
      pick = [],
      overlap = [];
    for (const q of order) {
      const k = family[q.id] || q.id;
      if (seenFamilies.has(k)) {
        overlap.push(q);
        continue;
      }
      seenFamilies.add(k);
      pick.push(q);
      if (pick.length === n) break;
    }
    return pick.concat(overlap).slice(0, n);
  }
}

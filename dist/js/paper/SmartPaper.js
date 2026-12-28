/** 组卷按各组配额追加，已选题与练习记录不参与改写。 */
class SmartPaper {
  static matches(q, { unit, kind, level }) {
    return (
      (!unit || QuestionBank.inPracticeUnit(q, +unit)) &&
      (!kind || CatalogFilters.catalogKind(q, kind)) &&
      (!level || q.difficulty === +level)
    );
  }

  static pool(rows, draft, plan) {
    const used = new Set(draft.ids.map(RandomDraw.family));
    if (plan.recent) {
      const cutoff = ReviewLog.statDay() - 6;
      for (const r of ProgressStore.data[ReviewLog.logField()] || [])
        if (ReviewLog.statDay(r.time) >= cutoff) used.add(RandomDraw.family(r.ref));
    }
    return rows.filter((q) => !used.has(RandomDraw.family(q.id)));
  }

  // 按题干分配。先满足选择少的组，再用增广路径挪出可替代的题，避免筛选交集导致误报。
  static allocate(groups) {
    const owner = new Map();
    const assigned = groups.map(() => new Map());
    function add(i, visited) {
      visited.add(i);
      for (const [key, q] of groups[i].pool) {
        if (owner.has(key)) continue;
        assigned[i].set(key, q);
        owner.set(key, i);
        return true;
      }
      for (const [key, q] of groups[i].pool) {
        const j = owner.get(key);
        if (visited.has(j) || !add(j, visited)) continue;
        assigned[j].delete(key);
        assigned[i].set(key, q);
        owner.set(key, i);
        return true;
      }
      return false;
    }
    const order = groups
      .map((_, i) => i)
      .sort((i, j) => groups[i].pool.size - groups[j].pool.size);
    for (const i of order) {
      // 直接分配未用过的题，再处理余下的交集冲突。
      for (const [key, q] of groups[i].pool) {
        if (owner.has(key)) continue;
        owner.set(key, i);
        assigned[i].set(key, q);
        if (assigned[i].size === groups[i].count) break;
      }
      while (assigned[i].size < groups[i].count)
        if (!add(i, new Set())) return { failed: i, available: assigned[i].size };
    }
    return { picked: assigned.flatMap((set) => [...set.values()]) };
  }

  static groups(plan, rows, draw = false) {
    let pool = SmartPaper.pool(rows, PaperSelection.current(), plan);
    if (draw) {
      pool = RandomDraw.shuffled(pool);
      if (plan.weak) {
        const weak = new Set();
        for (const topic of Courses.catalog[ViewState.course].ts) {
          const level = Levels.grade(topic).level;
          if (level != null && level <= 3) weak.add(topic.id);
        }
        const priority = (q) => q.topics.some((t) => weak.has(t));
        pool.sort((a, b) => Number(priority(b)) - Number(priority(a)));
      }
    }
    return plan.rules.map((rule) => {
      const available = new Map();
      for (const q of pool) {
        const key = RandomDraw.family(q.id);
        if (!available.has(key) && SmartPaper.matches(q, rule)) available.set(key, q);
      }
      return { count: Number(rule.count), pool: available };
    });
  }

  static row(rule, index, removable) {
    const en = Language.english;
    const prefix = en ? 'Group ' + (index + 1) : '第 ' + (index + 1) + ' 组';
    const select = (key, label, options) => {
      const items = options.map(([v, title]) => {
        const selected = String(v) === rule[key] ? ' selected' : '';
        return `<option value="${Dom.escape(v)}"${selected}>${Dom.escape(title)}</option>`;
      });
      return `<label>${label}<select aria-label="${prefix} ${label}"
        data-smart="${key}" data-row="${index}">${items.join('')}</select></label>`;
    };
    const csp = ViewState.course === 'csp';
    const units = Courses.catalog[ViewState.course].units.map((u) => [
      u.id, (csp ? '' : 'U') + u.id + ' ' + u.cn,
    ]);
    const any = ['', en ? 'Any' : '不限'];
    const quantity = en ? 'Count' : '题数';
    const remove = removable
      ? Dom.button(
          'pkSmartRemove',
          Dom.icon('close', 16),
          'smartDelete',
          index,
          (en ? 'Remove ' : '删除') + prefix,
        )
      : '';
    return `<div class="smartRow" role="group" aria-label="${prefix}">
      <div class="smartRowHead"><b>${prefix}</b><span id="smartLeft${index}"></span>
        ${remove}</div>
      ${select('unit', csp ? (en ? 'Big idea' : '大概念') : (en ? 'Unit' : '单元'), [any, ...units])}
      ${select('kind', en ? 'Type' : '题型', [any, ...Object.entries(CatalogFilters.courseKinds())])}
      ${select('level', en ? 'Difficulty' : '难度', [any, ...[1, 2, 3, 4, 5].map((n) => [n, n + ' / 5'])])}
      <label>${quantity}<input type="number" min="1" step="1" inputmode="numeric"
        data-smart="count" data-row="${index}" aria-describedby="smartLeft${index}"
        aria-label="${prefix} ${quantity}" value="${Dom.escape(rule.count)}"></label>
    </div>`;
  }

  static newRule(count = 1) {
    return { unit: '', kind: '', level: '', count: String(count) };
  }

  static open() {
    const st = PaperSelection.current();
    if (st.chosen || PaperSelection.paperRun) return;
    const en = Language.english;
    const rows = PaperFilters.filteredQuestions();
    if (!rows.length) return;
    const scope = JSON.stringify(st.filter);
    if (st.smart?.scope !== scope) {
      const count = PaperSelection.remaining(rows).length;
      st.smart = {
        scope,
        rules: [SmartPaper.newRule(Math.min(10, count) || 1)],
        weak: false,
        recent: false,
      };
    }
    const check = (key, title) =>
      `<label><input type="checkbox" data-smart="${key}" ${st.smart[key] ? 'checked' : ''}>${title}</label>`;
    Dialogs.modal(
      'pkSmart',
      en ? 'Smart test builder' : '智能组卷',
      `<p class="smartScope">${en
        ? `Choose from the ${rows.length} questions matching your filters. Keep all ${st.ids.length} picks and append each group in order without repeats.`
        : `从筛选后的 ${rows.length} 道题中抽取。保留已选 ${st.ids.length} 道，按组顺序追加，组间自动去重。`}</p>
      <div id="smartRows"></div>
      <div class="smartOptions">
        ${Dom.button('pkSmartAdd', en ? '+ Add group' : '＋ 添加一组', 'light')}
        ${check('weak', en ? 'Prefer L0–L3 topics' : '优先薄弱考点（L0–L3）')}
        ${check('recent', en ? 'Skip questions marked in the last 7 days' : '排除近 7 天标记过的题')}
      </div>
      <div class="smartFinish">
        <div id="smartTotal" role="status"></div>
        ${Dom.button('pkSmartApply', Dom.icon('stack', 17) + (en ? 'Add to test' : '生成并追加'), 'primary')}
      </div>`,
      'smartModal',
    );
    SmartPaper.renderRows();
  }

  static renderRows(focusIndex) {
    const { rules } = PaperSelection.current().smart;
    Dom.byId('smartRows').innerHTML = rules
      .map((r, i) => SmartPaper.row(r, i, rules.length > 1))
      .join('');
    SmartPaper.update();
    if (focusIndex !== undefined)
      document.querySelector(`[data-smart="unit"][data-row="${focusIndex}"]`)?.focus();
  }

  static edit(el) {
    const key = el.dataset?.smart;
    if (!key || ViewState.popup !== 'pkSmart') return;
    const plan = PaperSelection.current().smart;
    if (key === 'recent' || key === 'weak') plan[key] = el.checked;
    else if (['unit', 'kind', 'level', 'count'].includes(key)) plan.rules[+el.dataset.row][key] = el.value;
    SmartPaper.update();
  }

  static update(apply = false) {
    const st = PaperSelection.current();
    if (ViewState.popup !== 'pkSmart' || !st.smart || PaperSelection.paperRun) return;
    const en = Language.english;
    const groups = SmartPaper.groups(st.smart, PaperFilters.filteredQuestions(), apply);
    let error = '';
    let total = 0;
    for (const [i, { count, pool }] of groups.entries()) {
      const valid = Number.isInteger(count) && count > 0 && count <= pool.size;
      const next = Dom.byId('smartLeft' + i);
      next.textContent = en ? pool.size + ' available' : '可选 ' + pool.size + ' 道';
      next.classList.toggle('smartWarn', !valid);
      const input = document.querySelector(`[data-smart="count"][data-row="${i}"]`);
      input?.setAttribute('aria-invalid', String(!valid));
      input?.setAttribute('max', pool.size);
      if (!valid && !error) {
        if (!pool.size)
          error = en
            ? `No matches in group ${i + 1}. Change the filters.`
            : `第 ${i + 1} 组无可选题，请调整条件。`;
        else
          error = en
            ? `Group ${i + 1} needs a whole number from 1 to ${pool.size}.`
            : `第 ${i + 1} 组请输入 1 到 ${pool.size} 之间的整数。`;
      }
      total += count;
    }
    const result = !error ? SmartPaper.allocate(groups) : null;
    if (result?.failed !== undefined) {
      const { failed, available } = result;
      error = en
        ? `Filters overlap. Group ${failed + 1} has only ${available} left. Reduce the counts or broaden your filters.`
        : `各组条件重叠，第 ${failed + 1} 组去重后只剩 ${available} 道。请减少题数或放宽条件。`;
    }
    const msg = Dom.byId('smartTotal');
    msg.classList.toggle('smartWarn', !!error);
    msg.textContent = error || (en
      ? `Add ${total} · ${total + st.ids.length} total`
      : `追加 ${total} 道 · 全卷共 ${total + st.ids.length} 道`);
    const submit = document.querySelector('[data-act="pkSmartApply"]');
    if (submit) submit.disabled = !!error;
    if (!apply || error) return;
    const first = st.ids.length;
    st.ids.push(...result.picked.map((q) => q.id));
    PaperSelection.paperStore();
    Dialogs.dismiss();
    st.chosen = true;
    st.chosenOffset = Math.floor(first / PaperSelection.paperPageSize);
    PaperView.paperUpdate(true, true);
    Dom.notify(en ? `Added ${total} to your test.` : `已追加 ${total} 道题，可在下方一键换题。`);
  }

  static action(act, id) {
    const st = PaperSelection.current();
    if (PaperSelection.paperRun || st.chosen) return;
    if (act === 'pkSmart') return SmartPaper.open();
    if (ViewState.popup !== 'pkSmart' || !st.smart) return;
    const { rules } = st.smart;
    if (act === 'pkSmartApply') return SmartPaper.update(true);
    if (act === 'pkSmartAdd') {
      rules.push(SmartPaper.newRule());
      SmartPaper.renderRows(rules.length - 1);
    }
    if (act === 'pkSmartRemove' && rules.length > 1 && rules[+id]) {
      rules.splice(+id, 1);
      SmartPaper.renderRows(Math.min(+id, rules.length - 1));
    }
  }

  // 替换仅改变当前卷的一项。先找同难度，再允许上下一级；保留题型和至少一个考点。
  static swap(id) {
    const st = PaperSelection.current();
    const at = st.ids.indexOf(id);
    if (!st.chosen || at < 0 || PaperSelection.paperRun) return;
    const original = QuestionBank.byId[id];
    const used = new Set(st.ids.map(RandomDraw.family));
    const en = Language.english;
    const candidates = QuestionBank.questions.filter((q) =>
      !used.has(RandomDraw.family(q.id)) &&
      q.book === original.book &&
      Boolean(q.multiple) === Boolean(original.multiple) &&
      (!q.reference || original.reference) &&
      (ViewState.course !== 'bc' || Calculus.calcOnly(q) === Calculus.calcOnly(original)) &&
      Math.abs(q.difficulty - original.difficulty) <= 1 &&
      q.topics.some((t) => original.topics.includes(t))
    );
    if (!candidates.length) {
      Dom.notify(en
        ? 'No other same-type question on this topic within one difficulty level.'
        : '没有同考点、同题型且难度相差不超过一级的其他题。');
      return;
    }
    const last = st.lastSwap;
    const score = (q) =>
      4 * Math.abs(q.difficulty - original.difficulty) +
      Number(last?.to === id && last.from === q.id) * 2 +
      Number(q.topics[0] !== original.topics[0]);
    const next = RandomDraw.shuffled(candidates).sort((a, b) => score(a) - score(b))[0];
    st.ids[at] = next.id;
    st.lastSwap = { from: id, to: next.id };
    PaperSelection.paperStore();
    PaperView.paperUpdate();
    document.querySelector(`[data-act="pkSwap"][data-id="${next.id}"]`)?.focus({ preventScroll: true });
    Dom.notify(en
      ? `Replaced ${id} with ${next.id} · Difficulty ${next.difficulty}/5`
      : `${id} 已换为 ${next.id} · 难度 ${next.difficulty}/5`);
  }
}

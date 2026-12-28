/** 从课程、题目或组卷专属链接进入相应页面。 */
class Routes {
  static bankRoutes = new Map([
    ['#csa-bank', ['csa', 'M']],
    ['#csa-mcq', ['csa', 'M']],
    ['#csa-frq', ['csa', 'F']],
    ['#csa-new', ['csa', 'M']],
    ['#em-new', ['em', 'M']],
    ['#p1-bank', ['p1', 'M']],
    ['#p1-frq', ['p1', 'F']],
    ['#p1-lab', ['p1', 'E']],
    ['#p2-bank', ['p2', 'M']],
    ['#p2-frq', ['p2', 'F']],
    ['#p2-lab', ['p2', 'E']],
    ['#em-bank', ['em', 'M']],
    ['#em-frq', ['em', 'F']],
    ['#em-lab', ['em', 'E']],
    ['#mech-new', ['mech', 'M']],
    ['#mech-added', ['mech', 'M']],
    ['#mech-frq-added', ['mech', 'F']],
    ['#mech-lab-added', ['mech', 'E']],
    ['#mech-bank', ['mech', 'M']],
    ['#mech-frq', ['mech', 'F']],
    ['#mech-lab', ['mech', 'E']],
    ['#stats-bank', ['stats', 'M']],
    ['#stats-frq', ['stats', 'F']],
    ['#stats-lab', ['stats', 'E']],
    ['#bc-bank', ['bc', 'M']],
    ['#bc-frq', ['bc', 'F']],
    ['#csp-bank', ['csp', 'M']],
    ['#geo-bank', ['geo', 'M']],
    ['#geo-frq', ['geo', 'F']],
    ['#geo-samples', ['geo', 'P']],
  ]);
  static async openBankRoute(start = false) {
    const hash = typeof location === 'undefined' ? '' : location.hash;
    // A link to a specific paper can also restore the topic it came from.
    const match = /^#geo-(?:(\d+\.\d+)-)?([FMS]\d{2,3})$/i.exec(hash);
    const manual = /^#([a-z0-9]+)-paper$/.exec(hash);
    const cbRoute = /^#cb-(p1|p2|mech|em|stats|csp|csa|geo|bc)$/.exec(hash);
    const requested = match ? 'geo' : manual?.[1] || cbRoute?.[1] || Routes.bankRoutes.get(hash)?.[0];
    if (!QuestionBank.hasBank(requested || '') || !(await CoursePacks.navigate(requested))) return false;
    const q =
      match && QuestionBank.byCourse.geo.bank.find((row) => row.id === match[2].toUpperCase());
    if (manual) {
      if (!start) {
        Dialogs.dismiss();
        Dialogs.closeSheet();
      }
      ViewState.course = manual[1];
      ViewState.page = 'compose';
      ViewState.unitIndex = 0;
      ViewState.mapPage = 0;
      KnowledgeMap.focusedMap = false;
      try {
        history.replaceState(history.state, '', location.pathname + location.search);
      } catch {}
      Layout.render();
      window.scrollTo?.(0, 0);
      return true;
    }
    const route = cbRoute
      ? [cbRoute[1], 'F']
      : q
        ? ['geo', q.book === 'F' ? 'F' : q.web ? 'P' : 'M']
        : Routes.bankRoutes.get(hash);
    if (!route || !QuestionBank.hasBank(route[0])) return false;
    const [key, kind] = route;
    if (start) {
      ViewState.course = key;
      ViewState.unitIndex = 0;
    } else Layout.switchTo(key);
    ViewState.page = 'catalog';
    CatalogFilters.catalogPrefs.delete(key);
    if (QuestionSources.dualBank(key)) {
      Physics.editions.set(
        key,
        hash.endsWith('-added') ? 'added' : hash.endsWith('-new') ? 'modern' : '',
      );
      KnowledgeMap.topicSizes.clear();
    }
    const c = CatalogFilters.catalogState();
    c.kind = kind;
    if (cbRoute) c.cb = true;
    if (q && match[1] && q.topics.includes(match[1])) {
      c.topic = match[1];
      c.unit = Number(c.topic.split('.')[0]);
      ViewState.unitIndex = c.unit - 1;
    }
    try {
      history.replaceState(history.state, '', location.pathname + location.search);
    } catch {}
    Layout.render();
    if (q) {
      const scope = CatalogFilters.catalogScope(),
        items = c.topic ? scope.qs : [q],
        at = items.indexOf(q);
      if (at >= 0) {
        const s = RandomDraw.createDraw(scope, items.length, q.book);
        // Looking at an original via a link should not replace the last random draw.
        PracticeView.session = {
          s,
          items,
          at,
          label: DrawPicker.labelFor(s),
          preview: true,
        };
        PracticeView.render();
      }
    }
    return true;
  }

  // 页面启动时绑定一次事件。
  static listen() {
    window.addEventListener?.('hashchange', () => Routes.openBankRoute());
  }
}

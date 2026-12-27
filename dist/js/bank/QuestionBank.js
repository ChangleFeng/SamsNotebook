/** 按课程切换题库，维护题号查找表和当前练习状态。 */
class QuestionBank {
  static byCourse;

  static hasBank(k = ViewState.course) {
    return Object.hasOwn(QuestionBank.byCourse, k);
  }

  static canonicalRef(id) {
    return ViewState.course === 'em'
      ? QuestionSources.emAlias(id)
      : ViewState.course === 'bc'
        ? Calculus.calcAlias(id)
        : ViewState.course === 'mech'
          ? QuestionSources.mechAlias(id)
          : id;
  }

  static bankKey(k) {
    return k === 'mech' ? ProgressStore.storageKey : ProgressStore.storageKey + '.' + k;
  }

  static bankName() {
    const course = ViewState.course;
    const english = Language.english;
    if (Physics.isPhysicsBank()) return Courses.catalog[course].name.replace(/^AP /, '');
    switch (course) {
      case 'csa':
        return 'CSA';
      case 'csp':
        return 'CSP';
      case 'geo':
        return english ? 'Human Geography' : '人文地理';
      case 'bc':
        return english ? 'Calculus AB/BC' : '微积分 AB/BC';
      case 'stats':
        return english ? 'Statistics' : '统计';
      default:
        return english ? 'Mechanics' : '力学';
    }
  }

  static questions = [];
  static driveDocs = {};
  static loMatch = {};
  static activeBank = '';
  static byId = {};
  static extraCount = 0;
  static recentKey = '';
  static setKey = '';
  static specialData;
  static toughIds;
  static labIds;
  static setsByZone = {};

  // 一道题可以涉及多个单元，主单元用于默认归类。
  static primaryUnit(q) {
    return Number(QuestionBank.specialData.units[q.id] || q.topics[0]?.split('.')[0] || 0);
  }

  static inPracticeUnit(q, n) {
    return (
      QuestionBank.primaryUnit(q) === Number(n) || q.topics.some((t) => t.startsWith(n + '.'))
    );
  }

  // 切换学科时清空上一科的临时筛选，恢复本科的抽题记录。
  static selectCourse() {
    if (ViewState.course === QuestionBank.activeBank) return;
    QuestionBank.activeBank = ViewState.course;
    RandomDraw.formatChoice.clear();
    RandomDraw.amountChoice.clear();
    RandomDraw.resumable.clear();
    DrawHistory.recent = [];
    PracticeView.session = DrawPicker.selection = null;
    PracticeGroups.zone = ViewState.course === 'csa' ? 'frq' : 'hard';
    PracticeGroups.zoneUnit = 0;
    PracticeGroups.labType = 'E';
    const data = QuestionBank.byCourse[ViewState.course];
    QuestionBank.questions = data?.bank || [];
    QuestionBank.driveDocs = data?.driveDocs || {};
    QuestionBank.loMatch = data?.loMatch || {};
    QuestionBank.specialData = data?.special || {
      challenge: [],
      lab: [],
      units: {},
    };
    QuestionBank.toughIds = new Set(
      QuestionBank.questions.filter((q) => q.book === 'M' && q.difficulty >= 4).map((q) => q.id),
    );
    QuestionBank.labIds = new Set(QuestionBank.specialData.lab);
    QuestionBank.byId = Object.fromEntries(QuestionBank.questions.map((q) => [q.id, q]));
    QuestionBank.extraCount = QuestionBank.questions.filter((q) => q.extra).length;
    QuestionBank.recentKey = QuestionBank.bankKey(ViewState.course) + '.draws';
    QuestionBank.setKey = QuestionBank.bankKey(ViewState.course) + '.set.v2';
    if (data) DrawHistory.readDraws();
    PracticeGroups.buildPracticeGroups();
  }

  static isEligible(q) {
    return (!Calculus.calcRestricted() || !Calculus.calcOnly(q)) && Physics.editionMatches(q);
  }

  // 按课程编号整理题库，保留原题的稳定编号。
  static loadBanks() {
    QuestionBank.byCourse = {
      csa: App.data.csaBank,
      ...App.data.physicsBanks,
      mech: App.data,
      stats: App.data.statsBank,
      csp: App.data.cspBank,
      geo: App.data.geoBank,
      bc: App.data.bcBank,
    };
  }
}

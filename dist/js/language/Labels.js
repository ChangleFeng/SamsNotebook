/** 界面共用的中英文名称，启动和切换语言时统一更新。 */
class Labels {
  static refresh() {
    Labels.levels = [
      Language.english ? 'Not started' : '未接触',
      Language.english ? 'Looks familiar' : '能辨认',
      Language.english ? 'I can explain it' : '能解释',
      Language.english ? 'With help' : '提示下完成',
      Language.english ? 'On my own' : '独立完成',
      Language.english ? 'I can apply it' : '迁移与复测',
    ];
    Labels.rowTypes = {
      t: Language.english ? 'Topic' : '主题',
      s: Language.english ? 'Skill' : '学科技能',
      l: Language.english ? 'Learning goal' : '学习目标',
    };
    Labels.tabs = {
      map: ['map', Language.english ? 'Map' : '知识地图'],
      skills: ['grid', Language.english ? 'Skills' : '考纲技能'],
      overview: ['bars', Language.english ? 'Progress' : '掌握概览'],
      history: ['time', Language.english ? 'History' : '学习记录'],
    };
    Labels.ratingSources = {
      self: Language.english ? 'Set by you' : '自评',
      previous: Language.english ? 'Saved level' : '历史评级',
      reset: Language.english ? 'Rating cleared' : '改为待验证',
      inherit: Language.english ? 'Use your Mechanics level' : '恢复跟随力学',
    };
    Labels.formats = {
      M: Language.english ? 'MCQ' : '选择题 MCQ',
      get F() {
        return ViewState.course === 'csa'
          ? Language.english
            ? 'Java FRQ'
            : 'Java 编程 FRQ'
          : ViewState.course === 'bc'
            ? Language.english
              ? 'FRQ'
              : '解答题 FRQ'
            : ViewState.course === 'geo'
              ? Language.english
                ? 'Released FRQ'
                : '历年 FRQ'
              : ViewState.course === 'csp'
                ? Language.english
                  ? 'Create written response'
                  : 'Create 书面练习'
                : Language.english
                  ? 'Regular FRQ'
                  : '常规 FRQ';
      },
      E: Language.english ? 'Lab FRQ' : '实验 FRQ',
    };
    Labels.typeText = {
      M: 'MCQ',
      get F() {
        return ViewState.course === 'csa'
          ? Language.english
            ? 'Java FRQ'
            : 'Java 编程 FRQ'
          : ViewState.course === 'bc'
            ? 'FRQ'
            : ViewState.course === 'geo'
              ? Language.english
                ? 'Released FRQ'
                : '历年 FRQ'
              : ViewState.course === 'csp'
                ? 'Create'
                : Language.english
                  ? 'Regular FRQ'
                  : '常规 FRQ';
      },
      E: Language.english ? 'Lab FRQ' : '实验 FRQ',
    };
    Labels.statLabels = [
      Language.english ? 'Need practice' : '还不会',
      Language.english ? 'Guessed or got help' : '猜对 / 有提示',
      Language.english ? 'On my own' : '独立完成',
    ];
    Labels.catalogTypes = {
      M: Language.english ? 'MCQ' : '选择题 MCQ',
      F: Language.english ? 'Regular FRQ' : '常规 FRQ',
      E: Language.english ? 'Lab FRQ' : '实验 FRQ',
      H: Language.english ? 'Harder MCQs' : '综合难题 MCQ',
      L: Language.english ? 'Lab MCQ' : '实验 MCQ',
    };
    Labels.cspKinds = {
      M: Language.english ? 'All MCQs' : '全部 MCQ',
      S: Language.english ? 'Choose one' : '单选题',
      D: Language.english ? 'Select two' : '双选题',
      F: Language.english ? 'Create response' : 'Create 作答',
      L: Language.english ? 'Based on a passage or chart' : '材料题',
      H: Language.english ? 'Harder questions' : '综合难题',
    };
    Labels.geoKinds = {
      M: Language.english ? 'Practice MCQs' : '题库 MCQ',
      F: Language.english ? 'Released FRQ' : '历年 FRQ',
      P: Language.english ? 'CB sample MCQs' : 'CB 样题 MCQ',
      L: Language.english ? 'Maps, charts & texts' : '图表与材料',
      H: Language.english ? 'Harder MCQs' : '综合难题 MCQ',
    };
    Labels.calcKinds = {
      M: Language.english ? 'MCQ' : '选择题 MCQ',
      F: Language.english ? 'FRQ' : '解答题 FRQ',
      H: Language.english ? 'Harder MCQs' : '综合难题 MCQ',
    };
    Labels.readLabels = {
      stem: Language.english ? 'Long question or passage' : '题干或材料较长',
      choices: Language.english ? 'Long answer choices' : '选项较长',
      both: Language.english ? 'Long question and answer choices' : '题干和选项都较长',
      all: Language.english ? 'Lots to read' : '整题阅读量较大',
      visual: Language.english ? 'Long passage, chart or code' : '含较长的图文或代码',
    };
    Labels.difficultyLevels = [
      Language.english
        ? 'Recognize a concept or read a fact directly'
        : '识别一个概念，或直接读取信息',
      Language.english
        ? 'Use one rule or a familiar method'
        : '在情境中应用一条基本规律或常规方法',
      Language.english
        ? 'Connect a few steps or switch between a graph, a formula and a written problem'
        : '衔接多个步骤，或在图表、公式和情境之间转换',
      Language.english
        ? 'Choose a model, use several conditions and check your answer'
        : '选择合适的模型，综合多项约束并检验结论',
      Language.english
        ? 'Work through several stages, combine models or design a solution and explain why it works'
        : '跨阶段推导、综合建模或设计并论证复杂方案',
    ];
    Labels.rateScale = Language.english
      ? 'We use the percentage of students who got the answer right. Level 1 is 80% or more, level 2 is 65% ' +
        'to under 80%, level 3 is 50% to under 65%, level 4 is 35% to under 50%, and level 5 is below 35%.'
      : '按原卷答对率分档，80% 及以上为 1 级，65% 至不足 80% 为 2 级，50% 至不足 65% 为 3 级，35% 至不足 50% 为 4 级，低于 35% 为 5 级。';
  }

  static levels;
  static rowTypes;
  static tabs;
  static ratingSources;
  static formats;
  static typeText;
  static statLabels;
  static catalogTypes;
  static cspKinds;
  static geoKinds;
  static calcKinds;
  static readLabels;
  static difficultyLevels;
  static rateScale;
}

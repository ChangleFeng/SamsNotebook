/** 向支持的浏览器提供当前考点和随机抽题操作。 */
class BrowserTools {
  static register() {
    let ctx = document.modelContext;
    if (!ctx?.registerTool) return;
    let controller = new AbortController();
    function register(name, description, properties, required, fn) {
      try {
        Promise.resolve(
          ctx.registerTool(
            {
              name,
              description,
              inputSchema: {
                type: 'object',
                properties,
                required,
                additionalProperties: false,
              },
              async execute(input) {
                return {
                  content: [
                    {
                      type: 'text',
                      text: JSON.stringify(fn(input)),
                    },
                  ],
                };
              },
            },
            {
              signal: controller.signal,
            },
          ),
        ).catch(() => {});
      } catch {}
    }
    register(
      'atlas_current',
      Language.english
        ? 'View the current course, selected learning goal and level in Sam’s Notebook. This excludes private notes.'
        : '查看 Sam’s Notebook 当前课程、选中的学习目标和掌握等级。不会返回私人笔记。',
      {},
      [],
      () => {
        let short = (r) => ({
          key: r.key,
          title: r.cn,
          grade: Levels.ratingText(r),
        });
        return {
          course: Courses.catalog[ViewState.course].name,
          unit: Courses.currentUnit().cn,
          selection: ViewState.selectedRow ? short(ViewState.selectedRow) : null,
          items: (ViewState.selectedRow?.type === 't'
            ? ViewState.selectedRow.ls
            : ViewState.page === 'skills'
              ? Courses.catalog[ViewState.course].ss
              : Courses.currentUnit().topics
          ).map(short),
        };
      },
    );
    register(
      'atlas_draw',
      Language.english
        ? 'Show original questions from the current topic or practice set in Sam’s Notebook. Choose MCQ, written or lab ' +
            'FRQ. Respect the AB-only filter in Calculus.'
        : '只在 Sam’s Notebook 显示所选考点或专项的原题，选择 MCQ、书面题或实验 FRQ。微积分遵守页面「只抽 AB」设置。',
      {
        count: {
          type: 'integer',
          minimum: 1,
        },
        key: {
          type: 'string',
        },
        format: {
          type: 'string',
          enum: ['MCQ', 'FRQ', 'LAB_FRQ'],
        },
      },
      ['count'],
      (v) => {
        if (
          !QuestionBank.hasBank() ||
          (!ViewState.selectedRow &&
            ViewState.page !== 'practiceZone' &&
            ViewState.page !== 'catalog') ||
          ViewState.popup ||
          (v.key && v.key !== ViewState.selectedRow?.key)
        )
          return {
            error: Language.english
              ? 'Open a question bank, topic or practice set first.'
              : '请先进入题库、考点或专项。',
          };
        let scope = RandomDraw.basePickerScope(),
          format = {
            MCQ: 'M',
            FRQ: 'F',
            LAB_FRQ: 'E',
          }[v.format];
        if (v.format && (!format || (scope.f && scope.f !== format)))
          return {
            error: Language.english
              ? 'Choose a question type from this set.'
              : '请选择相应的专项题型。',
          };
        let s = RandomDraw.createDraw(scope, v.count, format),
          n = RandomDraw.candidates(s).length;
        if (!DrawPicker.sizeOK(v.count, n))
          return {
            error: DrawPicker.limitMsg(n),
          };
        return {
          scope: scope.label,
          format: DrawPicker.scopeTitle(s),
          shown: PracticeView.beginPractice(s),
        };
      },
    );
    window.addEventListener('pagehide', (e) => {
      if (!e.persisted) controller.abort();
    });
  }
}

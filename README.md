# Sam’s Notebook 网站源码

从 [App.js](dist/js/core/App.js) 看启动过程，或直接用 VS Code 的 `⌘P` 输入文件名。每个功能类放在同名的 `.js` 文件里。样式放在 [styles](dist/styles)，页面入口 [index.html](dist/index.html) 只负责页面容器和加载顺序。

## 第一次改代码

打开 `Open-StudyAtlas.command`，在 VS Code 中打开 `index.html`，点右下角的 **Go Live**。打开 [Language.js](dist/js/language/Language.js)，在 `languageButton()` 里找到 `'EN'`。把它改成 `'English'` 并保存，中文页面右上角的按钮就会变长。用 `⌘Z` 撤销并保存即可还原。

按住 `⌘` 点击方法名可以跳到定义。比如点击切换语言时，[Actions.js](dist/js/core/Actions.js) 调用 `Language.changeLanguage()`，更新 [Labels.js](dist/js/language/Labels.js) 的中英文文字，再由 [Layout.js](dist/js/ui/Layout.js) 重画页面。所有功能共用同一批课程和题目，不必为两种语言各写一遍。

## 按功能找文件

| 要改什么 | 从这里开始 | 主要方法或样式 |
| --- | --- | --- |
| 主页面和导航 | [Layout.js](dist/js/ui/Layout.js) · [Navigation.js](dist/js/ui/Navigation.js) | `pageContent()` · `topLine()` |
| 中英文按钮 | [Language.js](dist/js/language/Language.js) · [language.css](dist/styles/language.css) | `changeLanguage()` · `.languageBtn` |
| 学科主题色、手绘插画 | [CourseTheme.js](dist/js/art/CourseTheme.js) · [theme.css](dist/styles/theme.css) · [StickFigures.js](dist/js/art/StickFigures.js) | `applyCourseTheme()` |
| 知识地图、考点详情 | [KnowledgeMap.js](dist/js/map/KnowledgeMap.js) · [TopicDetails.js](dist/js/map/TopicDetails.js) | `render()` · `open()` |
| 自评、学习进度、备份 | [Levels.js](dist/js/progress/Levels.js) · [ProgressStore.js](dist/js/progress/ProgressStore.js) · [Backup.js](dist/js/progress/Backup.js) | `rate()` · `save()` |
| 学案、复测和错题计划 | [StudyGuides.js](dist/js/study/StudyGuides.js) · [ReviewPlan.js](dist/js/study/ReviewPlan.js) | `guidePanel()` · `showPlan()` |
| 题库筛选、难度 | [CatalogFilters.js](dist/js/bank/CatalogFilters.js) · [Difficulty.js](dist/js/bank/Difficulty.js) | `catalogScope()` · `difficultyCompare()` |
| 真题来源、长题干 | [ReleasedExams.js](dist/js/bank/ReleasedExams.js) · [LongQuestions.js](dist/js/bank/LongQuestions.js) | `cbBadge()` · `longReason()` |
| 随机抽题和避免重复 | [RandomDraw.js](dist/js/practice/RandomDraw.js) · [DrawHistory.js](dist/js/practice/DrawHistory.js) | `createDraw()` · `pickSet()` |
| 原题展示和答案解析 | [PracticeView.js](dist/js/practice/PracticeView.js) · [Answers.js](dist/js/practice/Answers.js) | `render()` · `renderAnswer()` |
| 组卷、筛选和勾选 | [PaperView.js](dist/js/paper/PaperView.js) · [PaperFilters.js](dist/js/paper/PaperFilters.js) · [PaperSelection.js](dist/js/paper/PaperSelection.js) | `render()` · `filteredQuestions()` · `toggle()` |
| PDF 生成和间距 | [PdfExport.js](dist/js/pdf/PdfExport.js) · [PdfLayout.js](dist/js/pdf/PdfLayout.js) | `exportPickedPaper()` · `create()` |
| 各科特殊逻辑 | [subjects](dist/js/subjects) | 微积分 AB 和 BC 筛选、统计学案、人文地理历年题等 |
| 题目、答案、课程、翻译数据 | [题库维护说明](tools/README.md) | 用工具展开为可编辑的 JSON |

## 开发和验证

- 使用浏览器原生 JavaScript 类和 `defer` 脚本，无需打包或安装依赖。新功能放进对应目录，在首页加入同类的脚本标签，保持 `App.js` 最后加载。
- `dist/assets` 存放原卷截图和讲义。平时折叠它即可。大量压缩数据集中在 `dist/data/atlas-data.js`，请使用数据工具读写。
- 在 `website` 目录运行下列命令。若终端当前在 `website/dist`，先执行 `cd ..`。测试在内存里创建模拟进度，不会改变你的正式学习记录。

```sh
node tools/smoke-test.mjs
node tools/atlas-data.mjs check
```

本地预览与正式网站的学习记录由浏览器按网址分别保存。需要迁移时，在原站的「学习记录」中备份，再从新站导入。发布时使用 `dist` 整个目录，保持原来的题图相对路径。

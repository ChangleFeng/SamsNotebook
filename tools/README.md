# 查看和编辑课程数据

改按钮、地图、抽题规则、组卷和 PDF 排版时，直接编辑网页的 JS 或 CSS 即可。只有想看题库数据、课程文字、答案或翻译时，才需要这个工具。

## 先打开终端

用 `Open-StudyAtlas.command` 打开 VS Code，再新建终端。下面的命令都在 `website` 目录执行。如果终端当前在 `website/dist`，先运行 `cd ..`。使用项目自带的 Node.js，无需安装任何依赖。

## 检查并展开数据

```sh
node tools/atlas-data.mjs check
node tools/atlas-data.mjs unpack ../AtlasData
```

第一条命令检查解包、回包、题号与答案对应关系，以及每条资源路径是否指向非空文件。第二条命令会在 `website` 旁边新建 `AtlasData`。如果已有同名文件夹，换一个新名字即可。

| 要找的内容 | 展开后的路径 |
| --- | --- |
| AP 统计课程和单元 | `subjects/stats/course.json` |
| AP 统计题目分类、难度及题号 | `subjects/stats/bank.json` |
| AP 统计答案及解析 | `subjects/stats/answers.json` |
| 题图及 PDF 的路径 | `shared/assetPaths.json` |
| 英文翻译 | `shared/english.json` |

课程代号与网站一致，`mech` 为物理 C 力学，`em` 为物理 C 电磁学，`p1` 和 `p2` 为物理 1 和 2，`bc` 为微积分 AB/BC，`geo` 为人文地理，`stats` 为统计，`csa` 和 `csp` 为两门计算机课，`cyber` 为网络安全。网络安全只有课程资料。题图和 PDF 本体保留在 `website/dist/assets`，不会复制到展开目录。

## 编辑后生成候选归档

```sh
node tools/atlas-data.mjs pack ../AtlasData ../atlas-data-review.js
```

保留原目录结构、题号、课程编号和资源映射。打包时使用当前归档确定文件清单。请在同一版本上完成解包和打包，不要混用不同版本的 JSON。检查通过后才会写入指定的新文件，已有文件不会被覆盖。

网站继续读取 `dist/data/atlas-data.js`。编辑展开的 JSON 或生成候选文件不会自动更改网页。要试用时，先保存原归档的备份，再将候选文件作为 `dist/data/atlas-data.js` 放到本地测试副本中，用 Live Server 检查涉及的页面。结构和路径检查无法判断题目答案或难度是否正确。

展开的数据含个人题库和原题来源，请保存在本地并避免放入公开的网页目录。

## 按学科加载与离线缓存

`dist/data/atlas-data.js` 是维护用的全量数据。更新这个文件后运行以下命令，生成并核对网页实际加载的公共索引 `dist/data/atlas-core.js` 和 `dist/data/banks/` 内的独立学科包。

```sh
node tools/build-courses.mjs
node tools/build-courses.mjs --check
node tools/smoke-test.mjs
```

公共索引包含每门课的题号与考点关系，未下载的学科也能校验旧备份。公开部署时请从删去私人链接的源数据重新生成分包，避免混用不同发布环境的数据文件。

离线学习依赖 HTTPS 或 localhost 下的 Service Worker 和 Cache Storage。使用左侧「离线学习」保存整门课或该科最近一份试卷。暂停后继续保存时会复用已有题图。浏览器有可能回收离线缓存，外部评分链接仍需联网。用「进度管理」单独备份笔记与复习记录。

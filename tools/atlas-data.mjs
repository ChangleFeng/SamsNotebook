// 只使用 Node 标准库。平时改网页功能不需要运行本工具。
import { strict as assert } from 'node:assert';
import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync, gunzipSync } from 'node:zlib';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const currentFile = join(dist, 'data', 'atlas-data.js');
const usage = [
  'node tools/atlas-data.mjs check',
  'node tools/atlas-data.mjs unpack <新目录>',
  'node tools/atlas-data.mjs pack <已解包目录> <新文件.js>',
].join('\n');

function decode(source) {
  // 仅提取压缩包，不执行输入脚本。
  const match = source.match(/const atlasArchive\s*=\s*`([a-zA-Z0-9+/=\s]+)`;\s*$/);
  assert(match, '找不到 atlasArchive 数据');
  return JSON.parse(gunzipSync(Buffer.from(match[1], 'base64')).toString('utf8'));
}

function encode(json) {
  const packed = gzipSync(json, { level: 9 }).toString('base64');
  return [
    '// 课程、题库和答案的压缩数据。阅读或编辑时请先使用 tools/atlas-data.mjs 解包。',
    'const atlasArchive = `',
    ...packed.match(/.{1,96}/g),
    '`;',
    '',
  ].join('\n');
}

function bankFor(data, id) {
  // 最早的力学题库在根节点，三个物理题库共用 physicsBanks。
  if (id === 'mech') return data;
  return data.physicsBanks[id] ?? data[id + 'Bank'];
}

// 用同一套路径读写 JSON。直接按当前版本的字段确定目录结构，保留原始键顺序。
function visit(data, exchange) {
  const section = (obj, key, folder) => {
    obj[key] = exchange(folder + '/' + key + '.json', obj[key]);
  };
  const nested = new Set(['courses', 'answers', 'physicsBanks']);
  const originalOrder = Object.keys(data.answers);
  const answers = new Map();

  for (const id of Object.keys(data.courses)) {
    assert(/^[a-z0-9]+$/.test(id), '无效的课程编号');
    const folder = 'subjects/' + id;
    data.courses[id] = exchange(folder + '/course.json', data.courses[id]);
    const bank = bankFor(data, id);
    if (!bank) continue;

    if (bank === data) {
      for (const key of ['bank', 'special', 'loMatch', 'driveDocs', 'volumes']) {
        section(data, key, folder);
        nested.add(key);
      }
    } else {
      for (const key of Object.keys(bank)) section(bank, key, folder);
      nested.add(id + 'Bank');
    }

    const prefix = id + '-';
    const ids = originalOrder.filter(key => key.startsWith(prefix));
    const original = Object.fromEntries(ids.map(key => [key, data.answers[key]]));
    const updated = exchange(folder + '/answers.json', original);
    for (const [key, value] of Object.entries(updated)) {
      assert(key.startsWith(prefix), folder + '/answers.json 中的编号不匹配 ' + key);
      answers.set(key, value);
    }
  }

  for (const key of originalOrder) {
    assert(answers.has(key), '缺少原始答案 ' + key);
    data.answers[key] = answers.get(key);
  }
  for (const [key, value] of answers) data.answers[key] = value;

  const extras = {
    statExamples: 'stats',
    statQuick: 'stats',
    lessonIndex: 'stats',
    mechAliases: 'mech',
    emAliases: 'em',
  };
  for (const key of Object.keys(data)) {
    if (!nested.has(key)) {
      const folder = extras[key] ? 'subjects/' + extras[key] : 'shared';
      section(data, key, folder);
    }
  }
}

function verify(data) {
  let questions = 0;
  for (const [id, course] of Object.entries(data.courses)) {
    assert(Array.isArray(course.units) && Array.isArray(course.skills), '课程字段不完整 ' + id);
    const group = bankFor(data, id);
    if (!group) continue;
    assert(Array.isArray(group.bank), '题库应为数组 ' + id);
    const seen = new Set();
    for (const question of group.bank) {
      const key = id + '-' + question.id;
      assert(question.id && !seen.has(key), '题号缺失或重复 ' + key);
      assert(Object.hasOwn(data.answers, key), '缺少答案记录 ' + key);
      seen.add(key);
    }
    questions += seen.size;
  }

  const files = new Set();
  for (const [key, paths] of Object.entries(data.assetPaths)) {
    assert(Array.isArray(paths) && paths.length, '资源列表为空 ' + key);
    for (const path of paths) {
      assert(typeof path === 'string' && /^assets\/[0-9a-f]{2}\/[a-zA-Z0-9_.-]+\.(?:webp|pdf)$/.test(path),
        '不支持的资源路径 ' + key);
      if (files.has(path)) continue;
      const info = statSync(join(dist, path), { throwIfNoEntry: false });
      assert(info?.isFile() && info.size > 0, '资源文件缺失或为空 ' + path);
      files.add(path);
    }
  }
  console.log(Object.keys(data.courses).length, '门课，', questions, '道题，', files.size, '份独立资源。');
}

function main([command, input, output, extra]) {
  if (command === '--help' || !command) return console.log(usage);
  const source = readFileSync(currentFile, 'utf8');
  const data = decode(source);

  if (command === 'check' && !input) {
    const original = JSON.stringify(data);
    const files = new Map();
    visit(data, (key, value) => {
      assert(!files.has(key), '路径重复 ' + key);
      files.set(key, JSON.stringify(value));
      return value;
    });
    visit(data, key => JSON.parse(files.get(key)));
    assert(JSON.stringify(data) === original, '解包后数据不一致');
    assert.deepEqual(decode(encode(original)), data);
    verify(data);
    console.log(files.size, '份 JSON 可无损还原。');
    return;
  }

  if (command === 'unpack' && input && !output) {
    const root = resolve(input);
    mkdirSync(root); // 已有目录直接报错，避免混入上一版文件。
    visit(data, (key, value) => {
      const file = join(root, key);
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, JSON.stringify(value, null, 2) + '\n', { flag: 'wx' });
      return value;
    });
    console.log('已解包到', root);
    return;
  }

  if (command === 'pack' && input && output && !extra) {
    const original = JSON.stringify(data);
    const oldAssetKeys = Object.keys(data.assetPaths);
    const root = resolve(input);
    const target = resolve(output);
    assert(target.endsWith('.js') && target !== currentFile, '请指定新的 .js 文件，不能覆盖原归档');
    visit(data, key => {
      const file = join(root, key);
      try {
        return JSON.parse(readFileSync(file, 'utf8'));
      } catch (error) {
        throw new Error(relative(root, file) + ' 读取失败。' + error.message);
      }
    });
    for (const key of oldAssetKeys) {
      assert(Object.hasOwn(data.assetPaths, key), '缺少资源映射 ' + key);
    }
    verify(data);
    const json = JSON.stringify(data);
    const result = json === original ? source : encode(json);
    assert.deepEqual(decode(result), data);
    writeFileSync(target, result, { flag: 'wx' });
    console.log('已生成', target);
    return;
  }

  throw new Error(usage);
}

try {
  main(process.argv.slice(2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}

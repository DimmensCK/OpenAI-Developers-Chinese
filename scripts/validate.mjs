import { strict as assert } from 'node:assert';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, extname, isAbsolute, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));

// These reader files come from the verified V8.2 offline release manifest.
const sha256s = {
  '开始学习.cmd': '55a70d5650a786d02d471b9b1ea5f9a85924a504cf950b1e11d6b4e4550c5600',
  '网站文件/app.css': '3359365b0508ee0bfb2a4b46b9172c8771a0383224697bdd44c073e99cb839e6',
  '网站文件/app.js': '9c1b0005057fdabee28b99ff0f26225040dad7e6a37bcc054b3cbebd02584ac9',
  '网站文件/index.html': '875554630a319f2f32b4a3f5718c8dec122fa766d20b44490deb10bcf9508630',
  '网站文件/README.md': 'b8d22f550d5e29c22f11fd682a81de6c899c541fbf828e1237503f0a5a4a9447',
  '网站文件/server.cs': 'dd06e470811553bca5e02e2bd613f9dab82f0814af47706ad885846a0090f856',
  '网站文件/启动.ps1': '87a0b1044c3a165c97ac3c5a5d516587947e846ee7ed2086a2ba95b2b5adc527',
  '网站文件/导出网页版.ps1': '727ef3abd4b503e74b6c826be373baff70c49c772ed1d37e11f2bf08a98fa824',
};

for (const [path, expected] of Object.entries(sha256s)) {
  const actual = createHash('sha256').update(readFileSync(resolve(root, path))).digest('hex');
  assert.equal(actual, expected, 'V8.2 source checksum mismatch for ' + path);
}

const readerFiles = Object.keys(sha256s)
  .filter((path) => path.startsWith('网站文件/'))
  .map((path) => path.slice('网站文件/'.length));
assert.deepEqual(
  readdirSync(resolve(root, '网站文件')).sort(),
  readerFiles.sort(),
  'The source checkout must contain the verified reader. The corpus is distributed in the Windows release archive.',
);

const documents = new Map();

function loadMarkdown(folder) {
  for (const item of readdirSync(folder, { withFileTypes: true })) {
    if (item.name === '.git' || item.name === 'node_modules') continue;
    const path = resolve(folder, item.name);
    assert(!item.isSymbolicLink(), 'Unexpected symbolic link: ' + relative(root, path));
    if (item.isDirectory()) {
      loadMarkdown(path);
    } else if (item.isFile() && extname(item.name) === '.md') {
      const text = readFileSync(path, 'utf8').replace(/^[ \t]*(?:```|~~~)[^\r\n]*\r?\n[\s\S]*?^[ \t]*(?:```|~~~)[ \t]*$/gm, '');
      documents.set(path, text);
    }
  }
}

loadMarkdown(root);
for (const path of ['README.md', 'README.en.md', 'CONTRIBUTING.md', 'docs/SOURCES.md', 'docs/USAGE.md']) {
  assert(documents.has(resolve(root, path)), 'Missing public guide: ' + path);
}

function hasAnchor(text, fragment) {
  for (const match of text.matchAll(/\b(?:name|id)=["']([^"']+)["']/g)) {
    if (match[1] === fragment) return true;
  }
  for (const match of text.matchAll(/^#{1,6}[ \t]+(.+?)\s*$/gm)) {
    const slug = match[1].toLowerCase().replace(/[^\p{L}\p{M}\p{N}_ -]/gu, '').replace(/ /g, '-');
    if (slug === fragment) return true;
  }
  return false;
}

let localLinks = 0;
for (const [path, text] of documents) {
  const markdown = Array.from(text.matchAll(/\]\(\s*(?:<([^>\r\n]+)>|([^\s)]+))/g), (match) => match[1] ?? match[2]);
  const html = Array.from(text.matchAll(/\b(?:href|src)\s*=\s*["']([^"']+)["']/g), (match) => match[1]);
  for (const link of [...markdown, ...html]) {
    if (/^(?:https?:|mailto:|\/\/)/i.test(link)) continue;
    const source = relative(root, path);
    const hash = link.indexOf('#');
    const target = decodeURIComponent((hash < 0 ? link : link.slice(0, hash)).split('?')[0]);
    const fragment = hash < 0 ? '' : decodeURIComponent(link.slice(hash + 1));
    const asset = target ? resolve(dirname(path), target) : path;
    const location = relative(root, asset);
    assert(
      !isAbsolute(location) && location !== '..' && !location.startsWith('..' + sep),
      source + ' links outside the repository: ' + link,
    );
    const stat = statSync(asset, { throwIfNoEntry: false });
    assert(stat, source + ' references a missing file: ' + link);
    if (fragment && documents.has(asset)) {
      assert(hasAnchor(documents.get(asset), fragment), source + ' references a missing Markdown anchor: ' + link);
    }
    localLinks += 1;
  }
}

console.log('PASS: ' + Object.keys(sha256s).length + ' reader checksums, ' + documents.size + ' Markdown files, ' + localLinks + ' local links and assets.');
console.log('Scope: source repository only. The Windows release archive and its learning corpus are separate assets.');

// Recheck both guides visually before updating these approved screenshot digests.
const approvedScreenshots = new Map([
  ['desktop-home-compact.png', '2c0109ef0567eb036aa9d3cbf2bb0fd8d95ded27e723d3ec2dbd7fe3c0b4675d'],
  ['desktop-docs.png', '210c0247ba04184f01ec848c65f021ac2f877b4645a2370f62e754d3b9abd660'],
  ['desktop-search.png', '5efe22cf5ff84cb83d9be0b234799dafab51f11790609386c1fad557a15fc493'],
  ['desktop-reading.png', 'de9a8ab293b8693a21f02eadb5fbe22f4373b3b567f6b01558f3ba0b7d347ada'],
  ['desktop-source.png', 'fc6036b98f78ea1b4bc7749104889b52ece7c79d2d397852055503c62adc46fa'],
  ['desktop-glossary.png', 'de695383957ea773451689dea8b43f84878c336b611f21d63feea77e8060d739'],
  ['desktop-progress.png', 'e3f03c5243d22a878079d02a78caf2ca0066707d46981fd97e7d86f588f81956'],
  ['desktop-home-light-compact.png', 'e5397b61f00524eebeecac690ce7375e9e00fd853c34185abc523fb4cf9c0780'],
  ['mobile-reading-light.png', '26a6e6754ab1413171c920a960258962edcf8ec1ac19784ff42c7fa616b71ac9'],
  ['mobile-directory.png', '3c421f003d7e898c77ff20897394f8a352ef542574fb7ca95f8899a8f73961b7'],
  ['mobile-glossary.png', 'bc54ea770e67a195ac5b09a82825aaecd1bd2fde1c293afbab7cc3f2e8eccb39'],
  ['desktop-offline-light.png', '931e22d62e1aca0b27b8e76ad671c4e07fa0445ffdbbe5b34e3356b76837c1a5'],
]);
const mobileFiles = ['mobile-reading-light.png', 'mobile-directory.png', 'mobile-glossary.png'];
const pngSignature = Buffer.from('89504e470d0a1a0a', 'hex');
const sizes = new Map();

for (const [name, expectedDigest] of approvedScreenshots) {
  const asset = 'docs/' + name;
  const bytes = readFileSync(resolve(root, asset));
  assert(bytes.length >= 24 && bytes.subarray(0, 8).equals(pngSignature)
    && bytes.toString('ascii', 12, 16) === 'IHDR', 'Expected a PNG image at ' + asset);
  const digest = createHash('sha256').update(bytes).digest('hex');
  assert.equal(digest, expectedDigest, 'Screenshot changed without visual review: ' + asset);
  sizes.set(name, [bytes.readUInt32BE(16), bytes.readUInt32BE(20)]);
}

const [phoneWidth, phoneHeight] = sizes.get(mobileFiles[0]);
assert(phoneHeight >= 2 * phoneWidth, 'The mobile gallery must use tall portrait captures.');
for (const [name, [width, height]] of sizes) {
  if (mobileFiles.includes(name)) {
    assert.deepEqual([width, height], [phoneWidth, phoneHeight], 'Mismatched mobile gallery capture: ' + name);
  } else {
    assert(width >= 900 && width > height, 'Expected a wide desktop capture at docs/' + name);
  }
}

for (const name of ['README.md', 'README.en.md']) {
  const guide = documents.get(resolve(root, name));
  const screenshots = [...guide.matchAll(/<img\b[^>]*\bsrc\s*=\s*["']docs\/([^"']+)["']/gi)]
    .map((match) => match[1]);
  assert.deepEqual(screenshots, [...approvedScreenshots.keys()], name + ' screenshot list or order differs from the reviewed guide.');
}
console.log('PASS: ' + approvedScreenshots.size + ' reviewed screenshots in the same order in both guides, including '
  + mobileFiles.length + ' matching ' + phoneWidth + '×' + phoneHeight + ' mobile captures.');

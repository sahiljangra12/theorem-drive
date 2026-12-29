// TEST 25. Refuses to continue unless every push address is this repository, and no CNAME file exists.
import { execSync } from 'node:child_process'; import { existsSync } from 'node:fs';
const want = /^https:\/\/([^@/]+@)?github\.com\/sahiljangra12\/theorem-drive(\.git)?$/;
const urls = execSync('git remote -v').toString().split('\n').filter((l) => l.includes('(push)')).map((l) => l.split(/\s+/)[1]);
const bad = urls.filter((u) => !want.test(u)); const cname = ['CNAME', 'public/CNAME', 'dist/CNAME'].filter((f) => existsSync(f));
if (!urls.length || bad.length || cname.length) { console.error('ISOLATION CHECK FAILED', { bad, cname, urls: urls.length }); process.exit(1); }
console.log('Isolation check passed: the only push destination is sahiljangra12/theorem-drive, and there is no CNAME file.');

// 작품 목록과 작품별 모델, 문구를 읽는다
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
export const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),SRC=path.join(ROOT,'src'),OUT=path.join(ROOT,'_site'),CACHE=path.join(ROOT,'.cache');
export const LANGS=['ko','en'],json=f=>JSON.parse(fs.readFileSync(f,'utf8'));
export const IDS=json(path.join(SRC,'toys/order.json'));
export const load=async(ids=IDS)=>Promise.all(ids.map(async id=>({id,...(await import(path.join(SRC,'toys',id,'toy.js'))).default,text:Object.fromEntries(LANGS.map(l=>{const f=path.join(SRC,'toys',id,l+'.json');return [l,fs.existsSync(f)?json(f):null]}))})));

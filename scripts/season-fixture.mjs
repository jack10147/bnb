// Test only: after a production build replace the local dist baseline with generic synthetic data.
// Never publish this altered dist; GitHub Actions rebuilds the unmodified source data.
import fs from 'node:fs';
const path='dist/data/data.json',d=JSON.parse(fs.readFileSync(path,'utf8'));
Object.assign(d,{meta:{title:'Winter Arc test',owner:'',sample:true,startDate:'2026-01-01',durationDays:60,asOf:'2026-01-14',hideFinance:true},profile:{},targets:{calories:2100,protein:120},days:{'2026-01-13':{weight:75.2,nutrition:{meals:[{kcal:500,protein:32}]}},'2026-01-14':{weight:75,nutrition:{meals:[{kcal:400,protein:25}]},tasks:[],habits:{}}},habits:[{id:'reading',name:'Прочитать 10 страниц'}],taskList:{items:[]},taskListHistory:[],goals:{month:[],sixMonth:[]},exercises:[],sport:{warmup:[]}});
fs.writeFileSync(path,JSON.stringify(d));

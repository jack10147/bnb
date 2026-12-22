import React,{useState} from 'react';
import {KEYS,useLocal,uid} from '../personal.js';
const TYPES=['Завтрак','Обед','Ужин','Перекус'];
const RECIPES=[
{id:'oatmeal',name:'Овсянка с йогуртом и ягодами',kind:'Завтрак',emoji:'🥣',kcal:340,protein:19,fat:8,carbs:48,ingredients:'Овсяные хлопья 50 г; натуральный йогурт 150 г; ягоды 80 г; вода',steps:'Сварить хлопья на воде. Выложить йогурт и ягоды. Перемешать перед подачей.'},
{id:'chicken',name:'Курица с рисом и овощами',kind:'Обед',emoji:'🍚',kcal:480,protein:44,fat:13,carbs:46,ingredients:'Куриная грудка 150 г; рис сухой 50 г; овощи 150 г; масло 5 г; специи',steps:'Отварить рис. Нарезать курицу и обжарить до готовности (74°C внутри). Добавить овощи, потушить и подать с рисом.'},
{id:'fish',name:'Лосось с картофелем',kind:'Ужин',emoji:'🐟',kcal:475,protein:34,fat:21,carbs:37,ingredients:'Лосось 150 г; картофель 200 г; зелень; лимон',steps:'Запечь картофель до мягкости. Приправить рыбу и запекать до внутренней температуры 63°C. Подать с зеленью и лимоном.'},
{id:'curd',name:'Творог с бананом',kind:'Перекус',emoji:'🍌',kcal:260,protein:26,fat:5,carbs:29,ingredients:'Творог 5% 150 г; банан 100 г',steps:'Нарезать банан, смешать с творогом.'},
{id:'omelette',name:'Омлет с овощами',kind:'Завтрак',emoji:'🍳',kcal:290,protein:19,fat:19,carbs:9,ingredients:'3 яйца; помидоры 100 г; шпинат 40 г; масло 5 г',steps:'Слегка потушить овощи. Взбить яйца, добавить в сковороду. Готовить на небольшом огне до полной готовности.'},
{id:'salad',name:'Салат с нутом',kind:'Обед',emoji:'🥗',kcal:380,protein:15,fat:15,carbs:48,ingredients:'Нут консервированный 180 г; огурец 100 г; помидор 100 г; масло 10 г; лимон',steps:'Промыть нут. Нарезать овощи. Смешать с маслом и лимоном.'}
];
const more=[
['Овсяная каша с молоком','Завтрак','🥣',335,14,9,49,'овсянка 60 г; молоко 200 мл','Варить хлопья с молоком 5–8 минут.'],
['Рисовая молочная каша','Завтрак','🍚',310,10,6,53,'рис 60 г; молоко 200 мл','Рис варить до мягкости, влить молоко и томить 5 минут.'],
['Манная каша','Завтрак','🥣',250,11,6,38,'манка 40 г; молоко 250 мл','Всыпать манку в горячее молоко тонкой струйкой, помешивать 5 минут.'],
['Гречневая каша с яйцом','Завтрак','🍳',330,17,11,40,'гречка 60 г; яйцо 1; масло 5 г','Гречку отварить, яйцо сварить и добавить.'],
['Бутерброды с красной рыбой','Завтрак','🥪',345,22,14,33,'хлеб цельнозерновой 70 г; лосось 60 г; сливочный сыр 20 г; огурец','Намазать хлеб сыром, добавить рыбу и огурец.'],
['Бутерброды с тунцом','Завтрак','🥪',320,26,7,38,'хлеб 80 г; тунец консервированный 80 г; йогурт 25 г','Смешать тунец с йогуртом, распределить по хлебу.'],
['Сэндвич с омлетом','Завтрак','🥪',395,22,19,34,'хлеб 70 г; яйца 2; сыр 20 г; овощи','Приготовить омлет до полной готовности и положить на тост с сыром.'],
['Тост с авокадо и яйцом','Завтрак','🥑',325,13,18,30,'хлеб 60 г; авокадо 70 г; яйцо','Размять авокадо, выложить на тост, сверху готовое яйцо.'],
['Творожные сырники','Завтрак','🍽️',370,32,14,28,'творог 180 г; яйцо; мука 25 г; масло 5 г','Смешать ингредиенты, сформировать сырники и обжарить до полной готовности.'],
['Йогурт с мюсли','Завтрак','🥣',300,19,8,39,'греческий йогурт 200 г; мюсли 40 г','Смешать, при желании добавить ягоды.'],
['Яичница с помидорами','Завтрак','🍳',290,18,20,7,'яйца 3; помидор 150 г; масло 5 г','Поджарить помидор и яйца, пока белок и желток не схватятся.'],
['Кефир и банан','Перекус','🥛',220,9,6,34,'кефир 250 мл; банан 100 г','Подать охлаждённый кефир и банан.'],
['Яблоко и орехи','Перекус','🍎',205,4,13,21,'яблоко 150 г; орехи 20 г','Нарезать яблоко и отмерить орехи.'],
['Йогурт и ягоды','Перекус','🫐',160,16,3,18,'греческий йогурт 150 г; ягоды 100 г','Соединить в миске.'],
['Овощные палочки с хумусом','Перекус','🥕',190,6,9,23,'морковь 100 г; огурец 100 г; хумус 60 г','Нарезать овощи и подать с хумусом.'],
['Тост с арахисовой пастой','Перекус','🍞',230,8,12,25,'хлеб 50 г; паста 20 г','Подсушить хлеб, намазать пастой.'],
['Яйцо и цельнозерновой хлеб','Перекус','🥚',190,10,8,20,'яйцо; хлеб 50 г','Яйцо сварить, подать с хлебом.'],
['Рис с индейкой','Обед','🍚',490,43,13,49,'индейка 150 г; рис 60 г; овощи; масло 5 г','Отварить рис; индейку приготовить до 74°C, добавить овощи.'],
['Чечевичный суп','Обед','🍲',370,20,10,50,'чечевица 80 г; морковь; лук; томат; масло 5 г','Промыть чечевицу, сварить с овощами до мягкости.'],
['Паста с курицей','Обед','🍝',510,40,15,55,'макароны 70 г; куриная грудка 120 г; томаты','Отварить пасту; приготовить курицу до 74°C, смешать с томатами и пастой.'],
['Тушёная говядина с гречкой','Обед','🍲',500,38,18,46,'говядина 120 г; гречка 60 г; лук; морковь','Тушить мясо до готовности с овощами, отдельно отварить гречку.'],
['Треска с овощами','Ужин','🐟',320,38,10,20,'треска 180 г; овощи 300 г; масло 10 г','Запечь рыбу до 63°C с овощами.'],
['Курица с картошкой в духовке','Ужин','🍗',470,42,15,41,'куриная грудка 150 г; картофель 200 г; масло 10 г','Запекать картофель и курицу до полной готовности (74°C для курицы).'],
['Овощное рагу с фасолью','Ужин','🥘',360,18,10,48,'фасоль 180 г; овощи 250 г; масло 5 г','Тушить овощи, добавить готовую фасоль и прогреть.'],
['Салат с тунцом и яйцом','Ужин','🥗',350,34,18,12,'тунец 100 г; яйца 2; овощи 200 г; масло 5 г','Сварить яйца, нарезать овощи и смешать с тунцом.']
];
RECIPES.push(...more.map(([name,kind,emoji,kcal,protein,fat,carbs,ingredients,steps],i)=>({id:'simple-'+i,name,kind,emoji,kcal,protein,fat,carbs,ingredients,steps})));
const fields=[['kcal','Ккал'],['protein','Белки, г'],['fat','Жиры, г'],['carbs','Углеводы, г']];
const blank={name:'',kcal:'',protein:'',fat:'',carbs:''};
function macros(x){return <div className="wa-macros"><strong>{x.kcal??'—'} ккал</strong><span>Б {x.protein??'—'}</span><span>Ж {x.fat??'—'}</span><span>У {x.carbs??'—'}</span></div>}
export default function MealLibrary({data,sel,setSel,model}){
 const [personal,setPersonal]=useLocal(KEYS.meals,[]),[custom,setCustom]=useLocal(KEYS.recipes,[]);
 const [mode,setMode]=useState('recipes'),[type,setType]=useState('Завтрак'),[query,setQuery]=useState(''),[open,setOpen]=useState(null),[form,setForm]=useState(blank),[ingredients,setIngredients]=useState(''),[steps,setSteps]=useState(''),[edit,setEdit]=useState(null),[category,setCategory]=useState('Завтрак');
 const list=[...RECIPES,...custom], dishMap=new Map();
 for(const [date,d] of Object.entries(data.days||{}).sort().reverse())for(const x of d?.nutrition?.meals||[]){if(x.type==='Сводка'||!x.name)continue;const key=[x.name,x.kcal,x.protein,x.fat,x.carbs].join('|');if(!dishMap.has(key))dishMap.set(key,{...x,last:date});}
 const history=[...dishMap.values()], match=x=>x.name.toLowerCase().includes(query.trim().toLowerCase())&&(mode!=='recipes'||category==='Все'||x.kind===category);
 const log=x=>{const entry={id:uid(),date:sel,type,name:x.name,kcal:Number(x.kcal)||0};for(const [k] of fields.slice(1))if(x[k]!=null&&x[k]!=='')entry[k]=Number(x[k]);setPersonal(s=>[...s,entry]);setOpen(null)};
 const valid=form.name.trim()&&form.kcal!==''&&fields.every(([k])=>form[k]===''||form[k]==null||Number.isFinite(Number(form[k]))&&Number(form[k])>=0);
 const make=()=>{const x={name:form.name.trim()};for(const [k] of fields)if(form[k]!==''&&form[k]!=null)x[k]=Number(form[k]);return x;};
 return <section className="card wa-stack">
 <div className="wa-heading"><div><small>КУХНЯ И ДНЕВНИК</small><h2>Что сегодня поесть?</h2></div></div><div className="wa-actions"><label className="wa-label">Записать на дату<input type="date" value={sel} onChange={e=>e.target.value&&setSel(e.target.value)}/></label><label className="wa-label">Приём пищи<select value={type} onChange={e=>setType(e.target.value)}>{TYPES.map(x=><option key={x}>{x}</option>)}</select></label></div>
 <div className="wa-actions">{[['recipes','Рецепты'],['history','Повторить блюдо'],['new','Новая запись']].map(([id,label])=><button className={'wa-button '+(mode===id?'wa-primary':'')} onClick={()=>{setMode(id);setQuery('')}} key={id}>{label}</button>)}</div>
 {mode==='recipes'&&<div className="wa-actions">{['Все',...TYPES].map(k=><button className={'wa-button '+(category===k?'wa-primary':'')} key={k} onClick={()=>setCategory(k)}>{k}</button>)}</div>}
 {mode!=='new'&&<><label className="wa-label">Поиск<input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Название блюда"/></label><div className="wa-grid">{(mode==='recipes'?list:history).filter(match).map((x,i)=><article className="wa-tile wa-meal" key={x.id||i}><div className="wa-meal-icon">{x.emoji||'🍽️'}</div><div><b>{x.name}</b><small>{mode==='recipes'?x.kind:'Последняя запись: '+x.last}</small>{macros(x)}</div><div className="wa-actions">{mode==='recipes'&&<button className="wa-button" onClick={()=>setOpen(x)}>Рецепт</button>}<button className="wa-button wa-primary" onClick={()=>log({...x,kind:x.kind})}>+ Записать</button>{mode==='recipes'&&custom.some(c=>c.id===x.id)&&<button className="wa-button" onClick={()=>{setEdit(x.id);setForm({...blank,...x});setIngredients(x.ingredients);setSteps(x.steps);setType(x.kind);setMode('new')}}>Изм.</button>}</div></article>)}</div>{mode==='history'&&!history.filter(match).length&&<p>Пока нет подходящих записей.</p>}{mode==='recipes'&&<p className="text-xs">КБЖУ для рецептов ориентировочные, на указанные порции. Фактические значения зависят от продуктов.</p>}</>}
 {mode==='new'&&<div className="wa-stack"><label className="wa-label">Название<input value={form.name} onChange={e=>setForm(s=>({...s,name:e.target.value}))}/></label><div className="wa-grid">{fields.map(([k,label])=><label key={k} className="wa-label">{label}<input type="number" min="0" step="any" value={form[k]} onChange={e=>setForm(s=>({...s,[k]:e.target.value}))}/></label>)}</div><button className="wa-button wa-primary" disabled={!valid} onClick={()=>{log(make());setForm(blank)}}>Добавить в дневник</button><h3>Сохранить как свой рецепт</h3><label className="wa-label">Ингредиенты<textarea value={ingredients} onChange={e=>setIngredients(e.target.value)}/></label><label className="wa-label">Приготовление<textarea value={steps} onChange={e=>setSteps(e.target.value)}/></label><button className="wa-button" disabled={!valid||!ingredients.trim()||!steps.trim()} onClick={()=>{setCustom(s=>[...s.filter(x=>x.id!==edit),{...make(),id:edit||uid(),kind:type,ingredients,steps}]);setEdit(null);setCategory(type);setMode('recipes');setForm(blank);setIngredients('');setSteps('')}}>{edit?'Сохранить изменение':'Сохранить рецепт'}</button>{edit&&<button className="wa-button" onClick={()=>{setEdit(null);setForm(blank);setIngredients('');setSteps('');setMode('recipes')}}>Отмена</button>}</div>}
 {personal.filter(x=>x.date===sel).length>0&&<div><h3>Мои записи за день</h3>{personal.filter(x=>x.date===sel).map(x=><div className="wa-row" key={x.id}><span>{x.name} · {x.type}</span><strong>{x.kcal} ккал</strong><button aria-label={'Удалить '+x.name} className="wa-button" onClick={()=>{if(confirm('Удалить эту запись?'))setPersonal(s=>s.filter(i=>i.id!==x.id));}}>Удалить</button></div>)}</div>}
 {open&&<div className="wa-overlay" role="dialog" aria-modal="true"><section className="card wa-modal"><div className="wa-heading"><h2>{open.emoji} {open.name}</h2><button className="wa-button" onClick={()=>setOpen(null)}>Закрыть</button></div>{macros(open)}<h3>Ингредиенты</h3><p>{open.ingredients}</p><h3>Приготовление</h3><p>{open.steps}</p><button className="wa-button wa-primary" onClick={()=>log(open)}>Записать в дневник</button></section></div>}
 </section>
}

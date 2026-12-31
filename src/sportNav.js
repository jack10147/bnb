// Hash routes support direct links and legacy profile setup; all views map to four main groups.
export const SPORT_GROUPS=[
 {id:'training',label:'Тренировка',view:'log'},
 {id:'programs',label:'Программы',view:'programs'},
 {id:'library',label:'Упражнения',view:'library'},
 {id:'progress',label:'Прогресс',view:'rpg'}
];
const VIEWS=['log','programs','library','rpg','stats','plan','morning','cardio','posture','warmup','planner'];
const defaultGroup=view=>view==='log'?'training':view==='library'?'library':['rpg','stats'].includes(view)?'progress':'programs';
const dateOk=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d);
export function sportRoute(hash){
 const params=new URLSearchParams(String(hash).split('?')[1]||'');
 const v=params.has('setup')?'rpg':params.get('view');
 const view=VIEWS.includes(v)?v:'log';
 const group=params.get('group')==='training'&&['morning','cardio','posture','warmup','planner'].includes(view)?'training':defaultGroup(view);
 return {view,group,date:dateOk(params.get('date'))?params.get('date'):null,id:params.get('routine')||null};
}
export function sportHash(view,date=null,id=null,group=null){
 view=VIEWS.includes(view)?view:'log';const q=new URLSearchParams({view});
 if(dateOk(date))q.set('date',date);if(id)q.set('routine',id);
 if(group==='training'&&['morning','cardio','posture','warmup','planner'].includes(view))q.set('group',group);
 return '#/sport?'+q.toString();
}


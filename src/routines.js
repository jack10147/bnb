import {RPG_BY_ID} from './rpg.js';
import {POSTURE_MOVES,POSTURE_ROUTINES} from './posture.js';
const movement=(id,name,steps,tip,sourceName=null,sourceMedia=null)=>({id,name,category:'Кардио',steps:steps.split('|'),tip,sourceName,sourceMedia,mediaId:id});
const m=movement;
const thenx=[
 m('cardio-plank-in-out','Шаги ногами в планке','Опора руками на устойчивую высокую поверхность или пол.|Спокойно шагните одной ногой немного в сторону, затем другой.|Последовательно вернитесь.','Без прыжков и провисания таза.','Plank in/out'),
 m('cardio-bicycles','Велосипед лёжа','Лягте на спину, руки у головы без тяги шеи.|Медленно чередуйте сгибание ног, приближая разноимённое плечо к колену.|Вернитесь без рывка.','Можно держать обе ноги ближе к полу или делать меньшую амплитуду.','Bicycles'),
 m('cardio-step-jacks','Step jacks без прыжков','Встаньте прямо, руки свободно.|Шагните одной ногой в сторону, мягко поднимите руки.|Вернитесь, смените сторону.','Разговорный темп, без подскоков.','Jumping jacks','cardio-jumping-jacks'),
 m('cardio-plank-knee-elbow','Колено к локтю в упоре','Ладони на закреплённой высокой опоре.|Согните колено и мягко приблизьте к одноимённому локтю.|Вернитесь и смените сторону.','Малая амплитуда, не скручивайте опорную ногу.','Plank knee-to-elbow'),
 m('cardio-side-step-squats','Шаг в сторону и неглубокий присед','Сделайте небольшой шаг в сторону.|Согните таз и колени до комфортной глубины, стопы устойчивы.|Вернитесь и смените сторону.','Не прыгать; при боли просто шагайте.','Side jump squats','cardio-side-jump-squats'),
 m('cardio-step-back-burpee','Упор с шагом назад (без прыжка)','Поставьте руки на устойчивую высокую опору.|Поочерёдно шагните назад в наклонную планку.|Шагните обратно и выпрямитесь.','Без прыжка и глубокого приседа, остановитесь при дискомфорте.','Burpee no jump'),
 m('cardio-russian-twist','Повороты корпуса сидя','Сядьте, стопы на полу, корпус устойчив.|Мягко поверните грудную клетку влево и вправо.|Вернитесь в нейтраль между поворотами.','Не используйте вес и не скручивайте поясницу через боль.','Russian twist'),
 m('cardio-high-knee-march','Марш с касанием колена','Встаньте прямо.|Мягко поднимите одну ногу до удобной высоты и коснитесь колена ладонью.|Опустите и смените ногу.','Без бега или прыжков.','High knee taps','cardio-high-knee-taps'),
 m('cardio-up-down-plank','Переход из предплечий в упор','На низкой устойчивой опоре или коврике начните в упоре на предплечьях.|Поставьте одну ладонь, затем вторую, возвращаясь в высокий упор.|Медленно опуститесь и смените ведущую руку.','При дискомфорте используйте высокий статичный упор.','Up/down plank'),
 m('cardio-reverse-step-lunge','Шаг назад с опорой','Держитесь за устойчивую опору.|Сделайте маленький шаг назад и слегка согните колени только если удобно.|Вернитесь, поменяйте сторону.','Без прыжков; при боли заменить касанием носком позади.','Switching lunges','cardio-switching-lunges'),
 m('cardio-shoulder-taps','Касания плеч в наклонной планке','Встаньте руками на закреплённую высокую опору, стопы устойчивы.|Коснитесь одной ладонью противоположного плеча.|Верните ладонь и смените сторону.','Таз не разворачивайте.','Shoulder-to-shoulder'),
 m('cardio-seated-in-out','Сведение и разгибание ног сидя','Сядьте на устойчивую опору, ладони рядом с тазом.|Мягко подтяните согнутые колени к корпусу.|Медленно разгибайте ноги в доступной амплитуде.','Поясница нейтральна; можно по одной ноге.','Seated in/out'),
 m('cardio-butt-kick-march','Марш с мягким сгибанием коленей','Встаньте прямо, при необходимости держитесь за опору.|Слегка согните одну ногу назад, не стремясь достать ягодицы.|Опустите и чередуйте.','Без бега, прыжка и боли.','Butt kicks','cardio-butt-kicks'),
 m('cardio-plank-side-step','Боковые шаги в наклонном упоре','Ладони на устойчивой опоре, ноги выпрямлены.|Маленький шаг ногой в сторону и возврат.|Чередуйте стороны, удерживая корпус.','Не раскачивайтесь и не разворачивайтесь на фиксированных стопах.','Plank side-to-side'),
 m('cardio-squat-taps','Касание сиденья в неглубоком приседе','Встаньте перед устойчивым стулом.|Мягко отведите таз назад до комфортной глубины, слегка касаясь опоры, если доступно.|Выпрямитесь.','При боли замените ходьбой.','Squat taps'),
 m('cardio-incline-side-pushups','Отжимания от опоры со сменой стороны','Упритесь в высокую устойчивую опору.|Выполните лёгкое отжимание и после выпрямления чуть переместите ладони в сторону.|Чередуйте без рывка.','Если тяжело, делайте обычные от стены.','Side-to-side pushups','cardio-side-to-side-pushups'),
 m('cardio-crunch-reach','Мягкое скручивание с вытягиванием рук','Лягте, колени согнуты, стопы на полу.|Мягко приподнимите плечи и протяните руки вперёд.|Плавно вернитесь.','Шея свободна, без тяги руками.','Crunch reach-through'),
 m('cardio-step-behind','Касание носком позади','Встаньте с устойчивой опорой для равновесия.|Легко коснитесь носком пола позади другой ноги без глубокого сгибания.|Вернитесь и смените сторону.','Не скрещивайте ноги глубоко и не вращайте колено.','Alternating curtsy lunge','cardio-curtsy-lunge'),
 m('cardio-incline-mountain-climbers','Шаги коленями в наклонной планке','Ладони на устойчивой высокой опоре.|Медленно приведите одно колено к корпусу.|Верните стопу на пол, смените сторону.','Без быстрого бега и прыжков.','Mountain climbers','cardio-mountain-climbers'),
 m('cardio-plank-toe-taps','Касания носком в планке','Начните в наклонном упоре на устойчивой поверхности.|Отведите одну стопу в сторону и слегка коснитесь носком пола.|Вернитесь и смените ногу.','Сократите движение, если трудно держать корпус.','Alternating plank toe taps'),
];
const originalReference=[
 ['cardio-jumping-jacks','Jumping jacks','Классическое положение: ноги вместе, руки внизу; затем ноги разведены, руки подняты. Две чёткие позиции.'],
 ['cardio-side-jump-squats','Side jump squats','Две учебные позиции бокового прыжка из неглубокого приседа; приземление устойчивое и мягкое. Не демонстрировать экстремальную глубину.'],
 ['cardio-high-knee-taps','High knee taps','Подъём колена с касанием ладонью в более динамичном варианте; нейтральный корпус.'],
 ['cardio-switching-lunges','Switching lunges','Два положения разножки с чередованием ног; не изображать чрезмерную глубину.'],
 ['cardio-butt-kicks','Butt kicks','Две фазы динамического движения, пятка приближается к ягодице без форсирования.'],
 ['cardio-side-to-side-pushups','Side-to-side pushups','Горизонтальная планка на полу, отжимание со смещением корпуса в сторону, затем другая сторона.'],
 ['cardio-curtsy-lunge','Alternating curtsy lunge','Два положения лёгкого диагонального выпада назад, по одной стороне; устойчивый корпус, умеренная амплитуда.'],
 ['cardio-mountain-climbers','Mountain climbers','Две фазы высокого упора на полу с чередующимся сгибанием ног; корпус ровный.'],
].map(([id,name,prompt])=>({id,mediaId:id,name,category:'Оригинал · справочная иллюстрация',steps:[prompt],tip:'Справочная визуализация названного движения, не рекомендация повторять ударную нагрузку или точный кадр ролика.'}));
const boxing=[
 m('neutral-boxing-guard','Устойчивая боксёрская стойка','Ноги в удобной разножке, колени мягкие.|Поднимите расслабленные руки к уровню лица, локти согнуты.|Спокойно дышите, без качания корпуса.','Только теневая работа, без контакта и отягощений.'),
 m('front-straight-reach','Прямое движение передней рукой','Из нейтральной стойки плавно вытяните переднюю руку вперёд в воздух.|Остановитесь до полного выпрямления локтя.|Вернитесь в стойку.','Без контакта, скорости, силового удара и вращения на фиксированной стопе.'),
 m('rear-straight-reach','Прямое движение задней рукой','Из устойчивой стойки мягко вытяните заднюю руку вперёд в воздух.|Сохраните небольшой сгиб локтя.|Вернитесь в стойку.','Без сильного поворота таза или колена, не бейте по предметам.'),
 m('double-straight-sequence','Два прямых движения руками','В удобной стойке сделайте два плавных прямых движения передней и задней руками.|Между движениями возвращайте руку к лицу.|Вернитесь в нейтраль.','Умеренная скорость, разговорный темп, без контакта.'),
 m('mirror-stance','Зеркальная стойка','Поменяйте положение стоп через спокойный шаг.|Установите устойчивую удобную разножку зеркально привычной.|Повторите лёгкие движения руками или вернитесь в обычную стойку.','Смена стойки необязательна; не разворачивайтесь на фиксированных ногах.'),
 m('easy-march-reset','Спокойный марш и восстановление','Поставьте стопы устойчиво.|Поочерёдно шагайте на месте в очень лёгком темпе.|Дышите свободно; можно просто стоять или сесть.','Без прыжков, бега и сложной работы ног.'),
];
const morningNew=[
 m('morning-standing-spinal-flex','Мягкое сгибание и разгибание стоя','Встаньте устойчиво, ладони на бёдрах.|Слегка округлите грудной отдел, затем вернитесь в нейтраль.|Не пытайтесь глубоко скручиваться или прогибаться.','Без рывка, боль не нужна.'),
 m('morning-supine-twist','Мягкий поворот корпуса лёжа','Лягте на спину, согните колени в удобном положении.|Немного отклоните обе ноги в одну сторону при спокойном дыхании.|Вернитесь и смените сторону.','Не давите руками на колено, только комфортный диапазон.'),
];
// Only visually confirmed source motions; timing and safe variations are ours.
const mobility=(id,name,steps,tip,sourceName)=>({...m(id,name,steps,tip,sourceName),category:'Мобильность · адаптация'});
const wrightMoves=[
 mobility('wright-band-side-step','Боковые шаги с мини-бэндом (или без)','Встаньте с мягкими коленями, стопы на ширине таза.|Если есть подходящая мини-резинка, разместите её выше колен.|Сделайте несколько коротких шагов в сторону, затем вернитесь.','5–8 шагов в каждую сторону; без глубокого приседа, рывков и боли. Резинка необязательна.','Боковые шаги с мини-бэндом · @trainwithwright'),
 mobility('wright-supported-lateral-lunge','Боковой выпад с опорой, без веса','Встаньте перед устойчивой опорой, стопы немного шире таза.|Слегка перенесите таз на одну ногу и мягко согните её, вторую оставьте прямее.|Вернитесь в центр и смените сторону.','4–6 на сторону в доступной амплитуде. Без веса на старте; при боли просто сделайте боковой шаг.','Боковой выпад с отягощением · @trainwithwright'),
];
const elliottMoves=[
 mobility('elliott-supported-squat','Неглубокий присед с опорой','Встаньте, держась за закреплённую опору, стопы устойчивы.|Мягко отведите таз назад и согните колени до комфортной глубины.|Плавно выпрямитесь; не обязательно садиться низко.','5–8 плавных повторений; при дискомфорте уменьшите глубину или пропустите.','Глубокий присед · около 0:00'),
 mobility('elliott-seated-rotation','Поворот грудной клетки сидя','Сядьте на устойчивую скамью, стопы на полу, руки скрещены на груди.|Мягко поверните грудной отдел в одну сторону.|Вернитесь в центр и смените сторону.','5–8 на сторону. Не давите на согнутое колено и не тяните через боль.','Ротация сидя с одной согнутой ногой · около 0:07'),
 mobility('elliott-standing-hip-flexor','Растяжка передней части бедра стоя','Возьмитесь за устойчивую опору, сделайте небольшой шаг назад.|Слегка подайте таз вперёд без прогиба поясницы.|Вернитесь и смените сторону.','Без опоры на болезненное колено; удерживайте 10–30 сек на сторону без боли.','Выпад с опорой на одно колено · около 0:15'),
 mobility('elliott-seated-thoracic-flex','Мягкое сгибание грудного отдела сидя','Сядьте на устойчивый стул, руки скрестите на груди или держите пальцы у затылка без тяги.|Слегка округлите верх спины.|Вернитесь в нейтральное положение.','5–8 плавных повторений, не тяните голову и не прогибайтесь через боль.','Сидя на коленях с руками за головой, сгибание грудного отдела · около 0:36'),
 mobility('elliott-neck-side','Боковой наклон головы без тяги','Сядьте или встаньте ровно, руки расслаблены.|Слегка наклоните голову к одному плечу, не поднимайте плечо.|Вернитесь и повторите на другую сторону.','3–5 мягких повторений на сторону, без давления руками, головокружения и боли.','Боковой наклон шеи с рукой · около 0:42'),
];
export const ROUTINE_NEW_MEDIA=[...thenx,...originalReference,...boxing,...morningNew,...wrightMoves,...elliottMoves];
const warmup=(id,name,steps,tip,image)=>({id,name,steps:steps.split('|'),tip,category:'Разминка',image});
const extraExisting=[
 warmup('routine-neck','Мягкие наклоны головы','Сядьте или встаньте удобно.|Небольшой наклон головы вперёд и возврат.|Двигайтесь медленно.','Не давите руками, без запрокидывания и головокружения.','sport/warmup/01-head-forward-back.webp'),
 warmup('routine-wrists','Круги кистями','Держите кисти свободно.|Плавно вращайте в обе стороны.|Не давите на суставы.','Только комфортный диапазон.','sport/warmup/03-wrists.webp'),
 warmup('routine-shoulder-rolls','Круги плечами','Встаньте ровно, руки расслаблены.|Плавно поднимите и опустите плечи по кругу.|Поменяйте направление.','Не форсируйте амплитуду.','sport/warmup/07-shoulder-rolls.webp'),
 warmup('routine-torso','Повороты корпуса','Встаньте устойчиво, колени мягкие.|Медленно поверните грудную клетку.|Вернитесь и смените сторону.','Не крутите опорное колено и не тяните через боль.','sport/warmup/14-torso-twists.webp'),
];
export const MOVES=Object.fromEntries([...Object.values(RPG_BY_ID),...ROUTINE_NEW_MEDIA,...extraExisting,...POSTURE_MOVES].map(x=>[x.id,x]));
const olefMoves=['morning-standing-spinal-flex','thoracic-rotation','cat-cow','cardio-step-jacks','wall-pushup','cardio-plank-in-out','cardio-bicycles','chair-squat','hip-flexor-stretch','hamstring-stretch','morning-supine-twist'];
const program=(id,category,title,subtitle,desc,moveIds,source,defaultMode)=>({id,category,title,subtitle,desc,moveIds,source,defaultMode});
export const ROUTINES=[
 program('thenx-cardio','cardio','20-минутный круг THENX','20 станций · без прыжков в адаптации','Список оригинальных станций сохранён по источнику; таймер и движения ниже — наша адаптация. 45/15 сек даёт 20 минут, пауза 15 сек не подтверждена в оригинале. Начните с щадящего режима.',thenx.map(x=>x.id),[{label:'Официальный список THENX',url:'https://app.thenx.com/workouts/7227'},{label:'Оригинальное видео',url:'https://www.youtube.com/watch?v=Eq4qBpBa07I'}],'gentle'),
 program('shadow-cardio','cardio','Теневая работа Precision Striking','3 или 6 раундов · умеренный темп','Оригинал Do Some Padwork With Me! (22:32). Это бесконтактная адаптация по мотивам: точные комбинации автора не подтверждены; разминка, короткие раунды и восстановление.',boxing.map(x=>x.id),[{label:'Precision Striking · оригинал',url:'https://youtu.be/tPuvwPYjULw'},{label:'Обычная стойка · 0:00',url:'https://youtu.be/tPuvwPYjULw?t=0'},{label:'Зеркальная стойка · 11:59',url:'https://youtu.be/tPuvwPYjULw?t=719'}],'short'),
 program('olefirenko-morning','morning','Зарядка по Олефиренко · адаптация','11 станций · без прыжков','В оригинале 3 движения мобилизации по 5 повторений, 5 основных упражнений (2 круга по 30/10 сек с минутой отдыха) и 3 растяжки. Все 11 демонстраций взяты из оригинального видео. Таймер ниже — мягкая адаптация для колена: начните с одного круга, без глубокого приседа и прыжков.', [...new Set(olefMoves)], [{label:'Владимир Олефиренко · видео',url:'https://youtu.be/XEp0DujLDNE'},...[[240,'Сгибание позвоночника'],[355,'Ротация в приседе'],[460,'Обратный верблюд'],[602,'Jumping jack'],[652,'Лодочка'],[705,'Перестановка ног'],[745,'Велосипед'],[800,'Подъём с колен'],[905,'Передняя часть бедра'],[1085,'Задняя часть бедра'],[1190,'L-stretch']].map(([t,label])=>({label,url:'https://youtu.be/XEp0DujLDNE?t='+t}))], 'one'),
 program('morning-main','morning','Утренняя зарядка','12 минут · общая подвижность','Мягкая ежедневная последовательность: разбудить тело после сна, без тяжёлой нагрузки и без обещания исправить осанку. Это наша базовая версия, не точное воспроизведение какого-либо ролика.', ['walk-cardio','routine-neck','routine-wrists','routine-shoulder-rolls','routine-torso','cat-cow','scapular-push','chin-tuck','thoracic-rotation','calf-stretch'],[],'standard'),
 program('morning-back','morning','Спина и осанка','10 минут · мягкая мобильность','Чередуйте с вариантом для ног. После сидячей работы делайте короткие перерывы; не удерживайте «идеальную» позу насильно. При стойких симптомах нужна очная оценка.', ['walk-cardio','chin-tuck','thoracic-extension','thoracic-rotation','cat-cow','bird-dog','chest-stretch','lat-stretch'],[{label:'NHS · верхний отдел спины',url:'https://roh.nhs.uk/news-events/3-tips-for-upper-back-pain'}],'standard'),
 program('morning-legs','morning','Ноги и тазобедренная мобильность','10 минут · без тяжёлых приседаний','Мягкая ходьба, комфортный диапазон и растяжка без пружинений. При боли, отёке или нестабильности колена остановитесь; не сидите на больном колене.', ['walk-cardio','calf-raise','bridge','chair-squat','hip-flexor-stretch','hamstring-stretch','calf-stretch'],[],'standard'),
 program('posture-break','morning','Осанка в рабочий день','8 минут · перерыв от сидения','Небольшая смена положения и лёгкая мобильность, без структурных обещаний.', ['chin-tuck','thoracic-extension','thoracic-rotation','chest-stretch','wall-pushup','bird-dog'],[{label:'OSHA · перерывы при работе за ПК',url:'https://www.osha.gov/etools/computer-workstations/work-process'}],'standard'),
 program('wright-lateral-mobility','morning','Боковые движения · Mathew Wright','2 движения · резинка необязательна','В ролике @trainwithwright подтверждены боковые шаги с мини-бэндом и боковой выпад с весом. Точные подходы и повторения автора не указаны. Наш вариант: 1–2 лёгких круга, без веса и без глубокой амплитуды. Это дополнительный комплекс для ног, не обязательная ежедневная зарядка; выбирайте по восстановлению.',wrightMoves.map(x=>x.id),[{label:'Mathew Wright · оригинальный Reel',url:'https://www.instagram.com/reel/Da_gyp7R0uI/'}],'one'),
 program('elliott-morning-mobility','morning','Morning Mobility · Lucas Elliott','5 подтверждённых движений · мягкая версия','В начале ролика @lucasell_ указано Morning Mobility: 10 повторений, 2–3 подхода каждого упражнения. Из кадров подтверждены пять движений; ещё три фрагмента с упорами и ротацией не распознаны полностью, поэтому здесь их нет. Это наша безопасная адаптация, не полный повтор видео: 1–2 лёгких круга, 5–8 комфортных повторений, растяжка 10–30 сек на сторону.',elliottMoves.map(x=>x.id),[{label:'Lucas Elliott · оригинальный Reel',url:'https://www.instagram.com/reel/DepVsBPxOns/'}],'one'),
 ...POSTURE_ROUTINES,
];
// Verified directly against the supplied recording. Local clips have no audio.
// The original is a technique reference and is not silently substituted for the knee-friendly adaptation.
const olefDemonstrations={
 'morning-standing-spinal-flex':{start:239,end:258,file:'01-spine',label:'Последовательное сгибание позвоночника',dose:'5 повторений',description:'Автор плавно округляет спину сверху вниз, наклоняется и постепенно возвращается в стойку.'},
 'thoracic-rotation':{start:351,end:374,file:'02-rotation',label:'Ротация грудной клетки в глубоком приседе',dose:'5 повторений',description:'В глубоком приседе одна ладонь остаётся у пола, вторая рука разворачивается вверх; затем автор меняет сторону и выпрямляет ноги. При дискомфорте колена используйте нашу ротацию без глубокого приседа.'},
 'cat-cow':{start:460,end:478,file:'03-camel',label:'Обратный верблюд',dose:'5 повторений',description:'Автор на коленях округляет спину, затем раскрывает грудную клетку, удерживая пятки. Не повторяйте глубокий прогиб или опору на болезненное колено; вариант на четвереньках мягче.'},
 'cardio-step-jacks':{start:604,end:614,file:'04-jumping-jack',label:'Jumping jack',dose:'30 сек · 10 сек отдых · 2 круга',description:'Прыжком разводит ноги и поднимает руки, затем возвращается. Для щадящего варианта делайте шаги без прыжков.'},
 'wall-pushup':{start:652,end:659,file:'05-boat-pushup',label:'Отжимание с «лодочкой»',dose:'30 сек · 10 сек отдых · 2 круга',description:'Из положения лёжа на животе автор поднимает грудь и ноги, затем через отжимание переходит в высокий упор. Наш облегчённый вариант — отжимания от стены.'},
 'cardio-plank-in-out':{start:707,end:715,file:'06-leg-switch',label:'Смена ног в упоре',dose:'30 сек · 10 сек отдых · 2 круга',description:'Из планки автор поочерёдно подводит стопы вперёд к рукам. В щадящем варианте шагайте медленно, с меньшей амплитудой, при необходимости от высокой опоры.'},
 'cardio-bicycles':{start:753,end:763,file:'07-bicycle',label:'Велосипед лёжа',dose:'30 сек · 10 сек отдых · 2 круга',description:'Чередует сгибание ног и поворот противоположного плеча к колену, не тяните шею руками.'},
 'chair-squat':{start:809,end:819,file:'08-kneel-up',label:'Подъём с колен',dose:'30 сек · 10 сек отдых · 2 круга',description:'Из стойки на коленях автор поочерёдно ставит стопы и встаёт, затем опускается. При дискомфорте замените вставанием со стула.'},
 'hip-flexor-stretch':{start:908,end:920,file:'09-quad-stretch',label:'Растяжка передней поверхности бедра',dose:'60 сек на каждую сторону',description:'В выпаде с опорой на одно колено автор берёт заднюю стопу рукой. При болезненности колена выбирайте мягкий вариант стоя с опорой.'},
 'hamstring-stretch':{start:1086,end:1098,file:'10-seated-straddle',label:'Растяжка сидя с широко разведёнными ногами',dose:'60 сек',description:'Сидя с разведёнными ногами, автор наклоняет корпус вперёд. Не форсируйте ширину разведения и наклон.'},
 'morning-supine-twist':{start:1191,end:1204,file:'11-l-stretch',label:'L-stretch лёжа',dose:'60 сек на каждую сторону',description:'Лёжа на боку, автор заводит согнутую ногу поперёк корпуса, вторую сгибает с захватом стопы, затем раскрывает грудную клетку. В адаптации — мягкий поворот без тяги за стопу.'},
};
export function sourceDemo(routineId,moveId){
 const clip=routineId==='olefirenko-morning'&&olefDemonstrations[moveId];
 return clip?{...clip,path:'sport/olefirenko/'+clip.file+'.mp4',poster:'sport/olefirenko/'+clip.file+'.webp',sourceUrl:'https://youtu.be/XEp0DujLDNE?t='+clip.start}:null;
}
export const ROUTINE_BY_ID=Object.fromEntries(ROUTINES.map(r=>[r.id,r]));
export function modesFor(program){return ['wright-lateral-mobility','elliott-morning-mobility','olefirenko-morning'].includes(program.id)?[['one','1 круг · лёгкий'],['two','2 круга · по переносимости']]:program.id==='thenx-cardio'?[['gentle','Щадящий · 20 / 40 сек'],['moderate','Умеренный · 30 / 30 сек'],['pace','45 / 15 сек · только по переносимости']]:program.id==='shadow-cardio'?[['short','Короткий · 3 раунда, 12 мин'],['full','Полный · 6 раундов, 22:45']]:[['standard','Стандартный темп']]}
export function durationFmt(seconds){return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')}
const segment=(id,moveId,seconds,phase,label,extra={})=>({id,moveId,seconds,phase,label,...extra});
export function routineSegments(routine,mode=routine.defaultMode){
 if(routine.category==='posture')return routine.entries.map(([id,dose,seconds],i)=>segment('posture-'+i,id,seconds,'mobility',MOVES[id].name,{note:dose}));
 if(['wright-lateral-mobility','elliott-morning-mobility'].includes(routine.id)){
  const out=[],rounds=mode==='two'?2:1;
  for(let n=0;n<rounds;n++){
   if(n)out.push(segment('mobility-between',null,45,'rest','Отдых перед вторым кругом'));
   routine.moveIds.forEach((id,i)=>{
    out.push(segment('mobility-'+n+'-'+i,id,routine.id==='wright-lateral-mobility'?45:60,'mobility',MOVES[id].name,{note:MOVES[id].tip+' Остановитесь раньше, если закончили подход.'}));
    if(i<routine.moveIds.length-1)out.push(segment('mobility-reset-'+n+'-'+i,null,15,'rest','Пауза и подготовка'));
   });
  }
  return out;
 }
 if(routine.id==='olefirenko-morning'){
  const out=olefMoves.slice(0,3).map((id,i)=>segment('mobilize-'+i,id,60,'mobility',MOVES[id].name,{note:'До 5 мягких повторений, затем отдых.'}));
  const rounds=mode==='two'?2:1;
  for(let n=0;n<rounds;n++){if(n)out.push(segment('between-olef',null,60,'rest','Отдых между кругами'));olefMoves.slice(3,8).forEach((id,i)=>{out.push(segment('olef-'+n+'-'+i,id,mode==='two'?30:20,'work',MOVES[id].name));out.push(segment('olef-rest-'+n+'-'+i,null,mode==='two'?10:20,'rest','Плавное восстановление'))})}
  olefMoves.slice(8).forEach((id,i)=>out.push(segment('stretch-'+i,id,120,'mobility',MOVES[id].name,{note:'10–30 секунд мягкой растяжки за раз, поочерёдно обе стороны. Оставшееся время — отдых.'})));return out;
 }
 if(routine.id==='thenx-cardio'){const work=mode==='pace'?45:mode==='moderate'?30:20;return thenx.flatMap((x,i)=>[segment('work-'+i,x.id,work,'work',x.name,{station:i+1}),segment('reset-'+i,null,60-work,'rest',i===19?'Завершение · спокойное восстановление':'Пауза · дышите и подготовьтесь',{station:i+1})])}
 if(routine.id==='shadow-cardio'){
  const totalRounds=mode==='full'?6:3,warm=mode==='full'?300:180;
  const roundMoves=[
   ['front-straight-reach','rear-straight-reach','front-straight-reach'],
   ['double-straight-sequence','double-straight-sequence','double-straight-sequence'],
   ['front-straight-reach','double-straight-sequence','double-straight-sequence'],
   ['front-straight-reach','rear-straight-reach','neutral-boxing-guard'],
   ['mirror-stance','front-straight-reach','double-straight-sequence'],
   ['double-straight-sequence','front-straight-reach','neutral-boxing-guard'],
  ];
  const notes=['Одиночные прямые движения, чередуя руки.','Два простых прямых движения подряд.','Два передней рукой, затем одно задней; только в воздух.','Чередуйте переднюю и заднюю руку, возвращаясь в стойку.','Зеркальная стойка по желанию, иначе знакомая.','Лёгкий выбор из предыдущих движений.'];
  const out=[segment('warm','easy-march-reset',warm,'warmup','Лёгкая разминка · марш и движения рук')];
  for(let i=0;i<totalRounds;i++){for(let j=0;j<3;j++){out.push(segment(`round-${i+1}-work-${j+1}`,roundMoves[i][j],20,'work',`Раунд ${i+1} · ${notes[i]}`,{round:i+1,part:j+1,note:'Примерно 4–6 простых сочетаний за 20 секунд в разговорном темпе, без контакта.'}));out.push(segment(`round-${i+1}-reset-${j+1}`,'easy-march-reset',10,'rest','Спокойный сброс темпа',{round:i+1}))}if(i<totalRounds-1)out.push(segment('between-'+i,'easy-march-reset',45,'rest','Отдых между раундами',{round:i+1}))}
  out.push(segment('cool','easy-march-reset',warm,'cooldown','Заминка · спокойная ходьба, дыхание и мягкая растяжка'));return out;
 }
 const times=routine.id==='morning-main'?[120,45,45,60,60,75,60,45,90,120]:routine.id==='morning-back'?[90,60,75,75,75,75,75,75]:routine.id==='morning-legs'?[120,60,75,60,90,90,105]:[60,90,90,90,75,75];
 return routine.moveIds.map((id,i)=>segment('morning-'+i,id,times[i]||60,'mobility',MOVES[id].name,{station:i+1,note:'Двигайтесь несколько комфортных повторений, отдыхайте внутри интервала; растяжку удерживайте 10–30 секунд за раз и меняйте стороны.'}));
}
export function routineDuration(routine,mode=routine.defaultMode){return routineSegments(routine,mode).reduce((s,x)=>s+x.seconds,0)}
export const DEFAULT_WEEK=[
 ['olefirenko-morning'],['morning-main','thenx-cardio'],['morning-main','morning-legs'],
 ['morning-main','posture-break'],['olefirenko-morning'],['morning-main','shadow-cardio'],['morning-main','morning-legs'],
];
export const knownRoutineIds=ids=>Array.isArray(ids)?[...new Set(ids.filter(id=>Boolean(ROUTINE_BY_ID[id])))]:[];
export function weekdayPlan(rows,day){const r=rows.find(r=>r.id==='routine-weekday:'+day&&r.kind==='routine-weekday');return r?knownRoutineIds(r.routineIds):DEFAULT_WEEK[day]||[]}
export function datedPlan(rows,date,day){const r=rows.find(r=>r.id==='routine-plan:'+date&&r.kind==='routine-plan');return r?knownRoutineIds(r.routineIds):weekdayPlan(rows,day)}
export const routineLogId=(date,id)=>'routine-log:'+date+':'+id;
export function logFor(rows,date,id){return rows.find(r=>r.id===routineLogId(date,id)&&r.kind==='routine-log')||null}
export function actualDone(routine,ids){return Array.isArray(ids)?[...new Set(ids.filter(id=>routine.moveIds.includes(id)))]:[]}
export function logRecord(date,routine,ids,status,extra={}){const doneIds=actualDone(routine,ids);return {id:routineLogId(date,routine.id),kind:'routine-log',date,programId:routine.id,doneIds,status:status|| (doneIds.length===routine.moveIds.length?'completed':doneIds.length?'in-progress':'not-started'),...extra}}


// A manual checkbox can be undone without deleting any earlier timed session.
export function toggleRoutineCompletion(rows,date,routine){
 const old=logFor(rows,date,routine.id);
 if(old?.status==='completed'&&!old.manualCompletion)return rows;
 const prior=old?.manualCompletion;
 let record;
 if(prior){
  if(!prior.hadRecord)return rows.filter(x=>x.id!==old.id);
  record=logRecord(date,routine,prior.doneIds,prior.status,{durationSec:old.durationSec,sessions:old.sessions,postponedTo:prior.postponedTo});
 }else{
  record=logRecord(date,routine,routine.moveIds,'completed',{durationSec:old?.durationSec,sessions:old?.sessions,manualCompletion:{hadRecord:Boolean(old),doneIds:actualDone(routine,old?.doneIds),status:old?.status,postponedTo:old?.postponedTo}});
 }
 return [...rows.filter(x=>x.id!==record.id),record];
}

// Pure timer reducer; deadline follows wall time even with throttled background
// tabs. Timer completion is never equivalent to actual exercise completion.
export function timerInitial(segments){return {index:0,remaining:(segments[0]?.seconds||0)*1000,running:false,started:false,deadline:null,elapsed:0,doneIds:[],skipped:0,finished:false};}
function trackStep(s,segments,completed){const seg=segments[s.index];const doneIds=completed&&seg?.moveId&&['work','warmup','cooldown','mobility'].includes(seg.phase)?[...new Set([...s.doneIds,seg.moveId])]:s.doneIds;return {...s,doneIds,skipped:s.skipped+(!completed?1:0)}}
function forward(s,segments,completed,now){const base=trackStep(s,segments,completed),next=s.index+1;if(next>=segments.length)return {...base,index:segments.length,remaining:0,running:false,deadline:null,finished:true};const remaining=segments[next].seconds*1000;return {...base,index:next,remaining,deadline:s.running?now+remaining:null};}
function tick(state,segments,now){if(!state.running||state.finished)return state;let s=state;while(s.running&&now>=s.deadline){const end=s.deadline;s=forward({...s,elapsed:s.elapsed+s.remaining,remaining:0},segments,true,end)}if(s.running){const left=Math.max(0,s.deadline-now);s={...s,elapsed:s.elapsed+Math.max(0,s.remaining-left),remaining:left}}return s}
export function timerReducer(state,action,segments){
 const now=action.now??0;
 if(action.type==='reset')return timerInitial(segments);
 if(action.type==='start')return state.finished||state.running?state:{...state,running:true,started:true,deadline:now+state.remaining};
 if(action.type==='tick')return tick(state,segments,now);
 if(action.type==='pause'){const s=tick(state,segments,now);return {...s,running:false,deadline:null};}
 if(action.type==='next'){const s=tick(state,segments,now);return s.finished||s.index!==state.index?s:forward({...s,started:true},segments,false,now);}
 return state;
}

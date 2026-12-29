const yt=(id)=>'https://www.youtube.com/watch?v='+id;
// Curated source links; open externally on demand, no embedded trackers/downloads.
export const VIDEOS=[
['pullup','Техника подтягиваний','Calisthenicmovement',yt('eGo4IYlbE5g'),'Амплитуда, лопатки и чистые повторения'],
['wide-pullup','Варианты хвата на турнике','Антон Кучумов / WorkOutRussia',yt('8_NC1jgVf4Q'),'Разнообразие хватов; не нужно брать экстремально широко'],
['band-pullup','Подтягивания для начинающих','FitnessFAQs',yt('GyBVkt-VgwE'),'Помощь резины и техника; не делать максимум ежедневно'],
['pushup','Техника отжиманий','Calisthenicmovement',yt('IODxDxX7oi4'),'Основы и частые ошибки'],
['incline-pushup','Подводящие отжимания','FitnessFAQs',yt('-WXc4E-zcao'),'Регрессии на высокой опоре'],
['dip','Техника брусьев','Calisthenicmovement',yt('2z8JmcrW-As'),'Контроль глубины и плеч'],
['lsit','Прогрессии L-sit','GMB Fitness',yt('BbAkWxDZKIM'),'Опора, группировка, полный L-sit'],
['front-lever','Прогрессии переднего виса','FitnessFAQs',yt('AGhb8V8M758'),'От группировки до полного элемента; после базы'],
['handstand','Стойка на руках','GMB Fitness',yt('Y3FSeSecjKA'),'Работа у стены, выход и баланс'],
['hspu','Подводящие к отжиманиям в стойке','FitnessFAQs',yt('2fY3DHUZLOs'),'Вертикальный жим и регрессии'],
['hollow-hold','Контроль корпуса в лодочке','GMB Fitness',yt('LlDNef_Ztsc'),'Сохранение поясничного контакта с полом'],
['low-impact-cardio','Кардио без прыжков','Fitness Blender',yt('8A6Uai5sQVw'),'Вариант лёгкого кардио'],
['muscle-up','Пять подводящих к строгому выходу','Pamela Gagnon',yt('0XfnxDF8WnY'),'После уверенных подтягиваний и брусьев'],
['warmup','Общая лёгкая разминка','Fitness Blender',yt('hsGgI0ThLG8'),'Динамическая разминка без прыжков'],
['cooldown','Лёгкая заминка и растяжка','Fitness Blender',yt('i9u-svNHgao'),'Плавные упражнения; без боли'],
['wrist-rock','Мобильность кистей','GMB Fitness','https://gmb.io/WRISTS/','Перед стойками и упорами'],
].map(([exId,title,author,url,note],i)=>({id:'source-'+i,exId,title,author,url,note}));
export const safeVideoUrl=(url)=>{try{const u=new URL(url);return u.protocol==='https:'&&!u.username&&!u.password&&['youtube.com','www.youtube.com','youtu.be','m.youtube.com','instagram.com','www.instagram.com','tiktok.com','www.tiktok.com','vm.tiktok.com','vt.tiktok.com','gmb.io','fitnessblender.com','www.fitnessblender.com','performanceplusprogramming.com'].includes(u.hostname);}catch{return false}};

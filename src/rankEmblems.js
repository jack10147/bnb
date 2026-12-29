// Winter Arc — original rank insignia system. All artwork is deterministic,
// vector-native and independent of user records. The computed level alone
// controls locked/unlocked state; no new achievements are stored.
const family=(material,hue,endHue,saturation,shell,crest,ornament)=>({material,hue,endHue,saturation,shell,crest,ornament});
export const RANK_FAMILIES=[
 family('Сталь',142,174,42,'M50 9 82 19 88 46 79 72 50 94 21 72 12 46 18 19Z','M35 33 50 22 65 33 M42 34 50 28 58 34','tabs'),
 family('Нефрит',91,148,72,'M50 5 82 17 94 43 86 75 50 96 14 75 6 43 18 17Z','M39 34 50 20 61 34 M34 32 44 22 M66 32 56 22','fins'),
 family('Лазурит',172,214,82,'M50 4 92 28 92 69 50 97 8 69 8 28Z','M50 19 63 31 50 38 37 31Z M41 28 50 25 59 28','chevrons'),
 family('Аметист',240,296,82,'M50 5 76 12 93 32 86 66 50 98 14 66 7 32 24 12Z','M32 35 41 23 50 29 59 23 68 35 M41 35 50 21 59 35','wings'),
 family('Бронза',27,53,88,'M50 5 82 14 91 37 82 70 62 83 50 98 38 83 18 70 9 37 18 14Z','M31 34 38 23 50 28 62 23 69 34 M40 34 50 18 60 34','blades'),
 family('Инферно',352,22,92,'M50 3 62 11 83 10 94 29 86 52 90 68 50 98 10 68 14 52 6 29 17 10 38 11Z','M37 35 44 25 45 36 55 17 56 29 65 24 62 35','fire'),
 family('Пульсар',303,341,87,'M50 3 74 13 86 25 97 43 88 66 67 79 50 98 33 79 12 66 3 43 14 25 26 13Z','M50 17 55 26 65 28 57 34 59 39 50 35 41 39 43 34 35 28 45 26Z','halo'),
 family('Платина',189,232,49,'M50 2 72 12 88 15 96 35 91 60 82 76 50 98 18 76 9 60 4 35 12 15 28 12Z','M34 34 39 23 50 29 61 23 66 34 M50 17 56 25 50 30 44 25Z','feathers'),
 family('Корона',42,69,93,'M50 3 62 13 81 10 95 26 92 48 98 61 82 77 65 83 50 98 35 83 18 77 2 61 8 48 5 26 19 10 38 13Z','M31 35 34 23 44 29 50 17 56 29 66 23 69 35Z M38 38H62','crown'),
 family('Сингулярность',275,348,88,'M50 2 65 11 87 9 98 27 90 48 99 65 81 78 65 83 50 99 35 83 19 78 1 65 10 48 2 27 13 9 35 11Z','M29 34 40 23 45 29 50 16 55 29 60 23 71 34 M38 37 50 32 62 37','cosmic'),
];
export function rankSpec(level){
 const normalized=Math.max(1,Math.min(100,Math.floor(Number(level)||1)));
 const familyIndex=Math.floor((normalized-1)/10),step=(normalized-1)%10+1,f=RANK_FAMILIES[familyIndex];
 const distance=((f.endHue-f.hue+540)%360)-180;
 const hue=((f.hue+distance*(step-1)/9)+360)%360;
 const accent=`hsl(${hue.toFixed(1)} ${f.saturation}% ${60+step*.8}%)`;
 const bright=`hsl(${(hue+familyIndex*4+16)%360} ${Math.min(100,f.saturation+10)}% ${82+step*.6}%)`;
 const dark=`hsl(${hue.toFixed(1)} ${Math.max(25,f.saturation*.55)}% 14%)`;
 const mid=`hsl(${hue.toFixed(1)} ${f.saturation*.7}% 36%)`;
 return {level:normalized,familyIndex,tier:familyIndex+1,step,material:f.material,accent,bright,mid,dark,shell:f.shell,crest:f.crest,ornament:f.ornament};
}
export const rankStatus=(rank,current)=>rank===current?'current':rank<current?'unlocked':'locked';
export const RANK_LEVELS=Array.from({length:100},(_,i)=>rankSpec(i+1));

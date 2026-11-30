import { readFile, writeFile } from 'node:fs/promises';

const source = await readFile(new URL('../src/data/activities.ts', import.meta.url), 'utf8');
const match = source.match(/const rows: \[string,string,number,number,string,string,string,string\]\[\] = (\[[\s\S]*?\n\]);\n\nconst descriptions/);
if (!match) throw new Error('Could not find the starter activity source rows');
const rows = Function(`return ${match[1]}`)();
const categorySlugs = {'آرامش':'calm','خلاقیت':'create','یادگیری':'learn','حرکت':'move','ارتباط':'together'};
const escape = value => `'${String(value).replaceAll("'", "''")}'`;
const values = rows.map(([title,category,duration,cost,location,moods,group,materials],index) => {
  const description = category==='آرامش' ? `${title} فرصتی کوتاه برای مکث و عوض‌کردن ریتم روز است. لازم نیست چیزی را کامل کنی؛ آرام پیش برو و هر وقت خواستی استراحت کن.`
    : category==='خلاقیت' ? `${title} یک تمرین بازیگوشانه برای ساختن چیزی از ایده‌های خودت است. نسخه‌ی اول لازم نیست بی‌نقص باشد؛ کنجکاوی از نتیجه مهم‌تر است.`
    : category==='یادگیری' ? `در ${title} با یک موضوع کوچک و جالب روبه‌رو می‌شوی و در چند دقیقه نکته‌ای تازه یاد می‌گیری. اگر لازم شد از منبع قابل‌اعتماد یا همراه آگاه کمک بگیر.`
    : category==='حرکت' ? `${title} راهی ملایم برای جنب‌وجوش و تغییر حال‌وهواست. شدت را با توان بدنت هماهنگ کن، در جای امن بمان و اگر ناراحتی احساس کردی توقف کن.`
    : `${title} فرصتی ساده برای گفت‌وگو یا همکاری با آدم‌های مورداعتماد است. همه می‌توانند بدون فشار همراه شوند و هرکس به یک اندازه فرصت داشته باشد.`;
  const instructions = category==='آرامش' ? ['وسایل لازم را آماده کن و جایی راحت پیدا کن.','چند دقیقه با توجه به حواس یا فکرهایت پیش برو؛ قرار نیست چیزی را درست کنی.','در پایان یک نفس آرام بکش و تصمیم بگیر ادامه بدهی یا نه.']
    : category==='خلاقیت' ? ['وسایل را دم دست بگذار و زمان کوتاهی برای شروع انتخاب کن.','با اولین ایده‌ی کوچک شروع کن و اجازه بده نسخه‌ی اول عجیب یا ناتمام باشد.','اگر خواستی یک جزئیات تازه اضافه کن و اثر را برای خودت نگه دار.']
    : category==='یادگیری' ? ['موضوع را انتخاب کن و منبع یا همراه مطمئنی کنار دستت داشته باش.','ده تا بیست دقیقه کنجکاوانه پیش برو و نکته‌های جالب را یادداشت کن.','در پایان دانسته‌ات را با یک جمله برای خودت توضیح بده.']
    : category==='حرکت' ? ['محیط اطرافت را از مانع خالی کن و لباس راحت بپوش.','آرام شروع کن و حرکت‌ها را مطابق توان بدنت تنظیم کن.','آب بنوش؛ اگر درد یا سرگیجه داشتی همان‌جا توقف کن.']
    : ['یک یا چند نفر مورداعتماد را دعوت کن و قواعد ساده را بگو.','نوبتی پیش برو تا همه فرصت برابر برای شرکت‌کردن داشته باشند.','در پایان از هرکس بپرس کدام بخش را بیشتر دوست داشت.'];
  const materialArray = materials === 'هیچ' ? '{}' : `{${materials.split('، ').map(v=>`"${v.replaceAll('"','\\"')}"`).join(',')}}`;
  return `(${escape(`00000000-0000-4000-8000-${String(index+1).padStart(12,'0')}`)}::uuid,${escape(title)},(select id from public.categories where slug=${escape(categorySlugs[category])}),${escape(description)},${escape(JSON.stringify(instructions))}::jsonb,${duration},${cost},${escape(location)},${escape(`{${moods.split(',').map(x=>`"${x}"`).join(',')}}`)}::text[],${escape(category==='حرکت'?'زیاد':category==='آرامش'?'کم':'متوسط')},${escape(group)},${escape(materialArray)}::text[],true,true,null)`;
}).join(',\n');
const sql=`insert into public.activities(id,title,category_id,description,instructions,duration_minutes,cost,location,moods,energy,group_size,materials,age_safe,is_public,created_by) values\n${values}\non conflict (title) where created_by is null do nothing;\n`;
const migrationPath = new URL('../supabase/migrations/20261130000000_product_schema.sql', import.meta.url);
const migration = await readFile(migrationPath,'utf8');
await writeFile(migrationPath, migration+`\ncreate unique index if not exists activities_starter_title_unique on public.activities(title) where created_by is null;\n\n`+sql);
console.log(`Seeded ${rows.length} starter activities into the migration.`);

import { readFile, writeFile } from 'node:fs/promises';

const source = await readFile(new URL('../src/data/activity-details.ts', import.meta.url), 'utf8');
const match = source.match(/export const activityDetails: ActivityDetail\[\] = (\[[\s\S]*\n\]);/);
if (!match) throw new Error('Could not parse curated activity details');
const details = Function(`return ${match[1]}`)();
if (details.length !== 81) throw new Error(`Expected 81 activity details, found ${details.length}`);
const quote = value => `'${String(value).replaceAll("'", "''")}'`;
const values = details.map((detail,index) => {
  const id = `00000000-0000-4000-8000-${String(index+1).padStart(12,'0')}`;
  return `(${quote(id)}::uuid,${quote(detail.description)},${quote(JSON.stringify(detail.instructions))}::jsonb)`;
}).join(',\n');
const sql = `update public.activities as a\nset description=v.description, instructions=v.instructions\nfrom (values\n${values}\n) as v(id,description,instructions)\nwhere a.id=v.id;\n`;
await writeFile(new URL('../supabase/migrations/20261130000003_curated_starter_activities.sql', import.meta.url), sql);
console.log(`Wrote curated descriptions and instructions for ${details.length} starter activities.`);

// import sql from 'better-sqlite3';
// import slugify from 'slugify';
// import xss from 'xss';
// import fs from'node:fs';
// const db = sql('meals.db');

// export async function getMeals(){
//   await new Promise((resolve)=>setTimeout(resolve,2000));
//     return db.prepare('SELECT * FROM meals').all();
//     //for multiple rows(fetching) .all(), for single row(fetching) .get(), .run for inserting data 
// }

// export function getMeal(slug){
//     return db.prepare('SELECT * FROM meals WHERE slug=?').get(slug);
// }

// export async function saveMeal(meal){
//  meal.slug=slugify(meal.title,{lower:true});
//  meal.instructions=xss(meal.instructions);

//  const extension=meal.image.name.split('.').pop();
//  const fileName=`${meal.slug}.${extension}`;

//  const stream=fs.createWriteStream(`public/images/${fileName}`);
//  const bufferedImage=await meal.image.arrayBuffer();
//  stream.write(Buffer.from(bufferedImage),(error)=>{
//   if(error){
//     throw new Error('Saving Image failed!');
//   }
//  });
//  meal.image=`/images/${fileName}`
//  db.prepare(`
//   INSERT INTO meals
//     (title,summary,instructions,creator,creator_email,image,slug)
//     VALUES(
//     @title,
//     @summary,
//     @instructions,
//     @creator,
//     @creator_email,
//     @image,
//     @slug
//     )
//   `).run(meal);
// }
import sql from 'better-sqlite3';
import slugify from 'slugify';
import xss from 'xss';
import fs from 'node:fs/promises';
import path from 'node:path';

const db = sql('meals.db');

export async function getMeals() {
  await new Promise((resolve) => setTimeout(resolve, 2000));
  return db.prepare('SELECT * FROM meals').all();
}

export function getMeal(slug) {
  return db.prepare('SELECT * FROM meals WHERE slug = ?').get(slug);
}

function slugExists(slug) {
  const row = db.prepare('SELECT 1 FROM meals WHERE slug = ? LIMIT 1').get(slug);
  return !!row;
}

function makeUniqueSlug(baseSlug) {
  let slug = baseSlug;
  let counter = 2;
  while (slugExists(slug)) {
    slug = `${baseSlug}-${counter}`;
    counter++;
  }
  return slug;
}

export async function saveMeal(meal) {
  const baseSlug = slugify(String(meal.title ?? ''), { lower: true, strict: true });
  const uniqueSlug = makeUniqueSlug(baseSlug);

  const safeInstructions = xss(String(meal.instructions ?? ''));

  let imagePath = '';
  const image = meal.image;

  if (image && typeof image === 'object' && typeof image.arrayBuffer === 'function') {
    const extension = String(image.name || '').split('.').pop() || 'jpg';
    const fileName = `${uniqueSlug}.${extension}`;

    const publicDir = path.join(process.cwd(), 'public', 'images');
    await fs.mkdir(publicDir, { recursive: true });

    const bufferedImage = Buffer.from(await image.arrayBuffer());
    await fs.writeFile(path.join(publicDir, fileName), bufferedImage);

    imagePath = `/images/${fileName}`;
  } else if (typeof image === 'string') {
    imagePath = image;
  }

  const dbMeal = {
    title: String(meal.title ?? ''),
    summary: String(meal.summary ?? ''),
    instructions: safeInstructions,
    creator: String(meal.creator ?? ''),
    creator_email: String(meal.creator_email ?? ''),
    image: String(imagePath ?? ''),
    slug: String(uniqueSlug),
  };

  db.prepare(`
    INSERT INTO meals
      (title, summary, instructions, creator, creator_email, image, slug)
    VALUES
      (@title, @summary, @instructions, @creator, @creator_email, @image, @slug)
  `).run(dbMeal);
}



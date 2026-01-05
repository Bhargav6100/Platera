// import sql from 'better-sqlite3';
// import slugify from 'slugify';
// import xss from 'xss';
// import fs from 'node:fs/promises';
// import path from 'node:path';

// const db = sql('meals.db');

// export async function getMeals() {
//   await new Promise((resolve) => setTimeout(resolve, 2000));
//   return db.prepare('SELECT * FROM meals').all();
// }

// export function getMeal(slug) {
//   return db.prepare('SELECT * FROM meals WHERE slug = ?').get(slug);
// }

// function slugExists(slug) {
//   const row = db.prepare('SELECT 1 FROM meals WHERE slug = ? LIMIT 1').get(slug);
//   return !!row;
// }

// function makeUniqueSlug(baseSlug) {
//   let slug = baseSlug;
//   let counter = 2;
//   while (slugExists(slug)) {
//     slug = `${baseSlug}-${counter}`;
//     counter++;
//   }
//   return slug;
// }

// export async function saveMeal(meal) {
//   const baseSlug = slugify(String(meal.title ?? ''), { lower: true, strict: true });
//   const uniqueSlug = makeUniqueSlug(baseSlug);

//   const safeInstructions = xss(String(meal.instructions ?? ''));

//   let imagePath = '';
//   const image = meal.image;

//   if (image && typeof image === 'object' && typeof image.arrayBuffer === 'function') {
//     const extension = String(image.name || '').split('.').pop() || 'jpg';
//     const fileName = `${uniqueSlug}.${extension}`;

//     const publicDir = path.join(process.cwd(), 'public', 'images');
//     await fs.mkdir(publicDir, { recursive: true });

//     const bufferedImage = Buffer.from(await image.arrayBuffer());
//     await fs.writeFile(path.join(publicDir, fileName), bufferedImage);

//     imagePath = `/images/${fileName}`;
//   } else if (typeof image === 'string') {
//     imagePath = image;
//   }

//   const dbMeal = {
//     title: String(meal.title ?? ''),
//     summary: String(meal.summary ?? ''),
//     instructions: safeInstructions,
//     creator: String(meal.creator ?? ''),
//     creator_email: String(meal.creator_email ?? ''),
//     image: String(imagePath ?? ''),
//     slug: String(uniqueSlug),
//   };

//   db.prepare(`
//     INSERT INTO meals
//       (title, summary, instructions, creator, creator_email, image, slug)
//     VALUES
//       (@title, @summary, @instructions, @creator, @creator_email, @image, @slug)
//   `).run(dbMeal);
// }
import slugify from 'slugify';
import xss from 'xss';
import { supabase } from './supabase';
function makeBaseSlug(title) {
  return slugify(String(title ?? ''), { lower: true, strict: true });
}

async function makeUniqueSlug(baseSlug) {
  let slug = baseSlug;
  let counter = 2;

  // Check if slug exists; if yes, suffix -2, -3...
  while (true) {
    const { data } = await supabase
      .from('meals')
      .select('slug')
      .eq('slug', slug)
      .maybeSingle();

    if (!data) return slug;
    slug = `${baseSlug}-${counter}`;
    counter++;
  }
}

async function uploadMealImage(file, slug) {
  // file is a web File from formData.get('image')
  const ext = (file.name?.split('.').pop() || 'jpg').toLowerCase();
  const fileName = `${slug}-${Date.now()}.${ext}`;
  const filePath = `meals/${fileName}`;

  const arrayBuffer = await file.arrayBuffer();
  const buffer = new Uint8Array(arrayBuffer);

  const { error: uploadError } = await supabase.storage
    .from('meal-images')
    .upload(filePath, buffer, {
      contentType: file.type || 'image/jpeg',
      upsert: false
    });

  if (uploadError) {
    throw new Error(uploadError.message);
  }

  // Public URL (because bucket is public)
  const { data } = supabase.storage.from('meal-images').getPublicUrl(filePath);
  return data.publicUrl;
}

export async function getMeals() {
  const { data, error } = await supabase
    .from('meals')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function getMeal(slug) {
  const { data, error } = await supabase
    .from('meals')
    .select('*')
    .eq('slug', slug)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data;
}

export async function saveMeal(meal) {
  const baseSlug = makeBaseSlug(meal.title);
  const slug = await makeUniqueSlug(baseSlug);

  const safeInstructions = xss(String(meal.instructions ?? ''));

  // Upload image to Supabase Storage -> get public URL string
  let imageUrl = '';
  const imageFile = meal.image;

  if (!imageFile || typeof imageFile === 'string' || imageFile.size === 0) {
    throw new Error('Invalid image');
  }

  imageUrl = await uploadMealImage(imageFile, slug);

  const row = {
    title: String(meal.title ?? ''),
    summary: String(meal.summary ?? ''),
    instructions: safeInstructions,
    creator: String(meal.creator ?? ''),
    creator_email: String(meal.creator_email ?? ''),
    image: imageUrl,
    slug
  };

  const { error } = await supabase.from('meals').insert(row);
  if (error) throw new Error(error.message);

  return slug;
}



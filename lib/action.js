
'use server';

import { redirect } from 'next/navigation';
import { saveMeal } from './meals';

export async function shareMeals(prevState, formData) {
  const isInvalid = (v) => !v || String(v).trim() === '';

  const meal = {
    title: formData.get('title'),
    summary: formData.get('summary'),
    instructions: formData.get('instructions'),
    image: formData.get('image'),
    creator: formData.get('name'),
    creator_email: formData.get('email'),
  };

  if (
    isInvalid(meal.title) ||
    isInvalid(meal.summary) ||
    isInvalid(meal.instructions) ||
    isInvalid(meal.creator) ||
    isInvalid(meal.creator_email) ||
    !String(meal.creator_email).includes('@') ||
    !meal.image ||
    meal.image.size === 0
  ) {
    return { message: 'Invalid input. Please check all fields.' };
  }

  try {
    await saveMeal(meal);
  } catch (e) {
    return { message: e?.message || 'Failed to save meal.' };
  }

  redirect('/meals');
}

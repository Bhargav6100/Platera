//      'use server';
// import { saveMeal } from "./meals";
// import { redirect } from "next/dist/server/api-utils";
// export async function shareMeals(prevState,formData){
//     function isValid(text){
//         return !text || text.trim()==='';
//     }
//     const meal = {
//         title: formData.get('title'),
//         summary: formData.get('summary'),
//         instructions: formData.get('instructions'),
//         image: formData.get('image'),
//         creator: formData.get('name'),
//         creator_email: formData.get('email')        
//      };
//      if(isValid(meal.title)
//     || isValid(meal.summary) 
//     || isValid(meal.instructions) 
//     || isValid(meal.creator)
//     || isValid(meal.creator_email)
//     || !meal.creator_email.includes('@')
//     || !meal.image || meal.image.size===0){
//         return {message: 'Invalid Input'};
//     }

//      await saveMeal(meal);
//      redirect('/meals');
//   }
'use server';

import { saveMeal } from './meals';
import { redirect } from 'next/navigation';

export async function shareMeals(prevState, formData) {
  function isInvalid(text) {
    return !text || text.trim() === '';
  }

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
    !meal.creator_email.includes('@') ||
    !meal.image ||
    meal.image.size === 0
  ) {
    return { message: 'Invalid input. Please check all fields.' };
  }

  await saveMeal(meal);

  // ✅ App Router redirect (correct)
  redirect('/meals');
}

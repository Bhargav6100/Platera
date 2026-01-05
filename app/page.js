import Link from 'next/link';
import classes from './page.module.css';
import ImageSlideshow from '@/Components/Images/Image-slideshow';
export default function Home() {
  return (
    <>
      <header className={classes.header}>
        <div className={classes.slideshow}>
          <ImageSlideshow/>
        </div>
        <div>
          <div className={classes.hero}>
            <h1>Platera — Where Recipes Meet People</h1>
           <p>Discover, cook, and share meals from kitchens around the world.</p>
          </div>
          <div className={classes.cta}>
            <Link href="/community">Join the Community</Link>
            <Link href="/meals">Explore Meals</Link>
          </div>
        </div>
      </header>
      <main>
        <section className={classes.section}>
          <h2>How it works</h2>
          <p>Platera is a community-driven space where food lovers share what they cook and love.</p>
          <p>
            Explore recipes created by real people, follow clear step-by-step instructions, and discover meals from different cultures and kitchens. When inspiration strikes, share your own recipe and let others experience your cooking.
          </p>
          <p>
           Platera keeps things simple, visual, and personal — so you can focus on enjoying food, not searching endlessly.
          </p>
        </section>

        <section className={classes.section}>
          <h2>Why Platera?</h2>
          <p>Because food is better when it’s shared.</p>
          <p>
           Platera goes beyond generic recipe websites by highlighting the people 
           behind each dish. Every recipe reflects a real story, a personal touch, 
           and a genuine love for cooking.
          </p>
          <p>
           Connect with like-minded food enthusiasts, discover authentic meals, and turn everyday cooking into a shared experience.
          </p>
        </section>
      </main>
    </>
  );
}
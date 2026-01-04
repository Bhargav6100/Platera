import logo from '@/assets/logo.png'
import Link from 'next/link'
import classes from './main.header.module.css'
import NavLink from '../NavLink'
export default function Mainheader(){
  return(
        <header className={classes.header}>
      <Link className={classes.logo} href="/">
      <img src={logo.src} alt="A plate with food on it"></img>
      Platera
      </Link>
      <nav className={classes.nav}>
        <ul>
          <li>
          <NavLink href='/meals'>Browse Meals</NavLink>
          </li>
          <li>
           <NavLink href='/community'>Foodies Community</NavLink>
          </li>
        </ul>
      </nav>
        </header>
    )
}
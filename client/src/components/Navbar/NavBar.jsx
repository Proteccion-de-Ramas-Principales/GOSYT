import "./NavBar.css";
import { NavLink } from "react-router-dom";
import { useState } from "react";


export const NavBar = () => {

    const [menuOpen, setMenuOpen] = useState(false);

    const toggleMenu = () => {
        console.log("Menu toggled");
        setMenuOpen(!menuOpen);
    }

    return (
        <nav className="navbar">
            <button className="menu-toggle" onClick={toggleMenu}>
                ☰
            </button>


            <ul className={`navbar-list${menuOpen ? "show" : ""}`}>
                <li >
                    <NavLink to="/">Inicio</NavLink>
                </li>
                <li style={{listStyle: 'none'}}>
                    <NavLink to="/Dummy">DummyJson</NavLink>
                </li>
                <li style={{listStyle: 'none'}}>
                    <NavLink to="/miapi">My Api</NavLink>
                </li>
                <li style={{listStyle: 'none'}}>
                    <NavLink to="/login">Login</NavLink>
                </li>
                
            </ul>
        </nav>
    )
}


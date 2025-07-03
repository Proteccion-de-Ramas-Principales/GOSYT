// import "./NavBar.css";
import { NavLink } from "react-router-dom";
//import { useState } from "react";


export const NavBar = () => {

    // const [menuOpen, setMenuOpen] = useState(false);

    // const toggleMenu = () => {
    //     console.log("Menu toggled");
    //     setMenuOpen(!menuOpen);
    // }

    return (
        <nav className="navbar">
            {/* <button className="menu-toggle" onClick={toggleMenu}>
                ☰
            </button> */}


            <ul className="navbar-list">
                <li >
                    <NavLink  className="navlink" to="/">Inicio</NavLink>
                </li>
                <li style={{listStyle: 'none'}}>
                    <NavLink className="navlink"  to="/Dummy">DummyJson</NavLink>
                </li>
                <li style={{listStyle: 'none'}}>
                    <NavLink className="navlink"  to="/miapi">My Api</NavLink>
                </li>
                <li style={{listStyle: 'none'}}>
                    <NavLink className="navlink"  to="/login">Login</NavLink>
                </li>
                
            </ul>
        </nav>
    )
}


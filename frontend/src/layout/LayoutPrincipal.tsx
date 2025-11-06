import Nav from "../components/HomePrincipal/Nav"
import Footer from "../components/HomePrincipal/Footer"   
import { Outlet } from "react-router-dom"

export default function LayoutPrincipal() {
    return (
        <>
            <Nav />
                <main>
                    <Outlet/>
                </main>    
            <Footer />
        </>

    )
}

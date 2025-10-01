import Nav from "../components/Home/Nav"
import Footer from "../components/Home/Footer"   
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

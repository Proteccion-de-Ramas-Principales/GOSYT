import Nav from "../components/Home/Nav"
import Footer from "../components/Home/Footer"   
import { Outlet } from "react-router-dom"

export default function Layout() {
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

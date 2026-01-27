import Nav from "../components/landing/Nav"
import Footer from "../components/landing/Footer"
import { Outlet } from "react-router-dom"

export default function LayoutPrincipal() {
    return (
        <>
            <Nav />
            <main>
                <Outlet />
            </main>
            <Footer />
        </>

    )
}

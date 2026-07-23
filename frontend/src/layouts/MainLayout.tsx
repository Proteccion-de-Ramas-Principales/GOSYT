import Nav from "../components/landing/Nav"
import Footer from "../components/landing/Footer"
import { Outlet } from "react-router-dom"

export default function MainLayout() {
    return (
        <div className="min-h-screen flex flex-col">
            <Nav />
            <main className="flex-1 bg-brand-bg">
                <Outlet />
            </main>
            <Footer />
        </div>
    )
}

import Nav from "../components/landing/Nav"
import Footer from "../components/landing/Footer"
import { Outlet } from "react-router-dom"

export default function MainLayout() {
    return (
        <div className="min-h-screen flex flex-col overflow-x-hidden">
            <Nav />
            <main className="flex-1 bg-brand-bg overflow-x-hidden">
                <Outlet />
            </main>
            <Footer />
        </div>
    )
}

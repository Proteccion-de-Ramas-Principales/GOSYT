import { Hero } from "../../components/landing/Hero"
import { AI } from "../AI"
import { Benefits } from "./Benefits"
import { Dashboard } from "./Dashboard"
import { Problem } from "./Problem"
import { Solution } from "./Solution"
import { Testimonials } from "./Testimonials"

export default function HomePrincipal() {
    return (
        <>
          <Hero />
          <Problem/>
          <Solution/>
          <AI/> 
          <Dashboard/>
          <Benefits/>
          <Testimonials/>
        </>
    )
}
 
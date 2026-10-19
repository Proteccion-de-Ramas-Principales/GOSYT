import { Hero } from "../../components/landing/Hero"
import { Benefits } from "./Benefits"
import { CTA } from "./CTA"
import { Dashboard } from "./Dashboard"
import { Pricing } from "./Princing"
import { Problem } from "./Problem"
import { Solution } from "./Solution"
import { Testimonials } from "./Testimonials"

export default function HomePrincipal() {
    return (
        <>
          <Hero />
          <Problem/>
          <Solution/>
           
          <Dashboard/>
          <Benefits/>
          <Testimonials/>
          <Pricing/>
          <CTA/>
        </>
    )
}
 
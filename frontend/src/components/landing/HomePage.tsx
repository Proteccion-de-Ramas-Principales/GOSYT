import { Hero } from "../../components/landing/Hero"
import { AI } from "../AI"
import { Problem } from "./Problem"
import { Solution } from "./Solution"

export default function HomePrincipal() {
    return (
        <>
          <Hero />
          <Problem/>
          <Solution/>
          <AI/> 
        </>
    )
}
 
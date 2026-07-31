
import { Link } from "react-router-dom";
import Button from "../common/Button";
export interface NavMobileProps {
  links: { label: string; href: string }[];
  isOpen: boolean
  openModal: () => void;
}

export default function NavMobile({ links, isOpen, openModal }: NavMobileProps) {

  return (
    <div className={`${isOpen ? "block" : "hidden"} md:hidden glass rounded-2xl px-5 py-3 mt-2 w-75 ml-2`}>
      <div>
        <nav className="flex flex-col items-center gap-2 text-sm text-muted-foreground ">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="hover:text-[#00A4C4] transition-colors border-b"
            >
              {l.label}
            </a>
          ))}
        </nav>
        <div className=" flex  flex-col gap-2 items-center  mt-4">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="lg:inline-flex border "
                    >
                      <Link to="/login">Iniciar sesión</Link>
                    </Button>
                    <Button
                      size="sm"
                      onClick={openModal}
                      className="bg-gradient-brand text-primary-foreground shadow-elegant hover:opacity-95"
                    >
                      Solicitar Demo
                    </Button>
                  </div>
      </div>
    </div>
  );
}

// import Image from "next/image"
import Link from "next/link"
import { Button } from "./ui/button"

const Header = () => {
  return (
    <header className="flex items-center justify-between font-sans bg-background border-b border-border p-4 w-full">
      <div className="flex items-center gap-2">
        <Link href="/">
          <h1 className="text-2xl font-bold font-sans text-foreground">Castify</h1>
        </Link>
      </div>
      <div className="flex items-center gap-2">
        <Button variant="outline">Connexion</Button>
        <Button variant="outline">Inscription</Button>
      </div>
    </header>
  )
}

export default Header
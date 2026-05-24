import Link from "next/link"
import { Button } from "./ui/button"
import { ThemeToggle } from "./ThemeToggle"

const Header = () => {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-background/80 backdrop-blur-sm">
      <div className="mx-auto flex max-w-225 items-center justify-between px-4 py-3">
        <Link href="/">
          <h1 className="text-2xl font-bold font-sans text-foreground">Castify</h1>
        </Link>
        <div className="flex items-center gap-2">
          <Button variant="outline">Connexion</Button>
          <Button variant="outline">Inscription</Button>
          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}

export default Header
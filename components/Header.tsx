// import Image from "next/image"
import Link from "next/link"
import { Button } from "./ui/button"

const Header = () => {
  return (
    <header className="flex items-center justify-between font-sans bg-white border-b p-4 w-full">
      <div className="flex items-center gap-2">
        {/* <Image src="/logo.svg" alt="Castify" width={100} height={100} /> */}
        <Link href="/">
          <h1 className="text-2xl font-bold font-sans text-gray-900">Castify</h1>
        </Link>
      </div>
      <div className="flex items-center gap-2">
        <Button variant="outline">Login</Button>
        <Button variant="outline">Register</Button>
        
      </div>
    </header>
  )
}

export default Header
import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import logoAsset from "@/assets/turbofilmes.png.asset.json";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";

const navItems: { to: "/" | "/sobre" | "/planos" | "/duvidas"; label: string; exact?: boolean }[] = [
  { to: "/", label: "Início", exact: true },
  { to: "/sobre", label: "Como funciona" },
  { to: "/planos", label: "Planos" },
  { to: "/duvidas", label: "Dúvidas Frequentes" },
];


export function SiteHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-xl">
      <div className="container relative mx-auto flex h-16 items-center justify-between gap-4 px-4">
        <Link to="/" className="flex min-w-0 items-center gap-2">
          <img src={logoAsset.url} alt="Turbo Filmes" className="h-9 w-auto shrink-0 sm:h-10" />
          <span className="truncate text-base font-bold text-primary sm:text-lg">Turbo Filmes</span>
        </Link>

        <nav className="absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 items-center gap-6 text-sm font-medium md:flex">
          {navItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="text-foreground/80 hover:text-primary transition"
              activeOptions={item.exact ? { exact: true } : undefined}
              activeProps={{ className: "text-primary" }}
            >
              {item.label}
            </Link>
          ))}
          <Button asChild size="sm" className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm">
            <Link to="/Conecte-se">Área do Assinante</Link>
          </Button>
        </nav>

        <div className="flex justify-end">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden shrink-0"
                aria-label="Abrir menu"
              >
                <Menu className="h-6 w-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72 bg-background border-border/40">
              <SheetTitle className="sr-only">Menu</SheetTitle>
              <div className="flex items-center gap-2 mb-8 mt-2">
                <img src={logoAsset.url} alt="Turbo Filmes" className="h-9 w-auto" />
                <span className="text-lg font-bold text-primary">Turbo Filmes</span>
              </div>
              <nav className="flex flex-col gap-1 text-base font-medium">
                {navItems.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setOpen(false)}
                    className="rounded-md px-3 py-3 text-foreground/80 hover:text-primary hover:bg-card/60 transition"
                    activeOptions={item.exact ? { exact: true } : undefined}
                    activeProps={{ className: "text-primary bg-card/60" }}
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
              <div className="mt-4 px-3">
                <Button asChild className="w-full bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm">
                  <Link to="/Conecte-se" onClick={() => setOpen(false)}>
                    Área do Assinante
                  </Link>
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
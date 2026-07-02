import { Link } from "@tanstack/react-router";
import logoAsset from "@/assets/turbofilmes.png.asset.json";

export function SiteFooter() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-border/40 bg-card/30 mt-20">
      <div className="container mx-auto px-4 py-10">
        <div className="grid gap-8 md:grid-cols-4 text-sm">
          <div>
            <div className="flex items-center gap-2">
              <img src={logoAsset.url} alt="Turbo Filmes" className="h-8 w-auto" />
            </div>
            <p className="mt-3 text-muted-foreground">
              Filmes, séries, animes e canais ao vivo em uma única assinatura.
            </p>
          </div>
          <div>
            <h4 className="font-semibold mb-3">Turbo Filmes</h4>
            <ul className="space-y-2 text-muted-foreground">
              <li>
                <Link to="/" className="hover:text-primary transition">Início</Link>
              </li>
              <li>
                <Link to="/sobre" className="hover:text-primary transition">Sobre</Link>
              </li>
              <li>
                <Link to="/planos" className="hover:text-primary transition">Planos</Link>
              </li>
              <li>
                <Link to="/duvidas" className="hover:text-primary transition">Dúvidas frequentes</Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-3">Atendimento</h4>
            <p className="text-muted-foreground">Seg a Sex, 08:30 às 22h</p>
            <p className="text-muted-foreground">meuplanotv@gmail.com</p>
          </div>
          <div>
            <p className="text-muted-foreground">
              © {currentYear}{'\u00a0'}Turbo Filmes. Todos os direitos reservados.
            </p>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-border/30 text-xs text-muted-foreground text-center space-y-2">
          <p>Esta página não tem qualquer vínculo com o Facebook S/A e suas empresas, apenas usamos a plataforma para promover os nossos produtos.</p>
          <p>Ao sair da plataforma, toda responsabilidade sobre produtos vendidos e ofertados é de inteira responsabilidade da nossa empresa.</p>
          <p>Não vendemos em marketplaces como: Mercado Livre, Shopee, Aliexpress, Facebook, OLX etc.</p>
        </div>
      </div>
    </footer>
  );
}
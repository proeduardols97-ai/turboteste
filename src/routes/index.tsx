import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { MoviesCarousel } from "@/components/movies-carousel";
import { Film, Tv2, Smartphone, Zap, ShieldCheck, MessageCircle } from "lucide-react";
import heroImg from "@/assets/hero-devices.jpg";

const WHATSAPP_URL = "https://wa.me/5512988325545?text=" + encodeURIComponent("Olá! Tenho interesse na Turbo Filmes.");

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Turbo Filmes — Filmes, séries e canais em uma assinatura" },
      { name: "description", content: "Tudo o que você quer assistir em uma única assinatura. Filmes, séries, animes e canais ao vivo na Turbo Filmes." },
      { property: "og:title", content: "Turbo Filmes — Filmes, séries e canais em uma assinatura" },
      { property: "og:description", content: "Tudo o que você quer assistir em uma única assinatura." },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="min-h-screen flex flex-col" style={{ background: "var(--gradient-hero)" }}>
      <SiteHeader />
      <main className="flex-1">
        {/* HERO */}
        <section className="container mx-auto px-4 py-16 md:py-24 grid md:grid-cols-2 gap-10 items-center">
          <div>
            <h1 className="text-4xl md:text-6xl font-bold leading-tight tracking-tight">
              Tudo o que você quer assistir,{" "}
              <span className="text-primary">agora em uma única assinatura.</span>
            </h1>
            <p className="mt-6 text-lg text-muted-foreground max-w-xl">
              Só na <strong className="text-foreground">Turbo Filmes</strong> você encontra o melhor conteúdo por um preço que cabe no seu bolso. Filmes, séries, animes e canais ao vivo — tudo em um lugar.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" className="bg-primary hover:bg-primary/90 text-base shadow-[var(--shadow-glow)]">
                <Link to="/planos">Quero assinar agora</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="text-base">
                <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
                  <MessageCircle className="mr-2 h-4 w-4" fill="currentColor" /> Fale no WhatsApp
                </a>
              </Button>
            </div>
          </div>
          <div className="relative">
            <img
              src={heroImg}
              alt="TV, tablet e celular exibindo filmes e séries"
              width={1280}
              height={960}
              className="w-full rounded-2xl shadow-2xl"
            />
          </div>
        </section>

        {/* FEATURES */}
        <section className="container mx-auto px-4 py-16">
          <h2 className="text-3xl md:text-4xl font-bold text-center">
            Filmes, séries e animes <span className="text-primary">imperdíveis</span>
          </h2>
          <p className="mt-3 text-center text-muted-foreground max-w-2xl mx-auto">
            Explore um universo de entretenimento com lançamentos, clássicos e atualizações constantes em alta qualidade.
          </p>
          <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Film, title: "+50.000 filmes e séries", desc: "Catálogo gigantesco e sempre atualizado." },
              { icon: Tv2, title: "Canais ao vivo", desc: "Esportes, notícias, infantil e muito mais." },
              { icon: Smartphone, title: "Em todos os dispositivos", desc: "TV, celular, tablet e computador." },
              { icon: Zap, title: "Qualidade 4K", desc: "Sem travamentos, com servidores premium." },
            ].map((f) => (
              <div key={f.title} className="rounded-xl border border-border/60 bg-card/60 p-6 backdrop-blur hover:border-primary/60 transition">
                <f.icon className="h-8 w-8 text-primary" />
                <h3 className="mt-4 font-semibold text-lg">{f.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{f.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <MoviesCarousel />

        {/* CTA */}
        <section className="container mx-auto px-4 py-16">
          <div className="rounded-3xl p-10 md:p-16 text-center" style={{ background: "var(--gradient-primary)" }}>
            <ShieldCheck className="h-10 w-10 mx-auto text-primary-foreground" />
            <h2 className="mt-4 text-3xl md:text-4xl font-bold text-primary-foreground">
              Pronto para assinar?
            </h2>
            <p className="mt-3 text-primary-foreground/90 max-w-xl mx-auto">
              Fale com a gente agora pelo WhatsApp e tire suas dúvidas sobre planos, instalação e canais disponíveis.
            </p>
            <Button asChild size="lg" variant="secondary" className="mt-6">
              <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
                <MessageCircle className="mr-2 h-4 w-4" fill="currentColor" /> Falar no WhatsApp
              </a>
            </Button>
          </div>
        </section>

        {/* STREAMING PLATFORMS */}
        <section className="bg-[#060b1a] py-14 md:py-20">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-xl md:text-2xl font-bold text-white mb-10">
              Tenha acesso ao conteúdo de vários serviços<br className="hidden sm:block" />
              de streaming em uma única plataforma!
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-6 items-center justify-items-center">
              {[
                "Netflix", "Disney+", "Max", "Prime Video",
                "Paramount", "Apple TV+", "Globoplay", "Telecine",
                "FOX Sports", "Sportv", "Premiere", "Combate",
                "Crunchyroll", "Cartoon Network", "Tooncast", "Discovery",
              ].map((name) => (
                <div
                  key={name}
                  className="flex items-center justify-center w-full h-12 px-3 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 transition text-white/90 font-semibold text-xs md:text-sm tracking-wide"
                >
                  {name}
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

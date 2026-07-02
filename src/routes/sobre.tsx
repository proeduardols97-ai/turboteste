import { createFileRoute } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Award, Users, Headphones } from "lucide-react";

export const Route = createFileRoute("/sobre")({
  head: () => ({
    meta: [
      { title: "Sobre — Turbo Filmes" },
      { name: "description", content: "Conheça a Turbo Filmes, a TV por assinatura que reúne filmes, séries e canais em um só lugar." },
      { property: "og:title", content: "Sobre — Turbo Filmes" },
      { property: "og:description", content: "Conheça a Turbo Filmes." },
    ],
  }),
  component: Sobre,
});

function Sobre() {
  return (
    <div className="min-h-screen flex flex-col" style={{ background: "var(--gradient-hero)" }}>
      <SiteHeader />
      <main className="flex-1 container mx-auto px-4 py-16 max-w-4xl">
        <h1 className="text-4xl md:text-5xl font-bold">Sobre a Turbo Filmes</h1>
        <p className="mt-6 text-lg text-muted-foreground">
          A Turbo Filmes nasceu para reunir, em uma única assinatura acessível, o que há de melhor em entretenimento: filmes em lançamento, séries de sucesso, animes, desenhos e canais ao vivo. Nossa missão é entregar uma experiência simples, estável e em alta qualidade para toda a família.
        </p>

        <div className="mt-12 grid md:grid-cols-3 gap-6">
          {[
            { icon: Award, title: "Qualidade premium", desc: "Streaming estável em até 4K com servidores otimizados." },
            { icon: Users, title: "Milhares de assinantes", desc: "Clientes satisfeitos em todo o Brasil." },
            { icon: Headphones, title: "Suporte humano", desc: "Atendimento próximo e ágil quando você precisar." },
          ].map((f) => (
            <div key={f.title} className="rounded-xl border border-border/60 bg-card/60 p-6">
              <f.icon className="h-8 w-8 text-primary" />
              <h3 className="mt-4 font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{f.desc}</p>
            </div>
          ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
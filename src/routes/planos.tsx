import { createFileRoute } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui/button";
import { Check, MessageCircle } from "lucide-react";

const WHATSAPP_URL = "https://wa.me/5512988325545?text=" + encodeURIComponent("Olá! Quero assinar a Turbo Filmes.");

export const Route = createFileRoute("/planos")({
  head: () => ({
    meta: [
      { title: "Planos — Turbo Filmes" },
      { name: "description", content: "Escolha o plano da Turbo Filmes que combina com você: mensal, trimestral ou anual." },
      { property: "og:title", content: "Planos — Turbo Filmes" },
      { property: "og:description", content: "Mensal, trimestral e semestral a partir de R$ 35,00." },
    ],
  }),
  component: Planos,
});

const plans = [
  {
    name: "Mensal",
    price: "R$ 35,00",
    period: "/mês",
    features: [
      "Conteúdos Completo",
      "Sem fidelidade",
      "1 tela",
      "+ de 50 mil conteúdos",
      "Canais Adultos (opcional)",
      "Qualidade SD/HD/FHD/4K",
    ],
  },
  {
    name: "Trimestral",
    price: "R$ 90,00",
    period: "/trimestre",
    highlight: true,
    features: [
      "Conteúdos Completo",
      "Sem fidelidade",
      "1 tela",
      "+ de 50 mil conteúdos",
      "Canais Adultos (opcional)",
      "Qualidade SD/HD/FHD/4K",
      "Economia de 14%",
    ],
  },
  {
    name: "Semestral",
    price: "R$ 195,00",
    period: "/semestral",
    features: [
      "Conteúdos Completo",
      "Sem fidelidade",
      "2 telas simultâneas",
      "+ de 50 mil conteúdos",
      "Canais Adultos (opcional)",
      "Qualidade SD/HD/FHD/4K",
    ],
  },
];

function Planos() {
  return (
    <div className="min-h-screen flex flex-col" style={{ background: "var(--gradient-hero)" }}>
      <SiteHeader />
      <main className="flex-1 container mx-auto px-4 py-16">
        <div className="text-center max-w-2xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-bold">Escolha seu plano</h1>
          <p className="mt-4 text-muted-foreground">
            Acesso a tudo o que a Turbo Filmes oferece. Cancele quando quiser. Compatível com todos os dispositivos, TV, celular etc.
          </p>
        </div>

        <div className="mt-12 grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {plans.map((p) => (
            <div
              key={p.name}
              className={`rounded-2xl border p-6 sm:p-8 flex flex-col ${
                p.highlight
                  ? "border-primary bg-card shadow-[var(--shadow-glow)] md:scale-105"
                  : "border-border/60 bg-card/60"
              }`}
            >
              {p.highlight && (
                <span className="self-start text-xs font-bold uppercase tracking-wider text-primary mb-2">
                  Mais popular
                </span>
              )}
              <h3 className="text-2xl font-bold">{p.name}</h3>
              <div className="mt-4 flex items-baseline">
                <span className="text-4xl font-bold">{p.price}</span>
                <span className="text-muted-foreground ml-1">{p.period}</span>
              </div>
              <ul className="mt-6 space-y-3 flex-1">
                {p.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm">
                    <Check className="h-5 w-5 text-primary flex-shrink-0" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <Button
                asChild
                className={`mt-8 ${p.highlight ? "bg-primary hover:bg-primary/90" : ""}`}
                variant={p.highlight ? "default" : "outline"}
              >
                <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
                  <MessageCircle className="mr-2 h-4 w-4" fill="currentColor" /> Assinar
                </a>
              </Button>
            </div>
          ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
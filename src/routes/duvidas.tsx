import { createFileRoute } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

const WHATSAPP_URL =
  "https://wa.me/5512988325545?text=" +
  encodeURIComponent("Olá! Tenho interesse na Turbo Filmes.");

const faqs = [
  {
    question: "O que é a Turbo Filmes?",
    answer:
      "A Turbo Filmes é sua plataforma de streaming definitiva, trazendo o melhor do entretenimento diretamente para você. Com uma vasta biblioteca de filmes, séries, esportes ao vivo e canais de TV, temos algo para todos os gostos. Aproveite acesso ilimitado, sem comerciais, atualizações constantes e exclusividades imperdíveis.",
  },
  {
    question: "O pagamento é mensal?",
    answer:
      "Para aproveitar todos os benefícios e conteúdos exclusivos da Turbo Filmes, é necessário assinar um plano. Oferecemos uma variedade de planos acessíveis para se adaptar às suas necessidades, incluindo opções mensais, trimestrais e semestrais. Assine agora e descubra um mundo de entretenimento sem interrupções!",
  },
  {
    question: "Como é a instalação?",
    answer:
      "Nosso sistema é muito simples de instalar. Ensinamos passo a passo detalhado para você conseguir acompanhar e colocar tudo para funcionar em poucos minutos.",
  },
  {
    question: "Tenho direito a quantos pontos de acesso?",
    answer:
      "Todos os planos dão direito a 2 pontos de acesso simultâneos. Você pode assistir em diferentes dispositivos ao mesmo tempo.",
  },
  {
    question: "Quais dispositivos são compatíveis com a Turbo Filmes?",
    answer:
      "Smart TV, TV BOX, Sistema Roku, Smartphone Android e iOS, Computador, Notebook, Chromecast 4 (Nova Geração), Fire TV Stick, Tablet, Mi TV Stick, Apple TV e toda a linha com sistema Android, Roku e iOS são compatíveis.",
  },
  {
    question: "Tem algum teste grátis?",
    answer:
      "Sim. Liberamos um teste grátis de 3horas. Para que possam conhecer nossa plataforma de streaming antes mesmo de assinar.",
  },
  {
    question: "Vantagens da Turbo Filmes?",
    answer:
      "Sem complicações: use a Turbo Filmes nos dispositivos que você já possui. Flexibilidade: assista ao conteúdo onde e quando quiser. Facilidade de instalação: basta baixar o aplicativo de acordo com o passo a passo que enviamos após a compra. Conteúdos: tenha acesso a tudo — canais, filmes e séries para você não perder nada.",
  },
  {
    question: "Tenho suporte na instalação e no pós-venda?",
    answer:
      "Sim! Contamos com uma equipe de especialistas prontos para te atender. Quando sua compra for efetuada, você receberá o link para falar direto com nosso suporte.",
  },
];

export const Route = createFileRoute("/duvidas")({
  head: () => ({
    meta: [
      { title: "Dúvidas Frequentes — Turbo Filmes" },
      {
        name: "description",
        content:
          "Tire suas dúvidas sobre planos, instalação, compatibilidade e garantia da Turbo Filmes.",
      },
    ],
  }),
  component: DuvidasPage,
});

function DuvidasPage() {
  return (
    <div className="min-h-screen flex flex-col" style={{ background: "var(--gradient-hero)" }}>
      <SiteHeader />
      <main className="flex-1">
        <section className="container mx-auto px-4 py-16 md:py-24">
          <h1 className="text-3xl md:text-4xl font-bold text-center">
            Dúvidas <span className="text-primary">frequentes</span>
          </h1>
          <p className="mt-3 text-center text-muted-foreground max-w-2xl mx-auto">
            Encontre respostas para as perguntas mais comuns sobre a Turbo Filmes.
          </p>

          <div className="mt-12 max-w-3xl mx-auto">
            <Accordion type="single" collapsible className="w-full">
              {faqs.map((faq, i) => (
                <AccordionItem key={i} value={`item-${i}`}>
                  <AccordionTrigger className="text-base font-medium">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>

          <div className="mt-16 text-center">
            <h2 className="text-2xl font-bold">Ainda está com dúvidas sobre a Turbo Filmes?</h2>
            <p className="mt-2 text-muted-foreground">
              Clique no botão a seguir e tire suas dúvidas com nossa equipe!
            </p>
            <Button asChild size="lg" className="mt-6 bg-primary hover:bg-primary/90 text-base">
              <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
                <MessageCircle className="mr-2 h-4 w-4" fill="currentColor" /> Conversar no WhatsApp
              </a>
            </Button>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

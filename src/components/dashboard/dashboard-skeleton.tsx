import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const placeholders = [
  {
    title: "Minha assinatura",
    description: "Em breve: detalhes do seu plano e validade.",
  },
  {
    title: "Meus dispositivos",
    description: "Em breve: dispositivos conectados à sua conta.",
  },
  {
    title: "Suporte",
    description: "Em breve: histórico de atendimentos e novos chamados.",
  },
  {
    title: "Faturas",
    description: "Em breve: histórico de pagamentos e recibos.",
  },
];

export function DashboardSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {placeholders.map((item) => (
        <Card key={item.title}>
          <CardHeader>
            <CardTitle className="text-base">{item.title}</CardTitle>
            <CardDescription>{item.description}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-24 rounded-md border border-dashed border-border" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
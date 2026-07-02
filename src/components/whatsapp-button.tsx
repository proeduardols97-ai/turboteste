import { MessageCircle } from "lucide-react";

const PHONE = "5512988325545";
const MESSAGE = "Olá! Tenho interesse na Turbo Filmes.";

export function WhatsappButton() {
  const href = `https://wa.me/${PHONE}?text=${encodeURIComponent(MESSAGE)}`;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Fale conosco no WhatsApp"
      className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-3 font-semibold text-white shadow-xl shadow-black/30 hover:scale-105 transition-transform"
    >
      <MessageCircle className="h-6 w-6" fill="currentColor" />
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
}
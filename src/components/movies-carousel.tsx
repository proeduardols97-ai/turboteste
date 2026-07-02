const movies = [
  { title: "Mortal Kombat 2", poster: "https://image.tmdb.org/t/p/w500/iILiJSRViTEcF23MHhGCbVm3mfW.jpg" },
  { title: "Star Wars: O Mandaloriano e Grogu", poster: "https://image.tmdb.org/t/p/w500/dNwaS0tnwgQRaQFPY5MbGxdmYXr.jpg" },
  { title: "Super Mario Galaxy: O Filme", poster: "https://image.tmdb.org/t/p/w500/b3WeTp42eJSRuE4UZfyPCOJW4c.jpg" },
  { title: "Supergirl", poster: "https://image.tmdb.org/t/p/w500/lJVug1z4VFIEAEopgiCxZy2yOzX.jpg" },
  { title: "Moana", poster: "https://image.tmdb.org/t/p/w500/kRRVgMpb4kUo23w5HwsLQdZREqm.jpg" },
  { title: "Missão: Impossível — Acerto Final", poster: "https://image.tmdb.org/t/p/w500/z53D72EAOxGRqdr7KXXWp9dJiDe.jpg" },
  { title: "Os Quatro Fantásticos", poster: "https://image.tmdb.org/t/p/w500/x26MtUlwtWD26d0G0FXcppxCJio.jpg" },
  { title: "F1: O Filme", poster: "https://image.tmdb.org/t/p/w500/9PXZIUsSDh4alB80jheWX4fhZmy.jpg" },
  { title: "Obsessão", poster: "https://image.tmdb.org/t/p/w500/wUc6IDf5ChjM1UyQye21qFBeJY0.jpg" },
  { title: "Michael", poster: "https://image.tmdb.org/t/p/w500/dueFqKLvjftnELZaGYwY7xinfaI.jpg" },
  { title: "Mestres do Universo", poster: "https://image.tmdb.org/t/p/w500/uPuVEyoGrtoU9O2sLDhwtKPR78Z.jpg" },
  { title: "A Morte do Demônio: Em Chamas", poster: "https://image.tmdb.org/t/p/w500/fteLdvfRnltfLjAEnsl5E3vImnW.jpg" },
  { title: "A Maldição do Casamento", poster: "https://image.tmdb.org/t/p/w500/79RBp8afL4u4z3nVGR78z6eIvBB.jpg" },
  { title: "Maldição da Múmia", poster: "https://image.tmdb.org/t/p/w500/ubN87iHY2DyWtwU2JHS0SQ1KqJu.jpg" },
  { title: "Coração Partido", poster: "https://image.tmdb.org/t/p/w500/5YGxIzMxRdcTt4QtjlbV2wYRNlx.jpg" },
  { title: "Dia D", poster: "https://image.tmdb.org/t/p/w500/5e8BQ6RP3GRPz45yno1jjlXu56.jpg" },
];

export function MoviesCarousel() {
  const loop = [...movies, ...movies];
  return (
    <section className="py-16 overflow-hidden">
      <div className="container mx-auto px-4 mb-8">
        <h2 className="text-3xl md:text-4xl font-bold text-center">
          Lançamentos em <span className="text-primary">destaque</span>
        </h2>
        <p className="mt-3 text-center text-muted-foreground max-w-2xl mx-auto">
          Confira os filmes que acabaram de chegar ao nosso catálogo.
        </p>
      </div>

      <div className="relative">
        <div className="flex gap-5 w-max animate-marquee hover:[animation-play-state:paused]">
          {loop.map((m, i) => (
            <div
              key={`${m.title}-${i}`}
              className="w-40 md:w-52 shrink-0 rounded-xl overflow-hidden border border-border/60 bg-card/60 shadow-lg hover:scale-105 hover:border-primary/60 transition"
            >
              <img
                src={m.poster}
                alt={`Pôster do filme ${m.title}`}
                loading="lazy"
                className="w-full h-60 md:h-72 object-cover"
              />
              <div className="p-3">
                <p className="text-sm font-medium truncate">{m.title}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-background to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-background to-transparent" />
      </div>
    </section>
  );
}
const cor = (nome, ...fotos) => ({ nome, fotos });
const polo = (id, nome, cores) => ({ id, nome, categoria: "Polos", cores });

export const catalogo = [
  polo("faixa-dupla", "Polo com faixa dupla", [cor("Azul", 3), cor("Branco", 1), cor("Marinho", 2)]),
  polo("diagonal", "Polo com faixa diagonal", [cor("Verde", 14, 16), cor("Marinho", 13, 12), cor("Branco", 20, 17), cor("Azul-claro", 21, 18)]),
  polo("bicolor", "Polo bicolor com recorte em V", [cor("Azul e branco", 9), cor("Branco e preto", 15)]),
  polo("friso", "Polo com friso horizontal", [cor("Preto", 4), cor("Branco", 5), cor("Azul", 6)]),
  polo("faixa-escrita", "Polo com faixa estampada", [cor("Branco", 8), cor("Marinho", 11)]),
  polo("faixas-largas", "Polo com faixas largas", [cor("Branco e preto", 7)]),
  polo("friso-fino", "Polo branca com friso fino", [cor("Branco", 10)]),
  { id: "conjunto", nome: "Conjunto com jaqueta e calça", categoria: "Conjuntos", cores: [cor("Marinho e preto", 19)] },
];

export const dinheiro = (centavos) => (centavos / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
export const foto = (p, v, angulo = 0) => "./colecao/" + String(p.cores[v].fotos[angulo]).padStart(2, "0") + ".jpg";
export const chave = "gola-de-rua-carrinho-v1";
// A grade confirmada de cada cor contém tamanho e estoque. Preços em centavos.
export const grade = (c) => c.grade || [];
export const ofertas = catalogo.flatMap(p => p.cores.flatMap((c, v) =>
  grade(c).filter(t => p.vendaConfirmada && Number.isSafeInteger(p.preco) && p.preco > 0 && Number.isInteger(t.estoque) && t.estoque > 0)
    .map(t => ({p, c, v, tamanho: t.tamanho, limite: Math.min(99, t.estoque), id: JSON.stringify([p.id, c.nome, t.tamanho])}))
));
export function lerCarrinho() {
  try {
    const salvo = JSON.parse(localStorage.getItem(chave)) || {};
    return Object.fromEntries(ofertas.filter(o => Number.isInteger(salvo[o.id]) && salvo[o.id] > 0)
      .map(o => [o.id, Math.min(o.limite, salvo[o.id])]));
  } catch {
    return {};
  }
}

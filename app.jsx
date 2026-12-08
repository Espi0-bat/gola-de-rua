import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/barlow-condensed/latin-700.css";
import "@fontsource/barlow-condensed/latin-800.css";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-600.css";
import { catalogo, dinheiro, foto, chave, lerCarrinho, grade, ofertas } from "./loja";
import { marca } from "./marca";
import "./estilos.css";

function Bag() {
  return (
    <svg
      aria-hidden="true"
      width="19"
      height="21"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
    >
      <path d="M5 8h14l1 13H4zM9 9V6a3 3 0 016 0v3" />
    </svg>
  );
}
function Logo() {
  return <a className="logo" href="#inicio" aria-label={marca.nome + ", início"}>
    <i aria-hidden="true" className="emblema" />{marca.nome}
  </a>;
}
function Card({ p, v = 0 }) {
  const [selecionada, selecionar] = useState(v);
  const cor = p.cores[selecionada];
  return <article className="card">
    <a href={`#produto/${p.id}/${selecionada}`}>
      <div className="cardphoto"><img loading="lazy" src={foto(p, selecionada)} alt={p.nome + " em " + cor.nome.toLowerCase()} /></div>
      <h3>{p.nome}</h3>
    </a>
    <div className="card-cores" aria-label={"Cores de " + p.nome}>
      {p.cores.map((c, i) => <button type="button" key={c.nome} title={c.nome} aria-label={c.nome} aria-pressed={i === selecionada} onClick={() => selecionar(i)}>
        <img alt="" src={foto(p,i)} loading="lazy" />
      </button>)}
      <small>{cor.nome}</small>
    </div>
  </article>;
}
function Home() {
  return <>
    <div className="campanha"><section className="hero">
      <div className="hero-content">
        <h1><span>Polos em</span> <i>destaque</i></h1>
        <p className="descricao">Polos e lupas no estilo do funk.</p>
        <a className="primary" href="#catalogo">Ver coleção <b aria-hidden="true">↗</b></a>

      </div>
      <div className="hero-photo">
        <img src="./editorial-polo-lupas.jpg" alt="Modelo de polo azul com duas faixas brancas e lupas espelhadas sob um viaduto ao entardecer" />
      </div>
    </section>
      <a className="chamada-lupas" href="#lupas">
        <img src="./editorial-lupas.jpg" alt="" />
        <div><small>Em breve</small><strong>Lupas</strong></div>
        <b aria-hidden="true">↗</b>
      </a>
    </div>
    <section className="section colecao"><div className="sectionhead"><h2>Primeira coleção</h2>
      <a className="textlink" href="#catalogo">Ver catálogo ↗</a></div>
      <div className="grid">{catalogo.map(p => <Card key={p.id} p={p}/>)}</div>
    </section>
  </>;
}
function Catalogo() {
  const [categoria, setCategoria] = useState(""), [cor, setCor] = useState(""), [tamanho, setTamanho] = useState("");
  const variantes = catalogo.flatMap(p => p.cores);
  const filtros = [
    ["Categoria",categoria,setCategoria,catalogo.map(p => p.categoria)],
    ["Cor",cor,setCor,variantes.map(c => c.nome)],
    ["Tamanho",tamanho,setTamanho,variantes.flatMap(c => grade(c).map(t => t.tamanho))],
  ];
  const matches = catalogo.map(p => ({p, v: p.cores.findIndex(c => (!cor || c.nome === cor) && (!tamanho || grade(c).some(t => t.tamanho === tamanho)))}))
    .filter(({p,v}) => v >= 0 && (!categoria || p.categoria === categoria));
  return <section className="section page"><h1>Catálogo</h1>
    <div className="filters">{filtros.filter(f => f[3].length).map(([nome,valor,alterar,opcoes]) =>
      <label key={nome}>{nome}<select aria-label={nome} value={valor} onChange={e => alterar(e.target.value)}>
        <option value="">Todas as opções</option>{[...new Set(opcoes)].map(o => <option key={o}>{o}</option>)}
      </select></label>)}
      <button className="textlink" onClick={() => {setCategoria("");setCor("");setTamanho("");}}>Limpar filtros</button>
    </div>
    <p className="count" role="status">{matches.length} {matches.length === 1 ? "modelo" : "modelos"}</p>
    <div className="grid">{matches.map(({p,v}) => <Card key={p.id + "-" + v} p={p} v={v}/>)}</div>
    {!matches.length && <p>Nenhuma peça com essa combinação.</p>}
  </section>;
}
function Produto({p, initial, adicionar, itens}) {
  const [angulo, setAngulo] = useState(0), [tamanho,setTamanho] = useState("");
  const [variante, setVariante] = useState(initial);
  const c = p.cores[variante];
  const oferta = ofertas.find(o => o.p === p && o.c === c && o.tamanho === tamanho);
  const vendavel = ofertas.some(o => o.p === p && o.c === c);
  const vistas = ["Peça inteira","Detalhe"];
  return <section className="section page"><a className="textlink" href="#catalogo">← Catálogo</a>
    <div className="detail"><div>
      <img className="productphoto" src={foto(p,variante,angulo)} alt={[p.nome,c.nome,vistas[angulo]].join(" · ")}/>
      {c.fotos.length > 1 && <div className="angles">{c.fotos.map((n,i) => <button key={n} aria-pressed={angulo === i} onClick={() => setAngulo(i)}>
        <img alt="" src={foto(p,variante,i)}/>{vistas[i]}</button>)}</div>}
    </div><div className="info"><p className="eyebrow">{p.categoria}</p><h1>{p.nome}</h1>
      <fieldset><legend>Cor · {c.nome}</legend>{p.cores.map((x,i) => <label key={x.nome}>
        <input type="radio" name="cor" checked={i === variante} onChange={() => {setVariante(i); setAngulo(0); setTamanho(""); history.replaceState(null, "", `#produto/${p.id}/${i}`);}}/>{x.nome}</label>)}</fieldset>
      {grade(c).length > 0 && <fieldset><legend>Tamanho</legend>{grade(c).map(t => <label key={t.tamanho}>
        <input type="radio" name="tamanho" checked={tamanho === t.tamanho} onChange={() => setTamanho(t.tamanho)}/>{t.tamanho}</label>)}</fieldset>}
      {vendavel ? <strong>{dinheiro(p.preco)}</strong> : <p className="pendente">Prévia da coleção. Preço, tamanhos e estoque aguardam confirmação do fornecedor.</p>}
      <button className="primary" disabled={!oferta || (itens[oferta.id] || 0) >= oferta.limite} onClick={() => adicionar(oferta.id)}>
        {vendavel ? "Adicionar ao carrinho" : "Compra indisponível"} <Bag/></button>
    </div></div></section>;
}
function App() {
  const [route, setRoute] = useState(location.hash.slice(1) || "inicio");
  const [itens, setItens] = useState(lerCarrinho);
  const dlg = useRef(null),
    main = useRef(null);
  useEffect(() => {
    const onHash = () => {
      setRoute(location.hash.slice(1) || "inicio");
      main.current.focus();
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem(chave, JSON.stringify(itens));
    } catch {
      /* Permite uso em memória. */
    }
  }, [itens]);
  function ajustar(id, n) {
    setItens((prev) => {
      const next = { ...prev };
      const oferta = ofertas.find(o => o.id === id);
      if (!oferta) return prev;
      const q = Math.min(oferta.limite, (prev[id] || 0) + n);
      if (q > 0) next[id] = q;
      else delete next[id];
      return next;
    });
  }
  const [pagina, id, variant] = route.split("/");
  const p = catalogo.find((x) => x.id === id);
  const quant = Object.values(itens).reduce((a, b) => a + b, 0);
  const linhas = ofertas.filter(o => itens[o.id]);
  return (
    <>
      <a
        href="#conteudo"
        className="skip"
        onClick={(e) => {
          e.preventDefault();
          main.current.focus();
        }}
      >
        Pular para o conteúdo
      </a>
      <header>
        <Logo />
        <nav aria-label="Principal">
          <a className={pagina === "inicio" ? "active" : ""} href="#inicio">
            Início
          </a>
          <a className={pagina === "catalogo" ? "active" : ""} href="#catalogo">
            Catálogo
          </a>
          <a className={pagina === "lupas" ? "active" : ""} href="#lupas">Lupas</a>
        </nav>
        <button
          className="cart-btn"
          aria-haspopup="dialog"
          aria-label={"Carrinho, " + quant + " unidades"}
          onClick={() => dlg.current.showModal()}
        >
          <Bag />
          <span>Carrinho</span>
          <em>{quant}</em>
        </button>
      </header>
      <main ref={main} id="conteudo" tabIndex="-1">
        {pagina === "lupas" ? (
          <section className="section page pagina-lupas"><img src="./editorial-lupas.jpg" alt="Imagem editorial de lupas com lentes âmbar sobre uma caixa de som" /><div><p className="eyebrow">Em breve</p>
            <h1>Lupas</h1><p className="aguardo">Estamos preparando a seleção de lupas. A inspiração vem da Juliet da Oakley, com armação envolvente e lentes espelhadas.</p>
            <a className="textlink" href="#catalogo">Explorar a coleção de roupas ↗</a></div>
          </section>
        ) : pagina === "catalogo" ? (
          <Catalogo />
        ) : pagina === "produto" && p ? (
          <Produto
            key={route}
            p={p}
            initial={/^\d+$/.test(variant) && p.cores[Number(variant)] ? Number(variant) : 0}
            itens={itens}
            adicionar={(id) => {
              ajustar(id, 1);
              dlg.current.showModal();
            }}
          />
        ) : (
          <Home />
        )}
      </main>
      <footer>
        <Logo />
        <small>{marca.descricao}</small>
      </footer>
      <dialog ref={dlg} aria-labelledby="cart-title">
        <div className="sectionhead">
          <h2 id="cart-title">
            Seu carrinho<span>.</span>
          </h2>
          <button
            className="close"
            autoFocus
            aria-label="Fechar carrinho"
            onClick={() => dlg.current.close()}
          >
            ×
          </button>
        </div>
        {!quant ? (
          <p>Seu carrinho está vazio.</p>
        ) : (
          <>
            {linhas.map(({ p, c, v, id, tamanho, limite }) => (
              <div className="item" key={id}>
                <img src={foto(p, v)} alt="" />
                <div>
                  <h3>{p.nome}</h3>
                  <small>{[c.nome, tamanho].join(" / ")}</small>
                  <div className="qty">
                    <button
                      aria-label={"Diminuir " + p.nome + " " + [c.nome, tamanho].join(" / ")}
                      onClick={() => {
                        if (itens[id] === 1)
                          dlg.current.querySelector(".close").focus();
                        ajustar(id, -1);
                      }}
                    >
                      −
                    </button>
                    {itens[id]}
                    <button
                      disabled={itens[id] >= limite}
                      aria-label={"Aumentar " + p.nome + " " + [c.nome, tamanho].join(" / ")}
                      onClick={() => ajustar(id, 1)}
                    >
                      +
                    </button>
                  </div>
                </div>
                <div className="itemprice">
                  <strong>{dinheiro(itens[id] * p.preco)}</strong>
                  <button
                    className="textlink"
                    onClick={() => {
                      dlg.current.querySelector(".close").focus();
                      ajustar(id, -99);
                    }}
                  >
                    Remover
                  </button>
                </div>
              </div>
            ))}
            <div className="total" role="status">
              Subtotal{" "}
              <strong>
                {dinheiro(
                  linhas.reduce((t, l) => t + l.p.preco * itens[l.id], 0),
                )}
              </strong>
            </div>
          </>
        )}
        <button className="primary" onClick={() => dlg.current.close()}>
          Continuar explorando →
        </button>
      </dialog>
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);

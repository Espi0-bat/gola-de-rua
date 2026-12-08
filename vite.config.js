import { defineConfig } from "vite";
import { marca } from "./marca.js";

export default defineConfig({
  base: "./",
  plugins: [{
    name: "identidade-da-loja",
    transformIndexHtml(html) {
      return html.replaceAll("%NOME_LOJA%", marca.nome).replaceAll("%DESCRICAO_LOJA%", marca.descricao);
    },
  }],
});

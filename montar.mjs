/* A Vercel roda este arquivo sozinha a cada publicação (veja vercel.json).
   Ele não muda os arquivos do projeto: só cria a pasta "dist", que é a versão rápida da página:
   - junta estilo, config e script dentro da própria página (menos arquivos para buscar);
   - usa as versões leves das imagens (assets/leves);
   - marca cada arquivo com um código, para o navegador guardar sem nunca mostrar versão velha. */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const raiz = path.dirname(fileURLToPath(import.meta.url));
const saida = path.join(raiz, "dist");
const ler = (f) => fs.readFileSync(path.join(raiz, f), "utf8").replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
const codigo = (f) => crypto.createHash("sha1").update(fs.readFileSync(path.join(raiz, f))).digest("hex").slice(0, 10);

fs.rmSync(saida, { recursive: true, force: true });
fs.mkdirSync(saida);

// Copia para "dist" só os arquivos que a página usa
const comCodigo = (texto) => texto.replace(/assets\/[\w./-]+\.(?:webp|avif|svg|woff2)/g, (f) => {
  fs.mkdirSync(path.join(saida, path.dirname(f)), { recursive: true });
  fs.copyFileSync(path.join(raiz, f), path.join(saida, f));
  return f + "?v=" + codigo(f);
});

// Se uma imagem for trocada, a versão leve antiga é ignorada e vale a imagem nova
let leves = {};
try { leves = JSON.parse(ler("assets/leves/lista.json")); } catch { /* sem versões leves */ }
const imagemLeve = (tag) => {
  const nome = (tag.match(/src="assets\/([\w-]+\.webp)"/) || [])[1];
  const leve = nome && leves[nome];
  if (!leve || leve.origem !== codigo("assets/" + nome)) return tag;
  const fonte = (f, midia) => f ? `<source type="image/avif"${midia} srcset="assets/leves/${f}">` : "";
  return `<picture>${fonte(leve.celular, ' media="(max-width: 480px)"')}${fonte(leve.grande, "")}${tag}</picture>`;
};

const css = ler("styles.css").replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s+/g, " ").replace(/ ?([{};]) ?/g, "$1").replace(/;}/g, "}").trim();
const enxuto = (js) => js.replace(/^\s*\/\*[\s\S]*?\*\/\s*$/gm, "").replace(/^\s*\/\/.*$/gm, "").replace(/^\s+/gm, "").replace(/<\/(script)/gi, "<\\/$1");
const scripts = `<script>${enxuto(ler("config.js"))}</script>\n<script>${enxuto(ler("script.js"))}</script>\n`;

for (const pagina of ["index.html", "privacidade.html", "termos.html"]) {
  let h = ler(pagina)
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<img [^>]*>/g, imagemLeve)
    .replace(/\n\s*/g, "\n")
    .replace(/<link rel="stylesheet" href="styles\.css">/, () => `<style>${css}</style>`)
    .replace(/<script src="(?:config|script)\.js"(?: defer)?><\/script>\n?/g, "")
    .replace("</body>", () => scripts + "</body>");
  if (/styles\.css|src="(?:config|script)\.js/.test(h) || !h.includes("<style>") || !h.includes("window.CONFIG")) throw new Error("Não consegui montar " + pagina);
  fs.writeFileSync(path.join(saida, pagina), comCodigo(h));
}
console.log("Página montada em dist/");

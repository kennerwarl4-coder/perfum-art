# Página de vendas: +300 Perfumes Artesanais

Não precisa instalar nada. Para ver a página, abra o arquivo `index.html` no navegador.

## O que você troca

Tudo fica no `config.js`. Abra com o Bloco de Notas, mude o que está entre aspas e salve. Cada linha tem uma explicação ao lado.

Antes de anunciar, preencha:

1. `linkEssencial` e `linkCompleto`: os links do checkout. Enquanto estiverem vazios, os botões de compra só rolam até a oferta.
2. `emailContato`, `nomeEmpresa` e `cnpj`: aparecem no rodapé.
3. `pixelId`: número do Pixel da Meta (já preenchido). Não cole o código do Pixel em outro lugar, senão conta em dobro. Se trocar o número, troque também na linha do `<noscript>`, no começo do `<body>` do `index.html`.

## Imagens

As imagens da pasta `assets/` são ilustrações provisórias. Para trocar:

1. Abra o `PROMPT-MANUS.md`, copie o texto e cole no Manus.
2. Coloque os 19 arquivos que ele devolver na pasta `assets/`, por cima dos atuais, com os mesmos nomes.

## Rastreador

O script da Utmify já está instalado nesse espaço do `index.html`.

Para trocar por outro, abra o `index.html`, procure por `COLE AQUI O SCRIPT DO SEU RASTREADOR` e substitua o código logo abaixo dessa linha.

Os botões de compra já repassam ao checkout tudo o que vier no link do anúncio (`utm_`, `fbclid`, `src`, `sck`, `xcod`).

## Publicar na Vercel

**Jeito mais fácil de atualizar depois (recomendado):**

1. Crie uma conta em github.com e um repositório novo, privado.
2. Clique em "uploading an existing file", arraste todo o conteúdo desta pasta e confirme.
3. Crie uma conta em vercel.com com o seu GitHub, clique em Add New, Project, escolha o repositório e clique em Deploy.
4. Para mudar algo, edite o `config.js` no próprio site do GitHub. A página atualiza sozinha.

**Jeito mais rápido, para só ver no ar:** entre em https://vercel.com/drop e arraste a pasta. Cada envio por ali cria um projeto novo, com outro endereço.

Para usar o seu domínio: abra o projeto na Vercel, vá em Settings, depois Domains.

## Velocidade

A cada publicação a Vercel roda o `montar.mjs` sozinha e coloca no ar uma versão mais rápida da página. Você não precisa fazer nada: continue editando o `config.js` e os outros arquivos normalmente. Não mexa em `montar.mjs`, `vercel.json` nem na pasta `assets/leves/`.

Se trocar uma imagem da pasta `assets/`, a nova aparece normalmente, só que sem a versão leve. Peça para gerar a versão leve de novo.

## Depois de publicar

- Abra o site no celular com `?utm_source=teste` no fim do endereço, toque nos dois botões de compra e veja se cada um abre o checkout certo.
- Leia `privacidade.html` e `termos.html`. São textos simples de partida; se puder, peça para alguém da área jurídica revisar.

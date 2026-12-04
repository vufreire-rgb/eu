# Construfácil — site, loja do Instagram e painel do vendedor

| Página | Endereço | Para quem |
|---|---|---|
| Página para o Google | https://vufreire-rgb.github.io/eu/construfacil/ | Quem procura "material de construção Taubaté" |
| Loja do link da bio | https://vufreire-rgb.github.io/eu/construfacil/loja/ | Cliente monta o carrinho e envia no WhatsApp |
| Painel do vendedor | https://vufreire-rgb.github.io/eu/construfacil/painel/ | Vendedor coloca e tira produtos (senha) |

Tudo é gratuito: o site fica no GitHub Pages e os produtos ficam numa Planilha Google.

## Como funciona hoje (modo demonstração)

Enquanto `apiUrl` em `config.js` estiver vazio, a loja mostra os produtos de `produtos.json`.
No painel, o que o vendedor cadastra fica salvo **só naquele celular** — ótimo para a demonstração:
abra o painel e a loja no mesmo celular, cadastre um produto e ele aparece na loja.

Senha do painel na demonstração: **2001**.

## Planilha ligada (04/12/2026)

O site já está ligado à planilha **Construfácil - Produtos do site** pelo projeto do Apps Script
**Construfácil - API da loja** (conta vufreire@gmail.com). O que o vendedor cadastra aparece para todos.
Para entregar ao cliente, transfira a planilha e o projeto para a conta Google da loja e refaça a implantação.

## Ligar a planilha numa conta nova (10 minutos)

Planilha já criada: **Construfácil - Produtos do site** (no Google Drive), aba `Produtos`.

1. Abra https://script.google.com/create (novo projeto).
2. Apague o que estiver lá e cole todo o conteúdo de `apps-script/Code.gs`.
3. Na linha `var PIN = '2001';` troque pela senha que a loja vai usar e, em `PLANILHA_ID`, coloque o ID da planilha (o trecho do endereço entre `/d/` e `/edit`).
4. Clique em **Implantar → Nova implantação** → engrenagem → **App da Web**.
   - Executar como: **Eu**
   - Quem pode acessar: **Qualquer pessoa**
5. Clique em **Implantar**, autorize com a conta Google (em "app não verificado": Avançado → Acessar).
6. Copie o endereço que termina em `/exec`.
7. No GitHub, edite `construfacil/config.js`:
   - cole o endereço em `apiUrl: '...'`
   - se trocou a senha, gere o novo `pinHash` (abaixo).
8. Pronto: o que o vendedor cadastrar aparece para todos os clientes, e o dono pode corrigir preço direto na planilha.

### Trocar a senha do painel
A senha nunca fica escrita no site, só o "resumo" (hash). Para gerar o hash de uma senha nova,
abra qualquer página do site no computador, aperte F12 → Console e cole:

```js
crypto.subtle.digest('SHA-256', new TextEncoder().encode('NOVA_SENHA')).then(b => console.log([...new Uint8Array(b)].map(x => x.toString(16).padStart(2,'0')).join('')))
```

Cole o resultado em `pinHash` no `config.js` e a mesma senha em `PIN` no Apps Script.

## Colunas da planilha
`id` · `nome` · `preco` (vazio = "Consultar") · `unidade` · `cat` (Básico da obra, Hidráulica, Elétrica, Tintas, Telhas e Forros, Ferramentas, Acabamento) · `oferta` (TRUE/FALSE) · `ativo` (FALSE = some do site) · `img` (link da foto).

## Leitura da etiqueta
O painel usa o Tesseract.js, que lê a etiqueta **no próprio celular**, de graça e sem enviar a foto para ninguém.
Funciona bem com etiqueta impressa, letra grande e foto reta; com etiqueta escrita à mão, o vendedor digita.
O vendedor sempre confere o nome e o preço antes de salvar.

## Depois de fechar com o cliente
- Trocar o "CF" do topo pelo logo deles (arquivo de imagem).
- Colocar o link da loja na bio do Instagram (no lugar do biolink).
- Colocar o link da página no Perfil da Empresa no Google (campo "Site").
- Se quiserem endereço próprio (construfacil.com.br, ~R$ 40/ano), dá para apontar para este mesmo site.

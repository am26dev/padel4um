# Padel4um — Loja online & Clube de Padel 🎾

A loja online de padel **nº1 de Angola** e o site do Clube **Padel4um** (Padel Fórum), no Hotel Fórum, Luanda. Parte do grupo **Padel4all**.

🔗 **Produção:** [www.padel4um.ao](https://www.padel4um.ao)

---

## ✨ O que inclui

**Loja (e-commerce)**
- Hero com **4 slides** rotativos
- **Produto da semana** em destaque (com contagem decrescente)
- Catálogo com **filtros** (categoria, linha, género, promoções), ordenação e pesquisa
- Páginas de **produto** com galeria, variantes (cor/tamanho), separadores e relacionados
- **Carrinho** persistente (localStorage) e **checkout** completo
- Linhas de produtos do fornecedor oficial **Bullpadel** (raquetes, calçado, têxtil, sacos, bolas, acessórios)

**Clube**
- **Reserva de campos** online (campo, data, hora, duração, aluguer de material)
- **Aulas** para todos os níveis (iniciante → competição), com marcação
- Página do **clube** (instalações, preços, torneios)

**Pagamentos — Pay4all**
- é-Kwanza (QR Code · Referência), Multicaixa Express, Cartão Multicaixa é-Kwanza, Pagamento por Referência (00525)

**Segurança & confiança**
- SSL 256-bit, gateway Pay4all certificado, antifraude/3-D Secure, garantia de devolução

---

## 🛠️ Stack

Site **100% estático** — HTML5 + CSS3 + JavaScript vanilla. Sem build, sem dependências. Funciona em qualquer alojamento (Hostinger, GitHub Pages, Netlify…).

- `index.html`, `loja.html`, `produto.html`, `clube.html`, `reservas.html`, `aulas.html`, `carrinho.html`, `checkout.html`, `sobre.html`, `contactos.html`, `conta.html`, `favoritos.html`, `404.html`
- `assets/css/styles.css` — design system completo
- `assets/js/app.js` — núcleo (header/footer, carrinho, carrossel, imagens SVG, toasts)
- `assets/js/products.js` — catálogo de produtos (editável)

---

## 🚀 Desenvolvimento local

```bash
# servir localmente (qualquer servidor estático)
npx serve .
# ou
python -m http.server 8080
```

Abre `http://localhost:8080`.

---

## ☁️ Deploy

### GitHub Pages (ativo)
O site é publicado automaticamente a partir do branch `main`. O ficheiro `CNAME` aponta para `www.padel4um.ao`.

### Hostinger (domínio .ao)
Para servir em `www.padel4um.ao` a partir da Hostinger, duas opções:
1. **DNS → GitHub Pages:** criar um registo `CNAME` `www` → `am26dev.github.io` no painel de DNS da Hostinger.
2. **Upload direto:** carregar todos os ficheiros para a pasta `public_html` via Gestor de Ficheiros ou FTP.

---

## 📝 Editar conteúdo

- **Produtos:** `assets/js/products.js` (preços em Kz, imagens geradas por SVG).
- **Contactos / textos:** nos respetivos `.html` e no rodapé em `assets/js/app.js`.
- **Imagens reais:** substituir o gerador SVG por `<img>` em `productCard()` / `produto.html` quando houver fotografias dos produtos.

---

© Padel4um — Grupo Padel4all. Fornecedor oficial Bullpadel em Angola.

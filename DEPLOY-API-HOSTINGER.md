# Pôr o backend Vendus em `api.padel4um.ao` (Hostinger)

Pacote pronto a carregar: **`padel4um-api-vendus.zip`** (no teu Ambiente de Trabalho / Desktop).

## Via rápida (tu, no hPanel — ~5 minutos)

1. **Criar o subdomínio**
   - hPanel → **Domínios → Subdomínios**.
   - Subdomínio: `api` · Domínio: `padel4um.ao` → **Criar**.
   - Anota a pasta criada (normalmente `public_html/api` ou `domains/api.padel4um.ao/public_html`).

2. **Carregar os ficheiros**
   - hPanel → **Ficheiros → Gestor de Ficheiros** → entra na pasta do subdomínio.
   - **Upload** do `padel4um-api-vendus.zip` → clica com o botão direito → **Extrair**.
   - Garante que ficam lá: `products.php`, `order.php`, `_vendus.php`, `.htaccess`, `config.sample.php`
     (se ficarem dentro de uma subpasta `api/`, move-os para a raiz da pasta do subdomínio).

3. **Configurar a chave da API Vendus**
   - Renomeia `config.sample.php` → **`config.php`**.
   - Edita o `config.php` e cola a tua **API KEY** (Vendus → *Definições → Integrações → API*).
   - Confirma `base` = `https://www.vendus.co.ao/ws/v1.1` (Angola).

4. **Testar**
   - Abre `https://api.padel4um.ao/products.php` → deve devolver os teus produtos do Vendus em JSON.

5. **Ligar o site ao backend**
   - No ficheiro `assets/js/config.js` do site, mete:
     ```js
     window.P4UM_API = "https://api.padel4um.ao";
     ```
   - (Faço eu este passo final e o teste de ponta-a-ponta — checkout que emite fatura real.)

## Via alternativa (eu faço tudo)

Dá-me as **credenciais FTP/SSH** da Hostinger (hPanel → *Ficheiros → Contas FTP*) e a **API KEY Vendus**, e eu trato dos passos 1–5. Podes mudar a palavra-passe FTP e rodar a chave depois.

## Importante
- O `config.php` (com a chave) fica **só no servidor** — nunca no GitHub.
- O backend precisa de **alojamento com PHP** (qualquer plano de hosting Hostinger tem). Só o domínio não chega.
- Os nomes dos campos da API Vendus podem precisar de pequeno ajuste à tua conta — confirmo no teste do passo 4.

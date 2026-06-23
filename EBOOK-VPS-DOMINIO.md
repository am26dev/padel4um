# Pôr um site ou sistema web no ar — VPS, Docker, domínio e DNS

Guia prático, do zero, escrito a partir do deploy real do projeto Padel4um. Cada exemplo de código usado aqui é real — vem dos ficheiros deste mesmo repositório e dos comandos que corremos de facto na VPS.

## Índice

1. [Introdução](#1-introdução)
2. [Parte 1 — A VPS](#parte-1--a-vps)
3. [Parte 2 — Docker e Docker Compose](#parte-2--docker-e-docker-compose)
4. [Parte 3 — Pôr a app a correr na VPS](#parte-3--pôr-a-app-a-correr-na-vps)
5. [Parte 4 — Expor a app ao mundo: nginx como reverse proxy](#parte-4--expor-a-app-ao-mundo-nginx-como-reverse-proxy)
6. [Parte 5 — Domínio e DNS, do registo aos nameservers](#parte-5--domínio-e-dns-do-registo-aos-nameservers)
7. [Parte 6 — HTTPS com Let's Encrypt/Certbot](#parte-6--https-com-lets-encryptcertbot)
8. [Parte 7 — Checklist de corte (cutover) e verificação](#parte-7--checklist-de-corte-cutover-e-verificação)
9. [Apêndice A — Checklist rápido](#apêndice-a--checklist-rápido)
10. [Apêndice B — Glossário](#apêndice-b--glossário)
11. [Apêndice C — Cheat-sheet de comandos](#apêndice-c--cheat-sheet-de-comandos)

---

## 1. Introdução

Este guia ensina o percurso completo para tirar um site ou sistema web do teu computador e colocá-lo a funcionar publicamente num domínio próprio, usando uma VPS (servidor virtual privado) e Docker. É o mesmo percurso que seguimos com o Padel4um — incluindo os erros que cometemos, porque esses erros ensinam mais do que o caminho perfeito.

**Para quem é este guia:** alguém que já tem (ou vai ter) uma VPS e um domínio, mas nunca ligou os dois sozinho, e quer parar de depender de outra pessoa (ou de mim) para o fazer.

**Vocabulário mínimo antes de começar:**

- **VPS (Virtual Private Server):** um computador na "nuvem", só teu, onde instalas o que quiseres e que está ligado à internet 24/7.
- **Domínio:** o nome (`padel4um.ao`) que as pessoas escrevem no browser.
- **DNS:** o sistema que traduz esse nome para o endereço IP real da tua VPS.
- **Nameserver:** o "servidor de telefones" que sabe responder "qual é o IP do padel4um.ao?". Quem controla os nameservers de um domínio controla o seu DNS.
- **Reverse proxy:** um programa (normalmente o nginx) que recebe todo o tráfego que chega à VPS pela porta 80/443 e decide para onde o encaminhar internamente.
- **Container:** uma "caixa" isolada onde a tua aplicação corre, com tudo o que precisa lá dentro, sem misturar com o resto do sistema.

Cada parte deste guia tem uma caixa **"No teu VPS atual"** sempre que o que descrevemos já está montado e a funcionar no servidor real do Padel4um (`srv1696690`, IP `72.60.131.174`) — para ligares a teoria à tua realidade concreta.

---

## Parte 1 — A VPS

### VPS vs. hosting partilhado

Num hosting partilhado (cPanel, "hospedagem" tradicional), o teu site vive dentro de uma estrutura já preparada por outra empresa — tens uma pasta, uma base de dados, e pouco mais. É simples, mas limitado: não controlas o servidor, não podes correr Docker, não escolhes versões de software.

Numa VPS, tens uma máquina Linux completa, só tua (ainda que partilhada fisicamente com outros clientes a um nível mais profundo). Podes instalar o que quiseres, correr vários projetos lado a lado, e tens controlo total — com a responsabilidade que isso implica (segurança, atualizações, configuração).

### Ligar por SSH

SSH é a forma normal de "entrar" numa VPS por linha de comandos.

```bash
ssh root@IP_DA_TUA_VPS
```

Vai pedir-te a password (definida quando criaste a VPS, ou redefinida no painel do teu fornecedor). Depois de autenticado, estás dentro da máquina, como se tivesses um terminal lá.

**Chave SSH em vez de password (recomendado a prazo):** uma chave é mais segura e evita escrever a password sempre. Gera-se com `ssh-keygen`, e a chave pública fica registada na VPS (a maioria dos painéis de VPS tem um sítio próprio para "adicionar chave pública").

### Primeiros cuidados de segurança

- **Firewall:** decide explicitamente que portas ficam abertas ao mundo. Por omissão, deixa fechado tudo o que não precisa de ser público.
- **Atualizações do sistema:** `apt update && apt upgrade` regularmente (Ubuntu/Debian).
- **Nunca exponhas portas de bases de dados (5432, 3306, etc.) publicamente** — só devem ser acessíveis de dentro da própria VPS/rede Docker.

> **No teu VPS atual:** existe uma firewall chamada `CNVA - Producao Segura` aplicada à VPS, com apenas três regras: aceitar `22` (SSH), `80` (HTTP) e `443` (HTTPS), de qualquer origem. Tudo o resto está bloqueado por omissão. Isto explica por que, ao testarmos a app do Padel4um diretamente pela porta `3003`, a ligação simplesmente fica "a carregar" para sempre desde fora — a porta não está autorizada na firewall, só é alcançável de dentro da própria VPS (`127.0.0.1:3003`) ou através do nginx, que corre também dentro da VPS e fala com ela por essa via interna.
>
> Isto não é um acidente — é o padrão certo: só o reverse proxy (nginx) fica exposto ao mundo; cada aplicação fica "escondida" numa porta interna.

---

## Parte 2 — Docker e Docker Compose

### Conceitos

- **Imagem:** a "receita" — um pacote com o sistema de ficheiros necessário para correr a tua app (sistema base + dependências + o teu código já compilado).
- **Container:** uma imagem em execução. Podes ter vários containers da mesma imagem a correr ao mesmo tempo.
- **`Dockerfile`:** o ficheiro que descreve, passo a passo, como construir a imagem.
- **`docker-compose.yml`:** descreve um ou mais containers (serviços) que trabalham juntos — portas, variáveis de ambiente, redes, dependências entre eles — para não teres de escrever comandos `docker run` enormes à mão.

### Exemplo real: o `Dockerfile` do Padel4um

```dockerfile
FROM node:20-alpine AS deps
WORKDIR /app
COPY web/package.json web/package-lock.json ./
RUN npm ci

FROM node:20-alpine AS builder
WORKDIR /app
COPY web/ .
COPY --from=deps /app/node_modules ./node_modules
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public
EXPOSE 3000
CMD ["node", "server.js"]
```

Isto é um **build multi-stage**: a primeira fase instala dependências, a segunda compila a app (`next build`), e a terceira (`runner`) só copia o resultado final — sem o código-fonte, sem ferramentas de build, sem `node_modules` de desenvolvimento. Resultado: uma imagem final muito mais pequena e com menos coisas que possam ter falhas de segurança.

### Exemplo real: o `docker-compose.yml`

```yaml
services:
  web:
    build:
      context: .
      dockerfile: Dockerfile
    restart: unless-stopped
    environment:
      VENDUS_API_KEY: ${VENDUS_API_KEY:-}
      VENDUS_BASE: ${VENDUS_BASE:-https://www.vendus.co.ao/ws/v1.1}
    healthcheck:
      test: ["CMD", "wget", "-qO-", "http://localhost:3000/api/health"]
      interval: 30s
      timeout: 5s
      retries: 3
    ports:
      - "3003:3000"
```

Pontos a reter:
- `restart: unless-stopped` — se a VPS reiniciar, ou se a app crashar, o Docker volta a arrancá-la automaticamente.
- `environment` — variáveis de configuração (chaves de API, URLs) que não devem ir escritas diretamente no código. O `${VAR:-valor}` significa "usa a variável de ambiente `VAR` se existir, senão usa este valor por omissão".
- `healthcheck` — o Docker pergunta periodicamente a um endpoint interno (`/api/health`) se a app está saudável. Isto permite detetar uma app "pendurada" mesmo que o processo ainda esteja vivo.
- `ports: "3003:3000"` — formato `porta_da_VPS:porta_dentro_do_container`. A app escuta na porta `3000` dentro do container; fica acessível em `127.0.0.1:3003` na VPS.

As credenciais reais (a `VENDUS_API_KEY` verdadeira, por exemplo) vivem num ficheiro `.env` ao lado do `docker-compose.yml`, **que nunca deve ir para o Git** — usa um `.env.example` (sem valores reais) como modelo versionado.

---

## Parte 3 — Pôr a app a correr na VPS

### Levar o código até à VPS

Há duas formas principais:

**A) `git clone`/`git pull` (recomendado quando o repositório é acessível da VPS)**

```bash
cd /opt
git clone git@github.com:utilizador/projeto.git
cd projeto
git pull   # para atualizações seguintes
```

Limitação real: se o repositório for **privado**, a VPS precisa da sua própria forma de autenticação junto do GitHub (uma chave de "deploy" registada no repositório, ou um token de acesso). Sem isso, `git clone` falha com erro de permissão.

**B) Copiar os ficheiros diretamente (SFTP/SCP/tar), sem usar Git na VPS**

Útil quando não queres configurar credenciais Git na VPS, ou para um primeiro deploy rápido:

```bash
# no teu computador, dentro da pasta do projeto:
tar --exclude='.git' --exclude='node_modules' --exclude='.next' -czf projeto.tar.gz .

# enviar para a VPS:
scp projeto.tar.gz root@IP_DA_VPS:/opt/projeto.tar.gz

# na VPS:
mkdir -p /opt/projeto
tar -xzf /opt/projeto.tar.gz -C /opt/projeto
rm /opt/projeto.tar.gz
```

Foi esta segunda via que usámos para o primeiro deploy do Padel4um, exatamente por o repositório ser privado e ainda não termos uma chave de deploy configurada na VPS.

### Construir e arrancar

```bash
cd /opt/projeto
docker compose build
docker compose up -d
```

`-d` = "detached", corre em segundo plano. Para acompanhar:

```bash
docker compose ps              # estado dos containers
docker compose logs -f web     # logs em tempo real do serviço "web"
curl http://127.0.0.1:3003/    # testar localmente, de dentro da própria VPS
```

Se o `curl` devolver `HTTP 200` (ou o HTML da página), a app está a funcionar — falta só ligá-la ao mundo (próxima parte).

---

## Parte 4 — Expor a app ao mundo: nginx como reverse proxy

### O problema das portas 80/443 partilhadas

Só pode existir **um** programa a escutar a porta 80 (HTTP) e um na 443 (HTTPS) ao mesmo tempo, numa única VPS. Se tiveres vários projetos na mesma máquina — o caso mais comum em VPS reais — nenhum deles pode "ser" o nginx da porta 80 sozinho.

A solução: **um único nginx partilhado a nível do sistema** (instalado diretamente no Ubuntu, não dentro de um container) escuta 80/443, e decide para qual projeto encaminhar cada pedido, com base no **nome do domínio pedido** (`server_name`). Cada projeto, por sua vez, publica a sua app numa porta interna própria (não pública) — `3000`, `3001`, `3002`, `3003`, etc.

> **No teu VPS atual:** este é exatamente o padrão já em uso. Inventário das portas internas ocupadas:
>
> | Projeto | Porta interna | Domínio |
> |---|---|---|
> | ocuioso | 3000 | ocuioso.com |
> | muds | 3001 | muds.ao |
> | jakeil_frontend | 3002 | (temporário, hostname da VPS) |
> | jakeil_nginx | 8001 | — |
> | **padel4um** | **3003** | padel4um.ao |
>
> Ao adicionares um novo projeto a esta VPS no futuro, escolhe a próxima porta livre (`3004`, etc.) — nunca presumas que uma porta está livre sem verificar primeiro (`docker ps --format '{{.Ports}}'` lista o que já está ocupado).

### Configurar um site no nginx partilhado

Cria um ficheiro novo em `/etc/nginx/conf.d/nome-do-projeto.conf`:

```nginx
server {
    server_name padel4um.ao www.padel4um.ao;

    location / {
        proxy_pass http://127.0.0.1:3003;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    listen 80;
    listen [::]:80;
}
```

Este é o ficheiro real usado para o Padel4um (`deploy/nginx-padel4um.conf` neste repositório), antes de existir certificado SSL — por isso só tem `listen 80`. Depois do certbot correr (Parte 6), o próprio certbot acrescenta automaticamente os blocos `listen 443 ssl` e o redirecionamento de 80 para 443.

Depois de criar/editar qualquer ficheiro de configuração do nginx:

```bash
nginx -t                  # valida a sintaxe ANTES de aplicar — nunca saltar este passo
systemctl reload nginx    # aplica sem cortar ligações já abertas
```

Se `nginx -t` mostrar erro, o nginx **não aplica a alteração** e continua a correr com a configuração anterior — por isso só avarias a app se ignorares o erro e forçares um restart.

### Caso real (erro): colisão de nome de servidor partilhado

A meio do deploy, tentámos usar o hostname genérico que a Hostinger atribui à VPS (`srv1696690.hstgr.cloud`, que já tinha um certificado SSL válido emitido) só para mostrar a app a funcionar mais rápido, sem esperar pelo domínio definitivo.

**O que aconteceu:** esse hostname já estava a ser usado por **outro projeto** na mesma VPS (`jakeil-temp`, de outro cliente), num ficheiro chamado, sugestivamente, `jakeil-temp` (o nome já avisava que era algo provisório). Ao criar um segundo bloco `server_name srv1696690.hstgr.cloud`, o nginx não rejeitou a configuração — só avisou nos logs:

```
[warn] conflicting server name "srv1696690.hstgr.cloud" on [::]:443, ignored
```

e silenciosamente usou um dos dois blocos (por acaso, o nosso), o que significa que **o outro projeto ficou sem o seu próprio acesso** durante esse intervalo, sem qualquer erro visível a apontar para a causa.

**Lição:** nunca presumas que um hostname "genérico" da VPS (incluindo o hostname automático do fornecedor) está livre. Antes de o usares para qualquer coisa, confirma:

```bash
grep -rn "nome-do-hostname" /etc/nginx/
```

Se aparecer noutro ficheiro que não o teu, está ocupado — escolhe outra via (ver Parte 7, "validar antes do DNS").

---

## Parte 5 — Domínio e DNS, do registo aos nameservers

Esta é a parte que costuma confundir mais, porque envolve três "sítios" diferentes que parecem a mesma coisa:

```
┌─────────────────┐      ┌──────────────────┐      ┌───────────────────┐
│   REGISTADOR     │      │   NAMESERVERS     │      │   ZONA DNS         │
│  (onde comprou-  │ ───▶ │  (apontados pelo  │ ───▶ │  (onde vivem os    │
│  te o domínio)   │      │   registador)      │      │  registos A/MX/...)│
└─────────────────┘      └──────────────────┘      └───────────────────┘
```

- **Registador:** a empresa onde o domínio foi comprado/registado (ex.: um revendedor `.ao`, a Hostinger, a GoDaddy, etc.). É lá que está o "dono legal" do domínio.
- **Nameservers:** uma instrução, guardada no registador, que diz "para saber o DNS deste domínio, perguntem a estes servidores". É a única coisa que o registador efetivamente controla no dia a dia — o resto da configuração DNS pode (e normalmente deve) viver noutro sítio.
- **Zona DNS:** a lista real de registos (`A`, `CNAME`, `MX`, `TXT`...) gerida pelo serviço para onde os nameservers apontam — pode ser o próprio registador, ou um serviço de DNS dedicado (Cloudflare, Route53, a DNS da Hostinger, etc.).

**A confusão mais comum:** mudar um registo `A` no sítio errado (porque os nameservers apontam para outro sítio qualquer) não tem efeito nenhum — o mundo continua a perguntar aos nameservers configurados, que continuam a responder com o que tinham antes.

### Registos essenciais

| Registo | Para quê |
|---|---|
| `A` | Aponta um nome (`@` = domínio nu, ou `www`) para um **endereço IPv4** — ex. o IP da tua VPS. |
| `AAAA` | O mesmo que `A`, mas para IPv6. |
| `CNAME` | Aponta um nome para **outro nome** (não um IP diretamente). Não pode coexistir com outro registo no mesmo nome. |
| `MX` | Diz qual servidor recebe o email desse domínio (`@dominio.com`). |
| `TXT` (SPF/DKIM/DMARC) | Registos de verificação usados por servidores de email para confirmar que um email "é mesmo" desse domínio (evita que outros enviem email a fingir ser tu). |

### Como descobrir onde está cada coisa

```bash
# Quem são os nameservers atuais do domínio?
curl -s "https://dns.google/resolve?name=TEUDOMINIO.com&type=NS"

# O que o domínio resolve para, neste momento, publicamente?
curl -s "https://dns.google/resolve?name=TEUDOMINIO.com&type=A"
```

Se a resposta tiver `"status": 2` e mencionar "REFUSED" ou "lame delegation", significa que os nameservers apontados pelo registador não têm, de facto, nenhuma zona configurada para esse domínio — ninguém "está em casa" do outro lado. É o sintoma clássico de um domínio comprado mas nunca verdadeiramente ligado a um serviço de DNS.

### Caso real (erro): CDN bloqueia registos A

No Padel4um, ao tentar criar um registo `A` (`@` → IP da VPS) através da Hostinger, a resposta foi:

```
[DNS:4006] DNS record validation error: Cannot add A/AAAA record when CDN is enabled
```

**Causa:** existia um produto de "Website" no alojamento partilhado da Hostinger, criado meses antes para esse domínio. Esse produto vem, por omissão, com um CDN próprio na frente — e enquanto esse CDN está ativo, a plataforma não deixa apontar `A`/`AAAA` diretamente para outro destino (como uma VPS externa), porque isso contornaria o próprio CDN.

**Lição:** se um domínio está "alojado" numa plataforma com CDN/proxy integrado (Hostinger, Cloudflare com proxy ativo, etc.), pode não ser possível apontar livremente os seus registos para fora dessa plataforma enquanto esse proxy estiver ligado. Antes de insistir em registos `A`, procura explicitamente uma opção de desligar o CDN/proxy para esse domínio.

### Caso real (erro maior): apagar o hosting apaga a zona DNS toda

Para resolver o bloqueio anterior, removemos o produto de "Website" no hPanel da Hostinger. **Consequência inesperada:** a zona DNS completa desse domínio desapareceu também — incluindo os registos `MX`/`SPF`/`DKIM`/`DMARC` que faziam o email `@dominio` funcionar. A ferramenta de DNS passou a responder `"Domain not found"` para esse domínio.

**Causa:** o domínio não estava registado nessa plataforma (era de um registador externo) — a zona DNS só existia ali **como efeito colateral** desse produto de hosting específico. Sem o produto, não havia "contentor" para a zona continuar a existir.

**Lição:** antes de remover qualquer produto de hosting associado a um domínio, pergunta sempre: *"esta configuração de DNS sobrevive à remoção deste produto, ou está dependente dele?"* Se não tiveres a certeza, **copia/exporta todos os registos DNS existentes** (um simples print ou cópia da lista já chega) antes de apagar nada. Recriar registos de email do zero é evitável; perder o histórico de configuração não é.

### Caminho recomendado: um provedor de DNS dedicado

A forma mais robusta de evitar os dois problemas acima é usar um serviço de DNS **independente** de qualquer hosting — por exemplo, a [Cloudflare](https://dash.cloudflare.com) (tem plano gratuito completo para gestão de DNS):

1. Cria conta → **Add a site** → o teu domínio → plano **Free**.
2. Adiciona os registos necessários (tabela acima). Para `A`/`CNAME`, garante que o **proxy está desligado** ("DNS only", ícone de nuvem cinzenta, não laranja) — assim a Cloudflare só serve DNS, sem se meter no meio do tráfego.
3. A Cloudflare mostra dois nameservers próprios (ex. `nome1.ns.cloudflare.com`, `nome2.ns.cloudflare.com`).
4. Vai ao **registador** do domínio (não à Cloudflare) e substitui os nameservers atuais por esses dois.
5. Espera a propagação (minutos a algumas horas, raramente mais num domínio internacional comum; ccTLDs específicos, como `.ao`, podem demorar mais).

A partir daqui, a Cloudflare é a única responsável pela zona DNS — independente de qualquer produto de hosting que crias ou apagas depois.

---

## Parte 6 — HTTPS com Let's Encrypt/Certbot

### Por que a ordem importa

Um certificado SSL/TLS gratuito (Let's Encrypt, via `certbot`) só pode ser emitido **depois** de o domínio já resolver publicamente para a tua VPS — porque o processo de emissão inclui um desafio: o Let's Encrypt visita `http://teudominio.com/.well-known/acme-challenge/...` para confirmar que controlas mesmo esse domínio. Sem DNS a apontar corretamente, esse desafio falha.

Por isso a sequência certa é sempre: **DNS primeiro, certificado depois.**

### Emitir o certificado

```bash
certbot --nginx -d teudominio.com -d www.teudominio.com
```

O certbot:
1. Confirma que o domínio resolve para esta VPS (desafio HTTP).
2. Obtém o certificado.
3. **Edita automaticamente** o ficheiro de configuração do nginx desse domínio, acrescentando os blocos `listen 443 ssl`, os caminhos para o certificado, e um redirecionamento de `80` para `443`.

Os certificados ficam guardados em `/etc/letsencrypt/live/teudominio.com/` (`fullchain.pem` e `privkey.pem`). Renovam-se automaticamente — o pacote `certbot` instala uma tarefa periódica própria para isso; podes confirmar com:

```bash
certbot certificates          # lista certificados ativos e validade
certbot renew --dry-run       # testa a renovação sem alterar nada
```

> **No teu VPS atual:** já existem três certificados emitidos (`muds.ao`, `ocuioso.com`, `srv1696690.hstgr.cloud`), todos válidos por ~90 dias a partir da emissão e renovados automaticamente. Quando o DNS do `padel4um.ao` estiver a apontar corretamente, o próximo passo é exatamente este comando `certbot --nginx -d padel4um.ao -d www.padel4um.ao`.

---

## Parte 7 — Checklist de corte (cutover) e verificação

Em vez de mudar o DNS real e "esperar para ver", valida cada camada isoladamente, da mais próxima da VPS para a mais distante:

1. **Direto na VPS, por IP/porta interna:**
   ```bash
   curl http://127.0.0.1:3003/
   ```
   Confirma que a app em si funciona, sem qualquer dependência de nginx ou DNS.

2. **Através do nginx, forçando o `Host` manualmente:**
   ```bash
   curl -H "Host: teudominio.com" http://127.0.0.1/
   ```
   Confirma que o bloco `server_name` está correto e o nginx está a encaminhar bem — sem depender de DNS nenhum.

3. **No teu computador, via ficheiro `hosts` (só localmente, não afeta mais ninguém):**

   Editar `C:\Windows\System32\drivers\etc\hosts` (como Administrador) e acrescentar:
   ```
   IP_DA_VPS   teudominio.com
   IP_DA_VPS   www.teudominio.com
   ```
   Agora consegues visitar `http://teudominio.com` no teu browser e ver o site real, mesmo que o DNS público ainda não esteja corrigido. Remove estas linhas depois de o DNS real estar a funcionar.

4. **DNS real**, depois de tudo confirmado nos passos anteriores:
   ```bash
   curl -s "https://dns.google/resolve?name=teudominio.com&type=A"
   ```
   Repete até deixar de dar `REFUSED`/`SERVFAIL` e mostrar o IP certo.

5. **HTTPS**, só depois do passo 4 estar consistente (Parte 6).

Esta ordem evita o erro mais comum: mudar o DNS, ver que "não funciona", e não saber se o problema é o DNS, o nginx, a app, ou só propagação ainda a decorrer — porque cada camada já foi validada em isolado antes.

---

## Apêndice A — Checklist rápido

- [ ] VPS acessível por SSH, firewall só com as portas necessárias abertas (22/80/443).
- [ ] Código na VPS (`git clone`/`pull` ou tar/SFTP).
- [ ] `.env` criado na VPS com os valores reais (nunca commitado no Git).
- [ ] `docker compose build && docker compose up -d` sem erros.
- [ ] `curl http://127.0.0.1:PORTA/` responde corretamente, de dentro da VPS.
- [ ] Porta interna escolhida não colide com outro projeto (`docker ps`).
- [ ] Ficheiro de site novo em `/etc/nginx/conf.d/projeto.conf`, com o `server_name` certo.
- [ ] `nginx -t` sem erros, `systemctl reload nginx` feito.
- [ ] `server_name` testado com `curl -H "Host: ..."` antes de qualquer alteração de DNS.
- [ ] Confirmado onde vive a zona DNS do domínio (registador vs. serviço de DNS dedicado).
- [ ] Registos `A`/`AAAA`/`MX`/`TXT` criados na zona DNS certa, com qualquer CDN/proxy desligado.
- [ ] Nameservers do domínio, no registador, a apontar para o serviço de DNS certo.
- [ ] `https://dns.google/resolve?name=...` a confirmar resolução correta (sem REFUSED/SERVFAIL).
- [ ] `certbot --nginx -d dominio -d www.dominio` executado com sucesso.
- [ ] Site acessível em `https://teudominio.com` a partir de uma rede externa (não só da própria VPS).

---

## Apêndice B — Glossário

- **VPS:** servidor virtual privado — uma máquina Linux completa, só tua, na nuvem.
- **DNS (Domain Name System):** o sistema que traduz nomes de domínio em endereços IP.
- **Nameserver:** o servidor que responde a perguntas de DNS sobre um domínio específico.
- **Zona DNS:** a lista de registos (A, MX, TXT, etc.) de um domínio.
- **Registo A/AAAA:** aponta um nome para um IPv4/IPv6.
- **Registo CNAME:** aponta um nome para outro nome (alias).
- **Registo MX:** define o servidor de receção de email de um domínio.
- **SPF/DKIM/DMARC:** mecanismos de verificação de autenticidade de email, baseados em registos TXT.
- **Reverse proxy:** um servidor (nginx, neste guia) que recebe pedidos públicos e os encaminha para a app certa internamente.
- **Container/Docker:** tecnologia de isolamento que empacota uma app com tudo o que precisa para correr, de forma consistente em qualquer máquina.
- **Docker Compose:** ferramenta para descrever e orquestrar vários containers relacionados num só ficheiro.
- **Certbot/Let's Encrypt:** ferramenta e autoridade certificadora gratuita para emitir certificados SSL/TLS.
- **Lame delegation:** quando os nameservers apontados por um domínio não respondem corretamente (ou recusam) pedidos sobre esse domínio — sintoma de configuração incompleta.
- **CDN (Content Delivery Network):** rede que faz cache/proxy de um site perto dos visitantes; quando "proxied", pode impedir o acesso direto aos registos DNS reais por baixo.

---

## Apêndice C — Cheat-sheet de comandos

**"O site não responde"**
```bash
docker compose ps                          # containers estão a correr?
docker compose logs -f web                 # algum erro nos logs?
curl http://127.0.0.1:PORTA/               # a app responde localmente?
nginx -t                                   # configuração do nginx é válida?
systemctl status nginx                     # o nginx está mesmo a correr?
curl -H "Host: teudominio.com" http://127.0.0.1/   # o proxy está a encaminhar bem?
```

**"Preciso de adicionar um novo projeto a esta VPS"**
```bash
docker ps --format '{{.Names}}\t{{.Ports}}'   # ver portas já ocupadas
grep -rn "nome-do-hostname" /etc/nginx/        # confirmar que o hostname está livre
# escolher a próxima porta livre, publicar nela no docker-compose.yml,
# criar /etc/nginx/conf.d/novo-projeto.conf, nginx -t, systemctl reload nginx
```

**"Preciso de renovar/verificar o certificado"**
```bash
certbot certificates
certbot renew --dry-run
```

**"Preciso de diagnosticar o DNS de um domínio"**
```bash
curl -s "https://dns.google/resolve?name=DOMINIO&type=NS"
curl -s "https://dns.google/resolve?name=DOMINIO&type=A"
curl -s "https://dns.google/resolve?name=www.DOMINIO&type=A"
```

**"Quero atualizar a app já em produção"**
```bash
cd /opt/projeto
git pull                       # ou: repetir o envio por tar/SFTP
docker compose build
docker compose up -d
docker compose ps               # confirmar que o healthcheck fica "healthy"
```

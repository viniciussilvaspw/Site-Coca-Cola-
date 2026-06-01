# 🥤 Coca-Cola Brasil — Landing Page

Uma landing page institucional da Coca-Cola Brasil, desenvolvida com **HTML, CSS e JavaScript puro**, sem frameworks ou dependências de build. Design fiel ao site oficial, totalmente responsivo e com navegação funcional.

---

## 📸 Preview

![Coca-Cola Landing Page](./Site-Coca-Cola.png)

> Abra o arquivo `index.html` diretamente no navegador para visualizar o projeto.

---

## ✨ Funcionalidades

- ✅ **Navbar fixa** com scroll suave para cada seção
- ✅ **Link ativo** no menu conforme a seção visível no scroll
- ✅ **Menu mobile** com animação hamburger (abre/fecha com ESC ou clique fora)
- ✅ **Hero** com curva vermelha via `clip-path` e animação flutuante na lata
- ✅ **Seção de Features** com 3 pilares e ícones FontAwesome
- ✅ **Seção de Sabores** com layout alternado estilo linha do tempo
- ✅ **Accordion nutricional** animado (um por vez, com seta rotacionável)
- ✅ **Seção "Refrescância"** com banner e texto posicionados via CSS Grid
- ✅ **Botões de lojas** com links reais (iFood, Rappi, Amazon, Mercado Livre, Americanas)
- ✅ **CTA Banner** com scroll suave para a seção de lojas
- ✅ **Footer** com links reais para redes sociais e políticas da Coca-Cola
- ✅ **100% responsivo** — mobile, tablet e desktop

### 📍 Localizador "Encontre perto de você"

Funcionalidade premium de geolocalização integrada ao botão **"ENCONTRE PERTO DE VOCÊ"**:

- ✅ **GPS real** via `navigator.geolocation` com alta precisão
- ✅ **Busca manual** por cidade ou endereço (geocoding via Nominatim/OSM)
- ✅ **Locais reais** — supermercados, conveniências, atacados e mercados via Overpass API (OpenStreetMap)
- ✅ **Distância exata** calculada pela fórmula Haversine (metros/km)
- ✅ **Ver rota** — abre Google Maps Directions do usuário ao local
- ✅ **Abrir no Google Maps** — abre o pin exato do estabelecimento
- ✅ **Modal premium** com glassmorphism, animações suaves e bottom sheet no mobile
- ✅ **Loading animado** com spinner e texto pulsante
- ✅ **Cache localStorage** com TTL de 10 minutos por coordenada
- ✅ **Debounce** de 600ms na busca manual
- ✅ **Tratamento completo de erros** — permissão negada, timeout, sem internet, cidade inválida, sem resultados
- ✅ **Acessibilidade** — `aria-modal`, `aria-label`, foco automático no input, ESC para fechar
- ✅ **Sem API key** — 100% gratuito usando OpenStreetMap + Nominatim

![Localizador Coca-Cola](./geolocalização.png)

> ⚠️ O GPS automático requer HTTPS ou localhost. A busca por cidade funciona em qualquer ambiente.

---

## 🗂️ Estrutura do Projeto

```
cocacola/
├── index.html                      # Estrutura HTML principal
├── css/
│   ├── style.css                   # Estilos globais da landing page
│   └── localizador.css             # Estilos do modal de geolocalização
├── js/
│   └── localizador.js              # Lógica completa do localizador
└── images/
    ├── logo-vermelho.png           # Logo Coca-Cola vermelho (navbar)
    ├── logo-branco.png             # Logo Coca-Cola branco (footer)
    ├── coca-cola.png               # Lata Coca-Cola Original (hero)
    ├── banner-coca-cola.png        # Banner seção "Refrescância"
    ├── coca-cola-original.png      # Garrafa — Seção Sabores
    ├── coca-cola-sem-acucar.png    # Garrafa Sem Açúcar — Seção Sabores
    └── coca-cola-cafe-espresso.png # Lata Café Espresso — Seção Sabores
```

---

## 🛠️ Tecnologias

| Tecnologia | Uso |
|---|---|
| HTML5 | Estrutura semântica |
| CSS3 | Grid, Flexbox, clip-path, glassmorphism, animações |
| JavaScript Vanilla | Menu mobile, accordion, scroll ativo, geolocalização |
| [Font Awesome 6](https://fontawesome.com/) | Ícones |
| [Google Fonts](https://fonts.google.com/) | Fontes Inter + Pacifico |
| [Overpass API](https://overpass-api.de/) | Busca de locais reais (OpenStreetMap) |
| [Nominatim](https://nominatim.openstreetmap.org/) | Geocoding por cidade/endereço |
| `navigator.geolocation` | GPS nativo do navegador |
| `localStorage` | Cache de resultados por coordenada |

---

## 🚀 Como usar

1. **Clone o repositório:**
   ```bash
   git clone https://github.com/seu-usuario/cocacola-landing.git
   cd cocacola-landing
   ```

2. **Abra no navegador** (busca por cidade funciona direto):
   ```bash
   # Duplo clique em index.html
   # ou arraste para o navegador
   ```

3. **Para GPS funcionar** (requer localhost):

   **Python:**
   ```bash
   python -m http.server 5500
   # acesse http://localhost:5500
   ```

   **VS Code:** instale a extensão **Live Server** → clique direito em `index.html` → *Open with Live Server*

> Não requer Node.js, npm, build ou dependências externas.

---

## 📍 Como funciona o Localizador

```
Clique no botão
      │
      ├─► GPS disponível? ──► getCurrentPosition() ──► Overpass API ──► Resultados
      │
      └─► Busca manual ──► Nominatim (geocoding) ──► Overpass API ──► Resultados
                                                              │
                                                    Cache localStorage (10min)
```

Cada resultado exibe:
- 🏪 Nome e tipo do estabelecimento
- 📍 Endereço completo
- 📏 Distância em metros ou km
- 🗺️ Botão **Ver rota** (Google Maps Directions)
- 🔍 Botão **Abrir no Google Maps**

---

## 📱 Responsividade

| Breakpoint | Comportamento |
|---|---|
| `> 960px` | Layout completo — navbar com todos os links |
| `≤ 960px` | Menu hamburger, colunas empilhadas |
| `≤ 640px` | Modal vira bottom sheet, cards em coluna única |
| `≤ 480px` | Tipografia reduzida, footer em coluna única |

---

## 🔗 Links das Seções

| Seção | ID | Descrição |
|---|---|---|
| Hero | `#produtos` | Lata principal com curva vermelha |
| Sustentabilidade | `#sustentabilidade` | 3 pilares da marca |
| Sobre | `#sobre` | Seção "Refrescância para todos os momentos" |
| Sabores | `#sabores` | Original, Sem Açúcar e Café Espresso |
| Contato | `#contato` | CTA banner com botão "Encontre perto de você" |
| Lojas | `#lojas` | Links para compra online |

---

## 🛒 Links de Compra

| Loja | Link |
|---|---|
| iFood | [ifood.com.br/busca?q=coca-cola](https://www.ifood.com.br/busca?q=coca-cola) |
| Rappi | [rappi.com.br/busca/coca-cola](https://www.rappi.com.br/busca/coca-cola) |
| Amazon | [amazon.com.br/s?k=coca-cola](https://www.amazon.com.br/s?k=coca-cola) |
| Mercado Livre | [mercadolivre.com.br/busca?q=coca-cola](https://www.mercadolivre.com.br/busca?q=coca-cola) |
| Americanas | [americanas.com.br/busca/coca-cola](https://www.americanas.com.br/busca/coca-cola) |

---

## 📄 Licença

Este projeto é uma reprodução educacional/portfólio da identidade visual da Coca-Cola Brasil.  
Todos os direitos da marca pertencem a **The Coca-Cola Company**.

---

<p align="center">Desenvolvido por Soares</p>

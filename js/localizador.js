/* ═══════════════════════════════════════════════════════════════
   LOCALIZADOR COCA-COLA — JavaScript Premium
   APIs: OpenStreetMap Overpass + Nominatim (gratuitas, sem chave)
   ═══════════════════════════════════════════════════════════════ */

const Localizador = (() => {

  /* ─── CONFIGURAÇÕES ─── */
  const CONFIG = {
    raio:          5000,           // raio de busca em metros
    maxResultados: 12,             // máx. de locais exibidos
    cacheTTL:      10 * 60 * 1000, // cache de 10 minutos
    debounceMs:    600,            // debounce da busca manual
    overpassURL:   'https://overpass-api.de/api/interpreter',
    nominatimURL:  'https://nominatim.openstreetmap.org',
  };

  /* ─── ESTADO INTERNO ─── */
  let state = {
    userLat:   null,
    userLng:   null,
    searching: false,
    debounceTimer: null,
  };

  /* ─── REFERÊNCIAS DOM (criadas ao montar o modal) ─── */
  let els = {};

  /* ════════════════════════════════════════════════════
     1. CONSTRUÇÃO DO MODAL
  ════════════════════════════════════════════════════ */
  function buildModal() {
    if (document.getElementById('locOverlay')) return; // já existe

    const html = `
    <div class="loc-overlay" id="locOverlay" role="dialog" aria-modal="true" aria-label="Encontre Coca-Cola perto de você">

      <div class="loc-modal" id="locModal">

        <!-- HEADER -->
        <div class="loc-header">
          <div class="loc-header-info">
            <div class="loc-header-icon"><i class="fas fa-map-location-dot"></i></div>
            <div>
              <h2>Encontre perto de você</h2>
              <p>Supermercados, conveniências e distribuidoras</p>
            </div>
          </div>
          <button class="loc-close" id="locClose" aria-label="Fechar modal">
            <i class="fas fa-xmark"></i>
          </button>
        </div>

        <!-- BUSCA MANUAL POR CIDADE -->
        <div class="loc-search-wrap">
          <span class="loc-search-label">Buscar por cidade ou endereço</span>
          <div class="loc-search-row">
            <input
              class="loc-search-input"
              id="locSearchInput"
              type="text"
              placeholder="Ex: São Paulo, SP ou Rua das Flores..."
              autocomplete="off"
              aria-label="Digite cidade ou endereço"
            />
            <button class="loc-search-btn" id="locSearchBtn">
              <i class="fas fa-magnifying-glass"></i> Buscar
            </button>
          </div>
        </div>

        <!-- DIVISOR -->
        <div class="loc-divider"><span>ou use sua localização</span></div>

        <!-- BOTÃO GPS -->
        <button class="loc-gps-btn" id="locGpsBtn">
          <i class="fas fa-location-crosshairs"></i>
          Usar minha localização atual
        </button>

        <!-- CORPO PRINCIPAL -->
        <div class="loc-body" id="locBody">

          <!-- Estado inicial -->
          <div class="loc-state-idle" id="locIdle">
            <i class="fas fa-store loc-state-icon"></i>
            <p>Digite uma cidade acima ou use sua<br>localização para encontrar pontos de venda.</p>
          </div>

          <!-- Loading -->
          <div class="loc-loading" id="locLoading">
            <div class="loc-spinner"></div>
            <span class="loc-loading-text" id="locLoadingText">Encontrando pontos próximos...</span>
          </div>

          <!-- Erro -->
          <div class="loc-error" id="locError">
            <div class="loc-error-icon"><i class="fas fa-triangle-exclamation"></i></div>
            <h3 id="locErrorTitle">Algo deu errado</h3>
            <p id="locErrorMsg">Tente novamente em instantes.</p>
          </div>

          <!-- Vazio -->
          <div class="loc-empty" id="locEmpty">
            <i class="fas fa-store-slash loc-empty-icon"></i>
            <h3>Nenhum local encontrado</h3>
            <p>Não encontramos pontos de venda nesta região.<br>Tente aumentar o raio ou buscar outra cidade.</p>
          </div>

          <!-- Cache badge -->
          <div class="loc-cache-badge" id="locCacheBadge">
            <i class="fas fa-clock-rotate-left"></i>
            <span>Resultados em cache — <button id="locRefreshBtn" style="background:none;border:none;cursor:pointer;color:inherit;font-size:inherit;font-weight:700;padding:0;text-decoration:underline;">Atualizar</button></span>
          </div>

          <!-- Resultados -->
          <div class="loc-results" id="locResults">
            <div class="loc-results-header">
              <span class="loc-results-count" id="locCount"></span>
              <span class="loc-results-location" id="locResultsLocation"></span>
            </div>
            <div id="locList"></div>
          </div>

        </div><!-- /loc-body -->
      </div><!-- /loc-modal -->
    </div><!-- /loc-overlay -->`;

    document.body.insertAdjacentHTML('beforeend', html);
    cacheEls();
    bindEvents();
  }

  /* ─── Cacheia referências DOM ─── */
  function cacheEls() {
    els = {
      overlay:      document.getElementById('locOverlay'),
      modal:        document.getElementById('locModal'),
      closeBtn:     document.getElementById('locClose'),
      gpsBtn:       document.getElementById('locGpsBtn'),
      searchInput:  document.getElementById('locSearchInput'),
      searchBtn:    document.getElementById('locSearchBtn'),
      body:         document.getElementById('locBody'),
      idle:         document.getElementById('locIdle'),
      loading:      document.getElementById('locLoading'),
      loadingText:  document.getElementById('locLoadingText'),
      error:        document.getElementById('locError'),
      errorTitle:   document.getElementById('locErrorTitle'),
      errorMsg:     document.getElementById('locErrorMsg'),
      empty:        document.getElementById('locEmpty'),
      results:      document.getElementById('locResults'),
      list:         document.getElementById('locList'),
      count:        document.getElementById('locCount'),
      location:     document.getElementById('locResultsLocation'),
      cacheBadge:   document.getElementById('locCacheBadge'),
      refreshBtn:   document.getElementById('locRefreshBtn'),
    };
  }

  /* ════════════════════════════════════════════════════
     2. EVENTOS
  ════════════════════════════════════════════════════ */
  function bindEvents() {
    /* Fechar */
    els.closeBtn.addEventListener('click', close);
    els.overlay.addEventListener('click', e => { if (e.target === els.overlay) close(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });

    /* GPS */
    els.gpsBtn.addEventListener('click', handleGPS);

    /* Busca manual — debounce no Enter / botão */
    els.searchBtn.addEventListener('click', handleManualSearch);
    els.searchInput.addEventListener('keydown', e => {
      if (e.key === 'Enter') handleManualSearch();
    });

    /* Atualizar cache */
    els.refreshBtn.addEventListener('click', () => {
      if (state.userLat) buscarLocais(state.userLat, state.userLng, true);
    });
  }

  /* ════════════════════════════════════════════════════
     3. ABRIR / FECHAR
  ════════════════════════════════════════════════════ */
  function open() {
    buildModal();
    requestAnimationFrame(() => {
      els.overlay.classList.add('active');
      els.searchInput.focus();
    });
    document.body.style.overflow = 'hidden';
  }

  function close() {
    if (!els.overlay) return;
    els.overlay.classList.remove('active');
    document.body.style.overflow = '';
  }

  /* ════════════════════════════════════════════════════
     4. GEOLOCALIZAÇÃO (GPS)
  ════════════════════════════════════════════════════ */
  function handleGPS() {
    if (!navigator.geolocation) {
      showError(
        'Navegador incompatível',
        'Seu navegador não suporta geolocalização. Use a busca por cidade acima.'
      );
      return;
    }

    setLoading('Obtendo sua localização...');
    els.gpsBtn.disabled = true;

    navigator.geolocation.getCurrentPosition(
      /* Sucesso */
      pos => {
        const { latitude: lat, longitude: lng } = pos.coords;
        state.userLat = lat;
        state.userLng = lng;
        els.gpsBtn.disabled = false;
        buscarLocais(lat, lng);
      },
      /* Erro */
      err => {
        els.gpsBtn.disabled = false;
        const msgs = {
          1: ['Permissão negada', 'Você bloqueou o acesso à localização. Libere nas configurações do navegador ou use a busca por cidade.'],
          2: ['Localização indisponível', 'Não foi possível determinar sua localização. Tente a busca por cidade.'],
          3: ['Tempo esgotado', 'A solicitação de localização demorou muito. Tente novamente.'],
        };
        const [titulo, msg] = msgs[err.code] || ['Erro desconhecido', 'Tente a busca por cidade.'];
        showError(titulo, msg);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  }

  /* ════════════════════════════════════════════════════
     5. BUSCA MANUAL (GEOCODING via Nominatim)
  ════════════════════════════════════════════════════ */
  function handleManualSearch() {
    const query = els.searchInput.value.trim();
    if (!query || state.searching) return;

    clearTimeout(state.debounceTimer);
    state.debounceTimer = setTimeout(async () => {
      setLoading(`Buscando "${query}"...`);
      els.searchBtn.disabled = true;

      try {
        const url = `${CONFIG.nominatimURL}/search?q=${encodeURIComponent(query)}&format=json&limit=1&countrycodes=br`;
        const res = await fetch(url, { headers: { 'Accept-Language': 'pt-BR' } });
        if (!res.ok) throw new Error('Nominatim falhou');

        const data = await res.json();
        if (!data.length) {
          showError('Cidade não encontrada', `Não localizamos "${query}". Verifique o nome e tente novamente.`);
          els.searchBtn.disabled = false;
          return;
        }

        const { lat, lon, display_name } = data[0];
        state.userLat = parseFloat(lat);
        state.userLng = parseFloat(lon);
        buscarLocais(state.userLat, state.userLng, false, display_name);
      } catch {
        showError('Erro na busca', 'Não foi possível geocodificar o endereço. Verifique sua conexão.');
      } finally {
        els.searchBtn.disabled = false;
      }
    }, CONFIG.debounceMs);
  }

  /* ════════════════════════════════════════════════════
     6. BUSCA DE LOCAIS — Overpass API (OpenStreetMap)
  ════════════════════════════════════════════════════ */
  async function buscarLocais(lat, lng, forceRefresh = false, locationLabel = null) {
    /* Verifica cache */
    const cacheKey = `loc_${lat.toFixed(3)}_${lng.toFixed(3)}`;
    if (!forceRefresh) {
      const cached = getCache(cacheKey);
      if (cached) {
        renderResultados(cached.locais, lat, lng, cached.label, true);
        return;
      }
    }

    setLoading('Encontrando pontos próximos...');
    state.searching = true;

    /* Query Overpass: supermercados, conveniências, bebidas, mercados */
    const query = `
      [out:json][timeout:20];
      (
        node["shop"="supermarket"](around:${CONFIG.raio},${lat},${lng});
        node["shop"="convenience"](around:${CONFIG.raio},${lat},${lng});
        node["shop"="drinks"](around:${CONFIG.raio},${lat},${lng});
        node["shop"="department_store"](around:${CONFIG.raio},${lat},${lng});
        node["amenity"="marketplace"](around:${CONFIG.raio},${lat},${lng});
        node["shop"="wholesale"](around:${CONFIG.raio},${lat},${lng});
      );
      out body;
    `;

    try {
      const res = await fetch(CONFIG.overpassURL, {
        method: 'POST',
        body:   'data=' + encodeURIComponent(query),
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      });

      if (!res.ok) throw new Error(`Overpass ${res.status}`);

      const data = await res.json();
      const locais = processarLocais(data.elements, lat, lng);

      /* Salva no cache */
      const label = locationLabel || 'Sua localização';
      setCache(cacheKey, { locais, label });

      renderResultados(locais, lat, lng, label, false);

    } catch (err) {
      showError(
        'Erro ao buscar locais',
        'Não foi possível conectar ao serviço de mapas. Verifique sua conexão e tente novamente.'
      );
      console.error('[Localizador]', err);
    } finally {
      state.searching = false;
    }
  }

  /* ─── Processa e ordena os elementos retornados ─── */
  function processarLocais(elements, userLat, userLng) {
    const tipoLabel = {
      supermarket:      { label: 'Supermercado', icon: 'fa-cart-shopping' },
      convenience:      { label: 'Conveniência',  icon: 'fa-store' },
      drinks:           { label: 'Bebidas',        icon: 'fa-bottle-droplet' },
      department_store: { label: 'Loja',           icon: 'fa-bag-shopping' },
      marketplace:      { label: 'Mercado',        icon: 'fa-shop' },
      wholesale:        { label: 'Atacado',        icon: 'fa-boxes-stacked' },
    };

    return elements
      .filter(e => e.lat && e.lon && e.tags?.name)
      .map(e => {
        const tipo = e.tags.shop || e.tags.amenity || 'store';
        const dist = haversine(userLat, userLng, e.lat, e.lon);
        const endereco = buildAddress(e.tags);
        return {
          id:       e.id,
          nome:     e.tags.name,
          tipo,
          tipoInfo: tipoLabel[tipo] || { label: 'Loja', icon: 'fa-store' },
          dist,
          distStr:  formatDist(dist),
          endereco,
          lat:      e.lat,
          lng:      e.lon,
        };
      })
      .sort((a, b) => a.dist - b.dist)
      .slice(0, CONFIG.maxResultados);
  }

  /* ─── Monta endereço legível a partir das tags OSM ─── */
  function buildAddress(tags) {
    const parts = [
      tags['addr:street'],
      tags['addr:housenumber'],
      tags['addr:suburb'] || tags['addr:neighbourhood'],
      tags['addr:city'],
    ].filter(Boolean);
    return parts.length ? parts.join(', ') : 'Endereço não disponível';
  }

  /* ════════════════════════════════════════════════════
     7. RENDERIZAÇÃO DOS RESULTADOS
  ════════════════════════════════════════════════════ */
  function renderResultados(locais, userLat, userLng, label, fromCache) {
    hideAll();

    if (!locais.length) {
      els.empty.classList.add('active');
      return;
    }

    /* Badge de cache */
    els.cacheBadge.classList.toggle('active', fromCache);

    /* Header */
    els.count.textContent = `${locais.length} ${locais.length === 1 ? 'local encontrado' : 'locais encontrados'}`;
    els.location.innerHTML = `<i class="fas fa-location-dot"></i> ${truncate(label, 40)}`;

    /* Cards */
    els.list.innerHTML = '';
    locais.forEach((loc, i) => {
      const card = buildCard(loc, userLat, userLng, i);
      els.list.appendChild(card);
    });

    els.results.classList.add('active');
  }

  /* ─── Constrói um card de resultado ─── */
  function buildCard(loc, userLat, userLng, index) {
    const mapsQuery  = encodeURIComponent(loc.nome + ' ' + loc.endereco);
    const routeURL   = `https://www.google.com/maps/dir/?api=1&origin=${userLat},${userLng}&destination=${loc.lat},${loc.lng}&travelmode=driving`;
    const mapsURL    = `https://www.google.com/maps/search/?api=1&query=${mapsQuery}&query_place_id=${loc.lat},${loc.lng}`;

    const div = document.createElement('div');
    div.className = 'loc-card';
    div.style.animationDelay = `${index * 60}ms`;

    div.innerHTML = `
      <div class="loc-card-info">
        <div class="loc-card-type"><i class="fas ${loc.tipoInfo.icon}"></i> ${loc.tipoInfo.label}</div>
        <p class="loc-card-name">${escapeHtml(loc.nome)}</p>
        <p class="loc-card-address"><i class="fas fa-location-dot"></i>${escapeHtml(loc.endereco)}</p>
        <div class="loc-card-actions">
          <a class="loc-btn-route" href="${routeURL}" target="_blank" rel="noopener" aria-label="Ver rota para ${escapeHtml(loc.nome)}">
            <i class="fas fa-route"></i> Ver rota
          </a>
          <a class="loc-btn-maps" href="${mapsURL}" target="_blank" rel="noopener" aria-label="Abrir ${escapeHtml(loc.nome)} no Google Maps">
            <i class="fab fa-google"></i> Google Maps
          </a>
        </div>
      </div>
      <div class="loc-distance">
        <span class="loc-distance-val">${loc.distStr.value}</span>
        <span class="loc-distance-unit">${loc.distStr.unit}</span>
      </div>
    `;

    return div;
  }

  /* ════════════════════════════════════════════════════
     8. ESTADOS DA UI
  ════════════════════════════════════════════════════ */
  function hideAll() {
    [els.idle, els.loading, els.error, els.empty, els.results, els.cacheBadge]
      .forEach(el => { el.classList.remove('active'); el.style.display = ''; });
  }

  function setLoading(msg = 'Carregando...') {
    hideAll();
    els.loadingText.textContent = msg;
    els.loading.classList.add('active');
  }

  function showError(title, msg) {
    hideAll();
    els.errorTitle.textContent = title;
    els.errorMsg.textContent   = msg;
    els.error.classList.add('active');
  }

  /* ════════════════════════════════════════════════════
     9. CACHE — localStorage com TTL
  ════════════════════════════════════════════════════ */
  function setCache(key, data) {
    try {
      localStorage.setItem(key, JSON.stringify({ ts: Date.now(), data }));
    } catch { /* ignora se localStorage bloqueado */ }
  }

  function getCache(key) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return null;
      const { ts, data } = JSON.parse(raw);
      if (Date.now() - ts > CONFIG.cacheTTL) { localStorage.removeItem(key); return null; }
      return data;
    } catch { return null; }
  }

  /* ════════════════════════════════════════════════════
     10. UTILITÁRIOS
  ════════════════════════════════════════════════════ */

  /* Fórmula de Haversine — distância entre dois pontos geográficos (metros) */
  function haversine(lat1, lng1, lat2, lng2) {
    const R  = 6371000;
    const φ1 = lat1 * Math.PI / 180;
    const φ2 = lat2 * Math.PI / 180;
    const Δφ = (lat2 - lat1) * Math.PI / 180;
    const Δλ = (lng2 - lng1) * Math.PI / 180;
    const a  = Math.sin(Δφ/2)**2 + Math.cos(φ1)*Math.cos(φ2)*Math.sin(Δλ/2)**2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  /* Formata distância para exibição */
  function formatDist(meters) {
    if (meters < 1000) return { value: Math.round(meters),     unit: 'm'  };
    return               { value: (meters / 1000).toFixed(1), unit: 'km' };
  }

  /* Trunca string longa */
  function truncate(str, max) {
    return str.length > max ? str.slice(0, max) + '…' : str;
  }

  /* Escapa HTML para evitar XSS */
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* ════════════════════════════════════════════════════
     API PÚBLICA
  ════════════════════════════════════════════════════ */
  return { open, close, init: buildModal };

})();

/* ─── Inicializa ao carregar o DOM ─── */
document.addEventListener('DOMContentLoaded', () => {

  /* Conecta TODOS os botões "Onde Comprar" / "Encontre perto de você" */
  const triggers = document.querySelectorAll(
    '.btn-outline-white, .btn-nav[onclick*="lojas"], [data-localizador]'
  );

  /* Botão específico do CTA banner */
  document.querySelectorAll('.cta-banner .btn-outline-white').forEach(btn => {
    btn.removeAttribute('onclick');
    btn.addEventListener('click', e => {
      e.preventDefault();
      Localizador.open();
    });
  });
});

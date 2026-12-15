/**
 * ITNEWS Reader - Interactive Logic & Live Feed Sync
 */

(function () {
  'use strict';

  // State
  let allPosts = [];
  let filteredPosts = [];
  let currentCountry = 'all';
  let currentTag = 'all';
  let searchQuery = '';
  let sortBy = 'newest';
  let displayedCount = 18;
  const PAGE_SIZE = 12;

  // DOM Elements
  const newsGrid = document.getElementById('newsGrid');
  const resultsCount = document.getElementById('resultsCount');
  const emptyState = document.getElementById('emptyState');
  const loadMoreBtn = document.getElementById('loadMoreBtn');
  const paginationWrapper = document.getElementById('paginationWrapper');
  const searchInput = document.getElementById('searchInput');
  const clearSearchBtn = document.getElementById('clearSearchBtn');
  const countrySelect = document.getElementById('countrySelect');
  const tagSelect = document.getElementById('tagSelect');
  const sortSelect = document.getElementById('sortSelect');
  const headerSubscribeBtn = document.getElementById('headerSubscribeBtn');
  const themeToggleBtn = document.getElementById('themeToggleBtn');
  const refreshFeedBtn = document.getElementById('refreshFeedBtn');
  const statusText = document.getElementById('statusText');
  const resetFiltersBtn = document.getElementById('resetFiltersBtn');
  const visitCountEl = document.getElementById('visitCount');

  // Reader Modal Elements
  const readerModal = document.getElementById('readerModal');
  const closeReaderBtn = document.getElementById('closeReaderBtn');
  const closeFooterBtn = document.getElementById('closeFooterBtn');
  const readerTitle = document.getElementById('readerTitle');
  const readerDate = document.getElementById('readerDate');
  const readerCategories = document.getElementById('readerCategories');
  const readerTags = document.getElementById('readerTags');
  const readerTagsWrapper = document.getElementById('readerTagsWrapper');
  const readerImage = document.getElementById('readerImage');
  const readerContent = document.getElementById('readerContent');
  const readerExternalLink = document.getElementById('readerExternalLink');
  const readerFooterAction = document.getElementById('readerFooterAction');
  const readerAuthorName = document.getElementById('readerAuthorName');
  const readerAuthorBioName = document.getElementById('readerAuthorBioName');
  const readerGeoTakeaways = document.getElementById('readerGeoTakeaways');
  const readerTakeawaysList = document.getElementById('readerTakeawaysList');

  // Reader Share Buttons Elements
  const shareWhatsappBtn = document.getElementById('shareWhatsappBtn');
  const shareLinkedinBtn = document.getElementById('shareLinkedinBtn');
  const shareXBtn = document.getElementById('shareXBtn');
  const shareFacebookBtn = document.getElementById('shareFacebookBtn');
  const shareInstagramBtn = document.getElementById('shareInstagramBtn');
  const shareEmailBtn = document.getElementById('shareEmailBtn');
  const shareCopyBtn = document.getElementById('shareCopyBtn');
  const shareToast = document.getElementById('shareToast');
  let currentOpenPost = null;

  // Country Flags dictionary (Orden alfabético)
  const COUNTRY_FLAGS = {
    'Argentina': '🇦🇷 Argentina',
    'Brasil': '🇧🇷 Brasil',
    'Chile': '🇨🇱 Chile',
    'Colombia': '🇨🇴 Colombia',
    'Costa Rica': '🇨🇷 Costa Rica',
    'Ecuador': '🇪🇨 Ecuador',
    'México': '🇲🇽 México',
    'Panamá': '🇵🇦 Panamá',
    'Perú': '🇵🇪 Perú',
    'Venezuela': '🇻🇪 Venezuela'
  };

  // Paleta de colores oficiales por país
  const COUNTRY_COLORS = {
    'Venezuela': '#641838',
    'Colombia': '#FCD116',
    'México': '#006847',
    'Panamá': '#DA291C',
    'Ecuador': '#FFD100',
    'Perú': '#D91023',
    'Chile': '#D52B1E',
    'Argentina': '#74ACDF'
  };

  // Init Theme - Dynamic Logo switcher based on light/dark mode
  function updateThemeLogos(theme) {
    const isDark = theme === 'dark';
    const logoSrc = isDark ? '/assets/imagenes/logo_large_white.png' : 'https://itnews.lat/assets/imagenes/logo_large_red.png';
    const brandLogo = document.querySelector('.brand-logo-img');
    const readerLogo = document.querySelector('.reader-brand-logo');
    if (brandLogo) brandLogo.src = logoSrc;
    if (readerLogo) readerLogo.src = logoSrc;
  }

  // Init Theme - Default to light theme
  const savedTheme = localStorage.getItem('itnews_theme') || 'light';
  document.documentElement.setAttribute('data-theme', savedTheme);
  updateThemeLogos(savedTheme);

  themeToggleBtn.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('itnews_theme', next);
    updateThemeLogos(next);
  });

  // Known Latin American country names for category mapping (Orden alfabético)
  const KNOWN_COUNTRIES = [
    'Argentina', 'Brasil', 'Chile', 'Colombia', 'Costa Rica',
    'Ecuador', 'México', 'Panamá', 'Perú', 'Venezuela'
  ];

  // Helper to determine the display country badge text based on active filter and post countries
  function getDisplayCountryBadge(post) {
    const categories = post.categories || [];
    // If a specific country is active in the filter
    if (currentCountry && currentCountry !== 'all') {
      const match = categories.find(c => 
        c.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "") === 
        currentCountry.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      );
      if (match) {
        return COUNTRY_FLAGS[match] || match;
      }
    }

    // When showing all countries (or general view):
    // Count how many recognized Latin American countries it has
    const recognizedCount = categories.filter(c => 
      KNOWN_COUNTRIES.some(k => k.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "") === c.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""))
    ).length;

    // If it covers 5 or more countries (or all primary ones), display "🌎 Latinoamérica"
    if (categories.length >= 5 || recognizedCount >= 5) {
      return '🌎 Latinoamérica';
    }

    // If it covers specific countries (less than 5), show the primary country or up to 2
    if (categories.length > 0) {
      const primary = categories[0];
      return COUNTRY_FLAGS[primary] || primary;
    }

    return '🌎 Latinoamérica';
  }

  // Obtener color oficial del país para bordes y acentos visuales
  function getPostCountryColor(post) {
    const categories = post.categories || [];
    if (categories.length >= 5) return '#c91f28'; // Rojo corporativo ITNEWS para Latinoamérica
    for (const c of categories) {
      for (const [k, hex] of Object.entries(COUNTRY_COLORS)) {
        if (c.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "") === 
            k.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")) {
          return hex;
        }
      }
    }
    return '#c91f28';
  }

  // Load Data with automatic instant live sync from feed.xml
  async function loadData(isBackgroundSync = false) {
    if (!isBackgroundSync) {
      statusText.textContent = 'Sincronizando...';
    }
    let hasUpdated = false;

    try {
      // 1. Cargar el catálogo base posts_data.json si aún no hay posts
      if (allPosts.length === 0) {
        try {
          const localRes = await fetch('posts_data.json?t=' + Date.now());
          if (localRes.ok) {
            allPosts = await localRes.json();
            hasUpdated = true;
          }
        } catch (err) {
          console.warn('No se pudo cargar posts_data.json local:', err);
        }
      }

      // 2. Sincronización en vivo DIRECTA desde feed.xml (con bypass de caché)
      try {
        const feedUrl = '../feed.xml?t=' + Date.now();
        const feedRes = await fetch(feedUrl, { cache: 'no-store' });
        if (feedRes.ok) {
          const xmlText = await feedRes.text();
          const countAdded = parseAndMergeFeedXml(xmlText);
          if (countAdded > 0) {
            hasUpdated = true;
            console.log(`[Auto-Sync] feed.xml sincronizado: ${countAdded} artículos actualizados/agregados.`);
          }
        }
      } catch (feedErr) {
        // Intento alternativo con URL absoluta en producción si falla relativa
        try {
          const feedRes2 = await fetch('https://itnews.lat/feed.xml?t=' + Date.now(), { cache: 'no-store' });
          if (feedRes2.ok) {
            const xmlText2 = await feedRes2.text();
            const countAdded2 = parseAndMergeFeedXml(xmlText2);
            if (countAdded2 > 0) hasUpdated = true;
          }
        } catch (e) {
          console.warn('Error sincronizando feed.xml:', e);
        }
      }

      // 3. Fallback complementario desde search.json
      try {
        const searchRes = await fetch('../search.json?t=' + Date.now(), { cache: 'no-store' });
        if (searchRes.ok) {
          const livePosts = await searchRes.json();
          mergeLiveSearchPosts(livePosts);
        }
      } catch (searchErr) {
        // Silencioso, feed.xml tiene prioridad
      }

      statusText.textContent = 'En línea';
      if (hasUpdated || !isBackgroundSync) {
        applyFiltersAndSort();
      }
    } catch (error) {
      console.error('Error general cargando noticias:', error);
      statusText.textContent = 'Modo Local';
      if (allPosts.length === 0) {
        newsGrid.innerHTML = `
          <div class="empty-state" style="grid-column: 1 / -1;">
            <i class="ri-error-warning-line"></i>
            <h3>Error al cargar los artículos</h3>
            <p>No se pudo conectar al repositorio de noticias. Revisa la conexión de red.</p>
          </div>
        `;
      }
    }
  }

  // Helper para normalizar identificadores o URLs (remover protocolo, dominio, barras y extensión)
  function getPostSlugKey(post) {
    if (!post) return '';
    if (post.id) {
      const cleanId = String(post.id).toLowerCase().replace(/\.html$/, '').replace(/^\/+/, '').split('/').pop();
      if (cleanId) return cleanId;
    }
    const targetUrl = post.url || '';
    if (targetUrl) {
      const clean = targetUrl.toLowerCase()
        .replace(/^https?:\/\/[^\/]+/, '')
        .replace(/\.html$/, '')
        .replace(/^\/+/, '')
        .split('/')
        .pop();
      if (clean) return clean;
    }
    if (post.title) {
      return post.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 50);
    }
    return '';
  }

  // Parsear feed.xml en vivo e integrar los artículos inmediatamente
  function parseAndMergeFeedXml(xmlString) {
    if (!xmlString) return 0;
    let addedCount = 0;

    try {
      const sanitizedXml = xmlString.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '');
      const parser = new DOMParser();
      const xmlDoc = parser.parseFromString(sanitizedXml, 'application/xml');
      const items = xmlDoc.querySelectorAll('item');
      if (!items || items.length === 0) return 0;

      // Mapear posts existentes por slug/key y URL
      const existingKeyMap = new Map();
      allPosts.forEach((p, idx) => {
        const key = getPostSlugKey(p);
        if (key && !existingKeyMap.has(key)) existingKeyMap.set(key, idx);
        if (p.url) {
          const norm = p.url.toLowerCase().replace(/^https?:\/\//, '');
          if (!existingKeyMap.has(norm)) existingKeyMap.set(norm, idx);
        }
      });

      const newItemsList = [];

      items.forEach(item => {
        const title = item.querySelector('title')?.textContent?.trim() || '';
        const link = item.querySelector('link')?.textContent?.trim() || '';
        const pubDateRaw = item.querySelector('pubDate')?.textContent?.trim() || '';
        const description = item.querySelector('description')?.textContent?.trim() || '';
        const contentEncoded = item.getElementsByTagNameNS('http://purl.org/rss/1.0/modules/content/', 'encoded')[0]?.textContent?.trim() 
          || item.querySelector('encoded')?.textContent?.trim() || '';
        const rawBody = contentEncoded || description;

        // Extraer takeaways estructurados si existen en el feed
        const takeawayEls = item.querySelectorAll('takeaway');
        const xmlTakeaways = Array.from(takeawayEls).map(el => el.textContent?.trim()).filter(Boolean);
        
        // Extraer categorías y tags
        const categoryElements = item.querySelectorAll('category');
        const categories = [];
        const tags = [];

        categoryElements.forEach(catEl => {
          const val = catEl.textContent?.trim();
          if (!val) return;
          const isCountry = KNOWN_COUNTRIES.some(kc => 
            kc.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "") === 
            val.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
          );
          if (isCountry) {
            if (!categories.includes(val)) categories.push(val);
          } else {
            if (!tags.includes(val)) tags.push(val);
          }
        });

        // Extraer imagen de forma ultra-robusta (namespaces XML, atributos y búsqueda en description)
        let image = '';
        let detailImage = '';
        
        const mediaEls = [
          item.querySelector('media\\:content'),
          item.querySelector('content'),
          item.querySelector('media\\:thumbnail'),
          item.querySelector('thumbnail'),
          ...Array.from(item.getElementsByTagNameNS('http://search.yahoo.com/mrss/', 'content')),
          ...Array.from(item.getElementsByTagNameNS('http://search.yahoo.com/mrss/', 'thumbnail')),
          ...Array.from(item.getElementsByTagName('media:content')),
          ...Array.from(item.getElementsByTagName('media:thumbnail'))
        ].filter(Boolean);

        for (const el of mediaEls) {
          const u = el.getAttribute('url') || el.getAttribute('href');
          if (u && u.startsWith('http')) {
            image = u.trim();
            break;
          }
        }

        if (!image && description) {
          const imgMatch = description.match(/<img[^>]+src=["'](https?:\/\/[^"']+)["']/i) || 
                           description.match(/!\[.*?\]\((https?:\/\/[^\)]+)\)/i);
          if (imgMatch && !imgMatch[1].includes('metricool') && !imgMatch[1].includes('c3po.jpg')) {
            image = imgMatch[1].trim();
          }
        }

        if (image) {
          detailImage = image.replace('/540x320/', '/1024x680/').replace('-p.jpg', '-g.jpg');
        } else {
          image = 'https://raw.githubusercontent.com/itnewslat/assets/refs/heads/master/img/540x320/itnewslat-p.jpg';
          detailImage = 'https://raw.githubusercontent.com/itnewslat/assets/refs/heads/master/img/1024x680/itnewslat-g.jpg';
        }

        // Formatear fecha
        let dateIso = '';
        if (pubDateRaw) {
          const parsedD = new Date(pubDateRaw);
          if (!isNaN(parsedD.getTime())) {
            const y = parsedD.getFullYear();
            const m = String(parsedD.getMonth() + 1).padStart(2, '0');
            const d = String(parsedD.getDate()).padStart(2, '0');
            const hh = String(parsedD.getHours()).padStart(2, '0');
            const mm = String(parsedD.getMinutes()).padStart(2, '0');
            dateIso = `${y}-${m}-${d} ${hh}:${mm} -0400`;
          }
        }

        // Normalizar URL a https://itnews.lat/...
        let canonicalUrl = link;
        if (canonicalUrl.startsWith('http://')) {
          canonicalUrl = canonicalUrl.replace('http://', 'https://');
        }

        const slug = link.split('/').pop().replace('.html', '').toLowerCase();
        const normUrlNoProto = link.toLowerCase().replace(/^https?:\/\//, '');

        // Limpieza de snippet para la tarjeta
        const cleanSnippet = description
          .replace(/<table[\s\S]*?<\/table>/gi, '')
          .replace(/<[^>]+>/g, '')
          .replace(/[#>*_`]/g, '')
          .replace(/\s+/g, ' ')
          .trim();
        const snippet = cleanSnippet.length > 200 ? cleanSnippet.substring(0, 200) + '...' : cleanSnippet;

        // Extraer bandera superNews
        const superNewsVal = item.querySelector('superNews')?.textContent?.trim()?.toLowerCase();
        const isSuperNews = superNewsVal === 'true';

        const postObject = {
          id: slug || title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          title: title,
          date: dateIso || new Date().toISOString(),
          superNews: isSuperNews,
          image: image,
          detailImage: detailImage,
          categories: categories.length ? categories : ['Latinoamérica'],
          tags: tags.length ? tags : ['Actualidad'],
          url: canonicalUrl,
          snippet: snippet || 'Consulta la noticia completa en ITNEWS.LAT',
          body: rawBody
        };
        if (xmlTakeaways.length > 0) {
          postObject.takeaways = xmlTakeaways;
        }

        const existingKey = existingKeyMap.has(slug) ? slug : (existingKeyMap.has(normUrlNoProto) ? normUrlNoProto : null);

        if (existingKey !== null) {
          // Actualizar artículo existente si trae contenido fresco sin sobreescribir datos ricos existentes
          const existingIndex = existingKeyMap.get(existingKey);
          if (allPosts[existingIndex]) {
            allPosts[existingIndex].title = postObject.title;
            const currentBody = allPosts[existingIndex].body || '';
            const isCorruptedOrSocial = currentBody.includes('\uD83D\uDCCC') || currentBody.includes('@itnewslat') || currentBody.includes('Lo que debes saber:') || currentBody.length < 350;
            if (postObject.body && (isCorruptedOrSocial || currentBody.length < postObject.body.length)) {
              allPosts[existingIndex].body = postObject.body;
            }
            if (xmlTakeaways && xmlTakeaways.length > 0) {
              allPosts[existingIndex].takeaways = xmlTakeaways;
            }
            if (postObject.snippet) allPosts[existingIndex].snippet = postObject.snippet;
            if (postObject.image && !postObject.image.includes('itnewslat-p.jpg') && (!allPosts[existingIndex].image || allPosts[existingIndex].image.includes('itnewslat-p.jpg'))) {
              allPosts[existingIndex].image = postObject.image;
            }
            if (postObject.superNews !== undefined) {
              allPosts[existingIndex].superNews = postObject.superNews;
            }
            if (postObject.detailImage && !postObject.detailImage.includes('itnewslat-g.jpg') && (!allPosts[existingIndex].detailImage || allPosts[existingIndex].detailImage.includes('itnewslat-g.jpg'))) {
              allPosts[existingIndex].detailImage = postObject.detailImage;
            }
            // Preservar categorías existentes si ya tiene países definidos
            if (categories.length > 0 && (!allPosts[existingIndex].categories || allPosts[existingIndex].categories.length === 0 || allPosts[existingIndex].categories.includes('Latinoamérica'))) {
              allPosts[existingIndex].categories = categories;
            }
          }
        } else {
          // Es un artículo nuevo recién agregado a feed.xml: colocar en lista a agregar
          newItemsList.push(postObject);
          existingKeyMap.set(slug, -1);
          existingKeyMap.set(normUrlNoProto, -1);
          addedCount++;
        }
      });

      if (newItemsList.length > 0) {
        allPosts.unshift(...newItemsList);
      }
    } catch (err) {
      console.warn('Error procesando XML de feed:', err);
    }

    return addedCount;
  }

  // Merge complementario de search.json (solo enriquece o añade si no existe)
  function mergeLiveSearchPosts(livePosts) {
    if (!Array.isArray(livePosts) || livePosts.length === 0) return;
    
    // Mapeo completo de keys existentes para evitar duplicados vacíos
    const existingKeyMap = new Map();
    allPosts.forEach((p, idx) => {
      const key = getPostSlugKey(p);
      if (key && !existingKeyMap.has(key)) existingKeyMap.set(key, idx);
      if (p.url) {
        const norm = p.url.toLowerCase().replace(/^https?:\/\//, '').replace(/\.html$/, '');
        if (!existingKeyMap.has(norm)) existingKeyMap.set(norm, idx);
      }
    });

    livePosts.forEach(lp => {
      let url = lp.url || '';
      if (url && !url.startsWith('http')) {
        url = `https://itnews.lat${url.startsWith('/') ? '' : '/'}${url}`;
      }
      const slug = url.split('/').pop().replace('.html', '').toLowerCase();
      const normUrl = url.toLowerCase().replace(/^https?:\/\//, '').replace(/\.html$/, '');
      
      // Procesar categorías de search.json (array o string)
      let parsedCategories = [];
      if (Array.isArray(lp.categories) && lp.categories.length > 0) {
        parsedCategories = lp.categories;
      } else if (lp.category && typeof lp.category === 'string' && lp.category.trim()) {
        parsedCategories = [lp.category.trim()];
      }

      const matchIdx = existingKeyMap.has(slug) ? existingKeyMap.get(slug) : (existingKeyMap.has(normUrl) ? existingKeyMap.get(normUrl) : null);

      if (matchIdx !== null && allPosts[matchIdx]) {
        const found = allPosts[matchIdx];
        if (lp.superNews !== undefined) {
          found.superNews = Boolean(lp.superNews);
        }
        if (parsedCategories.length > 0 && (!found.categories || found.categories.length === 0 || found.categories.includes('Latinoamérica'))) {
          found.categories = parsedCategories;
        }
        if (lp.image && (!found.image || found.image.includes('itnewslat-p.jpg'))) {
          found.image = lp.image;
        }
        if (lp.detailImage && (!found.detailImage || found.detailImage.includes('itnewslat-g.jpg'))) {
          found.detailImage = lp.detailImage;
        }
      } else if (slug) {
        // Solo agregar si realmente no existía en allPosts
        allPosts.unshift({
          id: slug,
          title: lp.title || 'Publicación reciente',
          date: lp.date || new Date().toISOString(),
          superNews: Boolean(lp.superNews),
          image: lp.image || 'https://raw.githubusercontent.com/itnewslat/assets/refs/heads/master/img/540x320/itnewslat-p.jpg',
          detailImage: lp.detailImage || lp.image || 'https://raw.githubusercontent.com/itnewslat/assets/refs/heads/master/img/1024x680/itnewslat-g.jpg',
          categories: parsedCategories.length ? parsedCategories : ['Latinoamérica'],
          tags: lp.tags ? (Array.isArray(lp.tags) ? lp.tags : lp.tags.split(',').map(t => t.trim())) : ['Actualidad'],
          url: url,
          snippet: 'Consulta el artículo completo en el portal oficial de ITNEWS.LAT.',
          body: ''
        });
        existingKeyMap.set(slug, 0);
        existingKeyMap.set(normUrl, 0);
      }
    });
  }

  // Filter & Sort Engine
  function applyFiltersAndSort() {
    // Deduplicación estricta en allPosts antes de filtrar
    const seenPostKeys = new Set();
    allPosts = allPosts.filter(p => {
      const key = getPostSlugKey(p);
      if (!key) return true;
      if (seenPostKeys.has(key)) return false;
      seenPostKeys.add(key);
      return true;
    });

    const q = searchQuery.toLowerCase().trim();

    filteredPosts = allPosts.filter(post => {
      // 1. Country Filter
      if (currentCountry !== 'all') {
        const hasCountry = post.categories && post.categories.some(c => 
          c.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "") === 
          currentCountry.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
        );
        if (!hasCountry) return false;
      }

      // 2. Tag Filter
      if (currentTag !== 'all') {
        const hasTag = post.tags && post.tags.some(t => 
          t.toLowerCase().includes(currentTag.toLowerCase()) || 
          currentTag.toLowerCase().includes(t.toLowerCase())
        );
        if (!hasTag) return false;
      }

      // 3. Search Query
      if (q) {
        const inTitle = post.title && post.title.toLowerCase().includes(q);
        const inSnippet = post.snippet && post.snippet.toLowerCase().includes(q);
        const inBody = post.body && post.body.toLowerCase().includes(q);
        const inTags = post.tags && post.tags.some(t => t.toLowerCase().includes(q));
        const inCategories = post.categories && post.categories.some(c => c.toLowerCase().includes(q));
        if (!inTitle && !inSnippet && !inBody && !inTags && !inCategories) {
          return false;
        }
      }

      return true;
    });

    // Sorting
    filteredPosts.sort((a, b) => {
      if (sortBy === 'newest') {
        return (b.date || '').localeCompare(a.date || '');
      } else if (sortBy === 'oldest') {
        return (a.date || '').localeCompare(b.date || '');
      } else if (sortBy === 'title') {
        return (a.title || '').localeCompare(b.title || '');
      }
      return 0;
    });

    displayedCount = 18;
    renderPosts();
  }

  function renderPostCard(post) {
    const flagText = getDisplayCountryBadge(post);
    const countryColor = getPostCountryColor(post);
    const displayImage = post.image || post.detailImage || 'https://raw.githubusercontent.com/itnewslat/assets/refs/heads/master/img/540x320/itnewslat-p.jpg';
    const tagsList = (post.tags || []).slice(0, 2);

    return `
      <article class="news-card" data-id="${post.id}" style="border-top: 3px solid ${countryColor};">
        <div class="card-media">
          <img src="${displayImage}" alt="${escapeHtml(post.title)}" loading="lazy" onerror="this.src='https://raw.githubusercontent.com/itnewslat/assets/refs/heads/master/img/540x320/itnewslat-p.jpg'">
          <span class="card-country-badge" style="border-color: ${countryColor}80; box-shadow: 0 2px 8px ${countryColor}33;">${escapeHtml(flagText)}</span>
        </div>
        <div class="card-content">
          ${tagsList.length ? `
            <div class="card-tags">
              ${tagsList.map(t => `<span class="tag-badge">#${escapeHtml(t)}</span>`).join('')}
            </div>
          ` : ''}
          <h3 class="card-title">${escapeHtml(post.title)}</h3>
          <p class="card-snippet">${escapeHtml(post.snippet)}</p>
          <div class="card-footer">
            <span class="card-date"><i class="ri-time-line"></i> ${formatDate(post.date)}</span>
            <span class="card-read-action">Leer artículo <i class="ri-arrow-right-line"></i></span>
          </div>
        </div>
      </article>
    `;
  }

  function renderSpecialReportCard(post) {
    const flagText = getDisplayCountryBadge(post);
    const countryColor = getPostCountryColor(post);
    // Prefer higher resolution image for the special report
    const displayImage = post.detailImage || post.image || 'https://raw.githubusercontent.com/itnewslat/assets/refs/heads/master/img/1024x680/itnewslat-g.jpg';
    const tagsList = post.tags || ['Actualidad'];

    return `
      <article class="news-card special-report-card" data-id="${post.id}" style="border-top: 4px solid ${countryColor};">
        <div class="special-card-media">
          <img src="${displayImage}" alt="${escapeHtml(post.title)}" loading="lazy" onerror="this.src='https://raw.githubusercontent.com/itnewslat/assets/refs/heads/master/img/540x320/itnewslat-p.jpg'">
          <span class="card-country-badge" style="border-color: ${countryColor}80; box-shadow: 0 2px 8px ${countryColor}33;">${escapeHtml(flagText)}</span>
          <span class="special-highlight-badge"><i class="ri-star-fill"></i> Reportaje Especial</span>
        </div>
        <div class="special-card-content">
          <div class="special-card-topbar">
            <div class="card-tags">
              ${tagsList.slice(0, 3).map(t => `<span class="tag-badge">#${escapeHtml(t)}</span>`).join('')}
            </div>
            <span class="special-card-eyebrow">COBERTURA EXCLUSIVA</span>
          </div>
          <h2 class="special-card-title">${escapeHtml(post.title)}</h2>
          <p class="special-card-snippet">${escapeHtml(post.snippet)}</p>
          <div class="special-card-footer">
            <span class="card-date"><i class="ri-time-line"></i> ${formatDate(post.date)}</span>
            <span class="special-read-btn">
              <span>Leer reportaje completo</span>
              <i class="ri-arrow-right-line"></i>
            </span>
          </div>
        </div>
      </article>
    `;
  }


  // Render Grid
  function renderPosts() {
    resultsCount.textContent = `${filteredPosts.length} publicaciones encontradas`;

    if (filteredPosts.length === 0) {
      newsGrid.innerHTML = '';
      emptyState.style.display = 'block';
      paginationWrapper.style.display = 'none';
      return;
    }

    emptyState.style.display = 'none';

    // Identificar articulos identificados como superNews: true
    const superNewsList = filteredPosts.filter(p => Boolean(p.superNews));
    const regularPosts = filteredPosts.filter(p => !p.superNews);

    let renderedHtml = '';

    // SECCIÓN REPORTAJE ESPECIAL: antes de la sección LO ÚLTIMO
    if (superNewsList.length > 0) {
      renderedHtml += `
        <div class="feed-section-divider special-section-divider">
          <span class="feed-section-title special-section-title">
            <i class="ri-star-smile-fill"></i> REPORTAJE ESPECIAL
          </span>
          <span class="feed-section-badge special-section-badge">Destacado</span>
        </div>
      `;
      // Renderizar el/los artículos con superNews: true
      superNewsList.slice(0, 2).forEach(post => {
        renderedHtml += renderSpecialReportCard(post);
      });
    }

    // Artículos regulares para paginar
    const toShow = regularPosts.slice(0, displayedCount);

    // Helpers para crear banners del feed con tracking de impresiones y clics
    function createFeedBannerHtml(bannerKey) {
      if (typeof window.getFeedBannerHtml === 'function') {
        return window.getFeedBannerHtml(bannerKey);
      }
      return '';
    }

    let hasRenderedBanner1 = false;
    let hasRenderedBanner2 = false;
    let hasRenderedBanner3 = false;
    let hasRenderedLatestHeader = false;
    let hasRenderedPreviousHeader = false;

    if (sortBy === 'newest') {
      const firstPostDate = toShow[0] && toShow[0].date ? toShow[0].date.substring(0, 10) : '';

      toShow.forEach((post, index) => {
        const postDateOnly = post.date ? post.date.substring(0, 10) : '';
        const isLatestDay = Boolean(firstPostDate && postDateOnly === firstPostDate);

        // 1. Banner Antes de "Lo último" (al inicio del feed)
        if (!hasRenderedBanner1) {
          renderedHtml += createFeedBannerHtml('hero_banner');
          hasRenderedBanner1 = true;
        }

        // Encabezado "Lo último"
        if (isLatestDay && !hasRenderedLatestHeader) {
          renderedHtml += `
            <div class="feed-section-divider">
              <span class="feed-section-title"><i class="ri-flashlight-fill"></i> Lo último</span>
              <span class="feed-section-badge">Noticias de hoy</span>
            </div>
          `;
          hasRenderedLatestHeader = true;
        }

        // 2. Banner Antes de "Anteriores" (cuando cambia la fecha o tras los primeros 3 posts)
        if (!hasRenderedBanner2 && (!isLatestDay || index === 3)) {
          renderedHtml += createFeedBannerHtml('banner_before_previous');
          hasRenderedBanner2 = true;
          if (!hasRenderedPreviousHeader) {
            renderedHtml += `
              <div class="feed-section-divider">
                <span class="feed-section-title"><i class="ri-history-line"></i> Anteriores</span>
                <span class="feed-section-badge secondary">Ediciones previas</span>
              </div>
            `;
            hasRenderedPreviousHeader = true;
          }
        }

        // 3. Banner Después de un bloque de 3 filas (tras el 9no artículo)
        if (!hasRenderedBanner3 && index === 9) {
          renderedHtml += createFeedBannerHtml('banner_after_3_rows');
          hasRenderedBanner3 = true;
        }

        renderedHtml += renderPostCard(post);
      });
    } else {
      toShow.forEach((post, index) => {
        if (!hasRenderedBanner1 && index === 0) {
          renderedHtml += createFeedBannerHtml('hero_banner');
          hasRenderedBanner1 = true;
        }
        if (!hasRenderedBanner2 && index === 3) {
          renderedHtml += createFeedBannerHtml('banner_before_previous');
          hasRenderedBanner2 = true;
        }
        if (!hasRenderedBanner3 && index === 9) {
          renderedHtml += createFeedBannerHtml('banner_after_3_rows');
          hasRenderedBanner3 = true;
        }
        renderedHtml += renderPostCard(post);
      });
    }

    newsGrid.innerHTML = renderedHtml;

    // Vincular tracking de clics a banners inyectados dinámicamente en el feed
    if (typeof window.bindFeedBannerClicks === 'function') {
      window.bindFeedBannerClicks(newsGrid);
    }

    // Pagination Button
    if (displayedCount < regularPosts.length) {
      paginationWrapper.style.display = 'flex';
    } else {
      paginationWrapper.style.display = 'none';
    }

    // Attach Click Events to Cards
    newsGrid.querySelectorAll('.news-card').forEach(card => {
      card.addEventListener('click', () => {
        const id = card.getAttribute('data-id');
        const post = allPosts.find(p => p.id === id || getPostSlugKey(p) === id);
        if (post) openReader(post);
      });
    });
  }

  // Open In-App Reader Modal
  async function openReader(post) {
    readerTitle.textContent = post.title;
    readerDate.textContent = formatDate(post.date);

    // Categories (Countries)
    if (post.categories && post.categories.length) {
      if (currentCountry && currentCountry !== 'all') {
        // Highlight active filter country
        const activeMatch = post.categories.find(c => 
          c.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "") === 
          currentCountry.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
        );
        if (activeMatch) {
          const isRegional = post.categories.length >= 5;
          readerCategories.innerHTML = `
            <span class="reader-country-tag active-filter">${escapeHtml(COUNTRY_FLAGS[activeMatch] || activeMatch)}</span>
            ${isRegional ? `<span class="reader-country-tag secondary">🌎 Cobertura Regional (Latinoamérica)</span>` : ''}
          `;
        } else {
          readerCategories.innerHTML = post.categories.map(c => 
            `<span class="reader-country-tag">${escapeHtml(COUNTRY_FLAGS[c] || c)}</span>`
          ).join('');
        }
      } else if (post.categories.length >= 5) {
        readerCategories.innerHTML = `
          <span class="reader-country-tag">🌎 Latinoamérica (Regional)</span>
          <span class="reader-country-tag secondary">${post.categories.length} países</span>
        `;
      } else {
        readerCategories.innerHTML = post.categories.map(c => 
          `<span class="reader-country-tag">${escapeHtml(COUNTRY_FLAGS[c] || c)}</span>`
        ).join('');
      }
    } else {
      readerCategories.innerHTML = '';
    }

    // Tags
    if (post.tags && post.tags.length) {
      readerTagsWrapper.style.display = 'inline-flex';
      readerTags.textContent = post.tags.map(t => `#${t}`).join(' ');
    } else {
      readerTagsWrapper.style.display = 'none';
    }

    // Images
    const modalImage = post.detailImage || post.image || '';
    if (modalImage) {
      readerImage.src = modalImage;
      readerImage.alt = post.title || 'ITNEWS LAT';
      readerImage.onerror = function() {
        if (post.image && this.src !== post.image) {
          this.src = post.image;
        } else {
          this.src = 'https://raw.githubusercontent.com/itnewslat/assets/refs/heads/master/img/1024x680/itnewslat-g.jpg';
        }
      };
      readerImage.parentElement.style.display = 'block';
    } else {
      readerImage.parentElement.style.display = 'none';
    }

    // External Link
    readerExternalLink.href = post.url;
    readerFooterAction.href = post.url;

    // Author E-E-A-T
    const authorDisplayName = post.author || 'Edgar C. Rincón M.';
    if (readerAuthorName) readerAuthorName.textContent = authorDisplayName;
    if (readerAuthorBioName) readerAuthorBioName.textContent = authorDisplayName;

    // Generative Engine Optimization (GEO): Render Key Takeaways
    renderReaderTakeaways(post);

    // Content Parsing (Markdown to HTML)
    readerContent.innerHTML = formatMarkdownBody(post.body || post.snippet);

    // Guardar referencia del post actual para compartir
    currentOpenPost = post;

    // Actualización dinámica de SEO y Schema.org para la lectura del artículo
    document.title = `${post.title} | ITNEWS LAT`;
    updateArticleStructuredData(post);

    readerModal.classList.add('active');
    document.body.style.overflow = 'hidden';

    // Respaldo de seguridad: si el post no tiene cuerpo completo o es solo el snippet, intentar recuperar en vivo
    const isBodyIncomplete = !post.body || post.body.length < 350 || post.body.includes('\uD83D\uDCCC') || post.body.includes('@itnewslat') || post.body.includes('Lo que debes saber:');
    if (isBodyIncomplete && post.url) {
      try {
        const articleRes = await fetch(post.url);
        if (articleRes.ok) {
          const htmlText = await articleRes.text();
          const parser = new DOMParser();
          const doc = parser.parseFromString(htmlText, 'text/html');
          const contentEl = doc.querySelector('.blog-content') || doc.querySelector('.media-body');
          if (contentEl) {
            const mediaImg = contentEl.querySelector('.blog-media');
            if (mediaImg) mediaImg.remove();
            const fullHtml = contentEl.innerHTML;
            if (fullHtml && fullHtml.trim().length > 100) {
              post.body = fullHtml;
              if (currentOpenPost === post) {
                readerContent.innerHTML = formatMarkdownBody(fullHtml);
              }
            }
          }
        }
      } catch (err) {
        console.debug('Nota sin contenido local adicional:', err);
      }
    }
  }

  function closeReader() {
    readerModal.classList.remove('active');
    document.body.style.overflow = '';
    // Restaurar título SEO principal de la app
    document.title = 'ITNEWS App | Noticias Tecnológicas B2B, Ciberseguridad y Telecomunicaciones en Latinoamérica';
    removeArticleStructuredData();
  }

  // Helper para renderizar los Puntos Clave (GEO - Generative Engine Optimization)
  function renderReaderTakeaways(post) {
    if (!readerGeoTakeaways || !readerTakeawaysList) return;

    let items = [];
    if (Array.isArray(post.takeaways) && post.takeaways.length) {
      items = post.takeaways;
    } else if (Array.isArray(post.puntos_clave) && post.puntos_clave.length) {
      items = post.puntos_clave;
    } else {
      // Extracción heurística directa desde el cuerpo o extracto del artículo
      const raw = (post.body || post.snippet || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      const sentences = raw.split(/\.\s+/).filter(s => s && s.trim().length > 25);
      if (sentences.length > 0) {
        if (sentences[0]) items.push(`<strong>Resumen ejecutivo:</strong> ${sentences[0].trim()}.`);
        if (sentences[1]) items.push(`<strong>Impacto en el sector:</strong> ${sentences[1].trim()}.`);
        if (sentences[2]) items.push(`<strong>Relevancia regional:</strong> ${sentences[2].trim()}.`);
      }
    }

    if (items.length > 0) {
      readerTakeawaysList.innerHTML = items.map(it => `<li>${it}</li>`).join('');
      readerGeoTakeaways.style.display = 'block';
    } else {
      readerGeoTakeaways.style.display = 'none';
    }
  }

  // Inyección dinámica de Schema.org JSON-LD para el artículo leído
  function updateArticleStructuredData(post) {
    removeArticleStructuredData();

    const postImg = post.detailImage || post.image || 'https://itnews.lat/assets/imagenes/logo_large_red.png';
    const postSmallImg = post.image || postImg;
    const authorName = post.author || 'Edgar C. Rincón M.';
    const primaryCountry = (post.categories && post.categories.length) ? post.categories[0] : 'Tecnología';
    const canonicalUrl = post.url ? (post.url.startsWith('http') ? post.url : `https://itnews.lat${post.url}`) : window.location.href;

    const schemaData = {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": ["NewsArticle", "TechArticle"],
          "@id": `${canonicalUrl}#article`,
          "isPartOf": {
            "@type": "WebPage",
            "@id": canonicalUrl
          },
          "headline": post.title || 'Noticia ITNEWS LAT',
          "description": (post.snippet || '').slice(0, 160),
          "image": [postImg, postSmallImg],
          "datePublished": post.date || new Date().toISOString(),
          "dateModified": post.date || new Date().toISOString(),
          "inLanguage": "es-419",
          "mainEntityOfPage": {
            "@type": "WebPage",
            "@id": canonicalUrl
          },
          "articleSection": primaryCountry,
          "keywords": (post.tags || []).join(', '),
          "author": {
            "@id": "https://itnews.lat/about.html#author"
          },
          "publisher": {
            "@id": "https://itnews.lat/#organization"
          }
        },
        {
          "@type": "BreadcrumbList",
          "@id": `${canonicalUrl}#breadcrumb`,
          "itemListElement": [
            {
              "@type": "ListItem",
              "position": 1,
              "name": "Portada",
              "item": "https://itnews.lat/"
            },
            {
              "@type": "ListItem",
              "position": 2,
              "name": "App Reader",
              "item": "https://itnews.lat/app/"
            },
            {
              "@type": "ListItem",
              "position": 3,
              "name": post.title || 'Artículo',
              "item": canonicalUrl
            }
          ]
        }
      ]
    };

    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.id = 'dynamicArticleSchema';
    script.textContent = JSON.stringify(schemaData);
    document.head.appendChild(script);
  }

  function removeArticleStructuredData() {
    const existing = document.getElementById('dynamicArticleSchema');
    if (existing) existing.remove();
  }

  // Social Sharing Helpers
  function getShareData() {
    if (!currentOpenPost) return null;
    const title = currentOpenPost.title || 'ITNEWS LAT';
    // Resolver URL completa
    let url = currentOpenPost.url || window.location.href;
    if (url.startsWith('/')) {
      url = 'https://itnews.lat' + url;
    } else if (!url.startsWith('http')) {
      url = window.location.origin + '/' + url;
    }
    const text = `${title} - ITNEWS LAT`;
    return { title, url, text };
  }

  function showShareToast(message) {
    if (!shareToast) return;
    shareToast.textContent = message;
    shareToast.style.display = 'block';
    setTimeout(() => {
      shareToast.style.display = 'none';
    }, 2800);
  }

  if (shareWhatsappBtn) {
    shareWhatsappBtn.addEventListener('click', () => {
      const data = getShareData();
      if (!data) return;
      const shareText = encodeURIComponent(`${data.title}\n${data.url}`);
      window.open(`https://api.whatsapp.com/send?text=${shareText}`, '_blank', 'noopener,noreferrer');
    });
  }

  if (shareLinkedinBtn) {
    shareLinkedinBtn.addEventListener('click', () => {
      const data = getShareData();
      if (!data) return;
      window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(data.url)}`, '_blank', 'noopener,noreferrer');
    });
  }

  if (shareXBtn) {
    shareXBtn.addEventListener('click', () => {
      const data = getShareData();
      if (!data) return;
      const text = encodeURIComponent(data.title);
      const url = encodeURIComponent(data.url);
      window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}&via=ITNEWSLAT`, '_blank', 'noopener,noreferrer');
    });
  }

  if (shareFacebookBtn) {
    shareFacebookBtn.addEventListener('click', () => {
      const data = getShareData();
      if (!data) return;
      window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(data.url)}`, '_blank', 'noopener,noreferrer');
    });
  }

  if (shareInstagramBtn) {
    shareInstagramBtn.addEventListener('click', async () => {
      const data = getShareData();
      if (!data) return;
      // Instagram no soporta URL sharing directa en web, copiamos enlace y damos feedback
      try {
        await navigator.clipboard.writeText(data.url);
        showShareToast('¡Enlace copiado! Pégalo en tu historia o mensaje de Instagram 📸');
      } catch (e) {
        showShareToast('Copia este enlace: ' + data.url);
      }
    });
  }

  if (shareEmailBtn) {
    shareEmailBtn.addEventListener('click', () => {
      const data = getShareData();
      if (!data) return;
      const subject = encodeURIComponent(`Noticia: ${data.title}`);
      const body = encodeURIComponent(`Te comparto esta noticia de ITNEWS LAT:\n\n${data.title}\n\nLéela completa aquí: ${data.url}`);
      window.location.href = `mailto:?subject=${subject}&body=${body}`;
    });
  }

  if (shareCopyBtn) {
    shareCopyBtn.addEventListener('click', async () => {
      const data = getShareData();
      if (!data) return;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(data.url);
        } else {
          const tempInput = document.createElement('input');
          tempInput.value = data.url;
          document.body.appendChild(tempInput);
          tempInput.select();
          document.execCommand('copy');
          document.body.removeChild(tempInput);
        }
        showShareToast('¡Enlace copiado al portapapeles! 📋');
      } catch (err) {
        showShareToast('Enlace: ' + data.url);
      }
    });
  }

  closeReaderBtn.addEventListener('click', closeReader);
  closeFooterBtn.addEventListener('click', closeReader);
  readerModal.addEventListener('click', (e) => {
    if (e.target === readerModal) closeReader();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && readerModal.classList.contains('active')) {
      closeReader();
    }
  });

  // Event Listeners
  loadMoreBtn.addEventListener('click', () => {
    displayedCount += PAGE_SIZE;
    renderPosts();
  });

  searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    clearSearchBtn.style.display = searchQuery ? 'block' : 'none';
    applyFiltersAndSort();
  });

  clearSearchBtn.addEventListener('click', () => {
    searchInput.value = '';
    searchQuery = '';
    clearSearchBtn.style.display = 'none';
    searchInput.focus();
    applyFiltersAndSort();
  });

  if (countrySelect) {
    countrySelect.addEventListener('change', (e) => {
      currentCountry = e.target.value;
      applyFiltersAndSort();
    });
  }

  if (tagSelect) {
    tagSelect.addEventListener('change', (e) => {
      currentTag = e.target.value;
      applyFiltersAndSort();
    });
  }

  if (headerSubscribeBtn) {
    headerSubscribeBtn.addEventListener('click', () => {
      const targetSection = document.getElementById('newsletterSubscriptionSection');
      if (targetSection) {
        targetSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
        const firstInput = targetSection.querySelector('input');
        if (firstInput) setTimeout(() => firstInput.focus(), 600);
      }
    });
  }

  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      sortBy = e.target.value;
      applyFiltersAndSort();
    });
  }

  if (refreshFeedBtn) {
    refreshFeedBtn.addEventListener('click', () => {
      refreshFeedBtn.style.transform = 'rotate(360deg)';
      refreshFeedBtn.style.transition = 'transform 0.5s ease';
      loadData().then(() => {
        setTimeout(() => {
          refreshFeedBtn.style.transform = '';
          refreshFeedBtn.style.transition = '';
        }, 500);
      });
    });
  }

  if (resetFiltersBtn) {
    resetFiltersBtn.addEventListener('click', () => {
      currentCountry = 'all';
      currentTag = 'all';
      searchQuery = '';
      if (searchInput) searchInput.value = '';
      if (clearSearchBtn) clearSearchBtn.style.display = 'none';

      if (countrySelect) countrySelect.value = 'all';
      if (tagSelect) tagSelect.value = 'all';

      applyFiltersAndSort();
    });
  }

  // Utilities
  function escapeHtml(str) {
    if (!str) return '';
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function formatDate(dateStr) {
    if (!dateStr) return '';
    const parts = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!parts) return dateStr;
    const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    const month = months[parseInt(parts[2], 10) - 1] || parts[2];
    return `${parts[3]} ${month} ${parts[1]}`;
  }

  function formatMarkdownBody(text) {
    if (!text) return '';
    // Strip footer widgets and metrics
    let clean = text
      .replace(/<table[\s\S]*?<\/table>/gi, '')
      .replace(/<img[^>]*metricool[^>]*>/gi, '')
      .replace(/<img[^>]*c3po\.jpg[^>]*>/gi, '')
      .replace(/!\[(.*?)\]\((.*?)\)/g, '<div class="reader-inline-media" style="text-align:center; margin:22px 0;"><img src="$2" alt="$1" style="max-width:100%; height:auto; border-radius:8px; box-shadow:0 3px 12px rgba(0,0,0,0.18);" loading="lazy" /></div>');

    // Si el contenido ya contiene etiquetas HTML de párrafos generadas por Jekyll en el RSS:
    if (/<p[\s\S]*?>/i.test(clean) || /<div[\s\S]*?>/i.test(clean)) {
      return clean;
    }

    // Si viene en Markdown crudo:
    // Headers
    clean = clean.replace(/^### (.*$)/gim, '<h3>$1</h3>');
    clean = clean.replace(/^## (.*$)/gim, '<h3>$1</h3>');

    // Bold & Italics
    clean = clean.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    clean = clean.replace(/\*(.*?)\*/g, '<em>$1</em>');

    // Blockquotes
    clean = clean.replace(/^> (.*$)/gim, '<blockquote>$1</blockquote>');

    // Unordered lists
    clean = clean.replace(/^\s*-\s+(.*$)/gim, '<li>$1</li>');

    // Paragraphs
    const blocks = clean.split(/\r?\n\r?\n/);
    const htmlBlocks = blocks.map(b => {
      b = b.trim();
      if (!b) return '';
      if (b.startsWith('<h3>') || b.startsWith('<blockquote>') || b.startsWith('<li>') || b.startsWith('<p>')) {
        if (b.startsWith('<li>')) return `<ul>${b}</ul>`;
        return b;
      }
      return `<p>${b}</p>`;
    });

    return htmlBlocks.join('');
  }

  // Contador de visitas / aperturas de la /app
  async function trackAppVisits() {
    if (!visitCountEl) return;
    const STORAGE_KEY = 'itnews_app_visit_count';
    let currentStored = parseInt(localStorage.getItem(STORAGE_KEY), 10) || 128;

    // Actualizar inmediatamente en UI con valor en caché o base
    visitCountEl.textContent = currentStored.toLocaleString('es-ES');

    // Registrar incremento con debounce por sesión (una vez por sesión de navegador)
    const sessionKey = 'itnews_session_counted_' + new Date().toISOString().slice(0, 10);
    const hasCountedToday = sessionStorage.getItem(sessionKey);

    try {
      // Incrementar contador local
      if (!hasCountedToday) {
        currentStored += 1;
        localStorage.setItem(STORAGE_KEY, currentStored);
        sessionStorage.setItem(sessionKey, '1');
      }
      visitCountEl.textContent = currentStored.toLocaleString('es-ES');

      // Intentar sincronizar con servicio persistente si está disponible
      try {
        const res = await fetch('https://counterapi.com/api/itnewslat/app/visits', { method: 'GET', cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          if (data && data.value) {
            const apiCount = Number(data.value);
            // Conservar el mayor entre base y api
            const finalVal = Math.max(apiCount, currentStored);
            visitCountEl.textContent = finalVal.toLocaleString('es-ES');
            localStorage.setItem(STORAGE_KEY, finalVal);
          }
        }
      } catch (netErr) {
        // Fallback robusto sobre localStorage
      }
    } catch (e) {
      console.warn('Contador de visitas:', e);
    }
  }

  // Inicialización GEO inteligente por zona horaria del visitante (sin bloquear experiencia)
  function initGeoLocation() {
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
      let detectedCountry = null;

      if (tz.includes('Caracas')) detectedCountry = 'Venezuela';
      else if (tz.includes('Bogota')) detectedCountry = 'Colombia';
      else if (tz.includes('Mexico_City') || tz.includes('Cancun') || tz.includes('Monterrey') || tz.includes('Tijuana')) detectedCountry = 'México';
      else if (tz.includes('Panama')) detectedCountry = 'Panamá';
      else if (tz.includes('Santiago')) detectedCountry = 'Chile';
      else if (tz.includes('Buenos_Aires') || tz.includes('Cordoba') || tz.includes('Rosario')) detectedCountry = 'Argentina';
      else if (tz.includes('Guayaquil')) detectedCountry = 'Ecuador';
      else if (tz.includes('Lima')) detectedCountry = 'Perú';

      // Si el visitante proviene de un país cubierto y no tiene filtro manual fijado
      if (detectedCountry && !sessionStorage.getItem('itnews_geo_hint_shown')) {
        sessionStorage.setItem('itnews_geo_hint_shown', 'true');
        if (countrySelect) {
          const option = countrySelect.querySelector(`option[value="${detectedCountry}"]`);
          if (option) {
            countrySelect.title = `Detectamos tu región: ${detectedCountry}`;
          }
        }
      }
    } catch (e) {
      // Silencioso
    }
  }

  // Manejo de suscripción al Boletín de Noticias (envío a edgar@itnews.lat)
  function initNewsletterForm() {
    const form = document.getElementById('newsletterForm');
    const feedback = document.getElementById('newsletterFeedback');
    const submitBtn = document.getElementById('btnNewsletterSubmit');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const nombre = (document.getElementById('subNombre')?.value || '').trim();
      const apellido = (document.getElementById('subApellido')?.value || '').trim();
      const empresa = (document.getElementById('subEmpresa')?.value || '').trim();
      const email = (document.getElementById('subEmail')?.value || '').trim();

      if (!nombre || !apellido || !empresa || !email) {
        showNewsletterFeedback('Por favor completa todos los campos requeridos.', 'error');
        return;
      }

      // Deshabilitar botón durante el proceso
      submitBtn.disabled = true;
      const originalBtnHtml = submitBtn.innerHTML;
      submitBtn.innerHTML = '<i class="ri-loader-4-line ri-spin"></i> <span>Enviando suscripción...</span>';

      const emailSubject = `Nueva suscripción al Boletín ITNEWS.LAT: ${nombre} ${apellido} (${empresa})`;
      const emailBodyText = `Nueva solicitud de suscripción al Boletín de Noticias de ITNEWS.LAT:

- Nombre: ${nombre}
- Apellido: ${apellido}
- Empresa: ${empresa}
- Correo Electrónico: ${email}
- Fecha y Hora: ${new Date().toLocaleString('es-LA', { dateStyle: 'full', timeStyle: 'medium' })}
- Origen: ITNEWS Web App (https://itnews.lat/app/)`;

      const payload = {
        nombre: nombre,
        apellido: apellido,
        empresa: empresa,
        email: email,
        pais: 'App Express / General',
        fecha: new Date().toISOString()
      };

      // 1. Envío a Google Sheets (Base de datos en tiempo real)
      const sheetsUrl = 'https://script.google.com/macros/s/AKfycbwDr5Z55vzDxwF_7QENtPpb6Yapbx_XoWQiBdPvaEcLEMM9a2wjiACymozyu59blL1_jQ/exec';
      const postToSheets = fetch(sheetsUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }).catch(err => console.warn('Error en Google Sheets sync:', err));

      // 2. Envío paralelo de notificación por correo (FormSubmit)
      const postToEmail = fetch('https://formsubmit.co/ajax/edgar@itnews.lat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          _subject: emailSubject,
          _template: 'table',
          _captcha: 'false',
          Nombre: nombre,
          Apellido: apellido,
          Empresa: empresa,
          Email: email,
          Fecha: new Date().toISOString(),
          Mensaje: emailBodyText
        })
      }).catch(err => console.warn('FormSubmit notification notice:', err));

      try {
        await Promise.allSettled([postToSheets, postToEmail]);
      } catch (e) {}

      // Mensaje de éxito amigable
      showNewsletterFeedback(`¡Gracias por suscribirte, ${nombre}! Hemos registrado tus datos (${email}) para el boletín de ITNEWS.LAT.`, 'success');
      form.reset();
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalBtnHtml;
    });

    function showNewsletterFeedback(msg, type) {
      if (!feedback) return;
      feedback.textContent = msg;
      feedback.className = `newsletter-feedback ${type}`;
      feedback.style.display = 'block';
      setTimeout(() => {
        if (type === 'success') {
          feedback.style.display = 'none';
        }
      }, 7000);
    }
  }

  // Carga dinámica de los últimos 2 videos del canal oficial de YouTube (@ITNewslat)
  async function fetchLatestYouTubeVideos() {
    const gridEl = document.getElementById('youtubeVideosGrid');
    if (!gridEl) return;

    const CHANNEL_ID = 'UCgEao3W5gdupDW1nvf9gAgg';
    const CACHE_KEY = 'itnews_latest_yt_videos';
    const CACHE_TIME_KEY = 'itnews_latest_yt_videos_time';
    const ONE_HOUR = 60 * 60 * 1000;

    function renderVideos(videos) {
      if (!videos || !videos.length) return;
      const html = videos.slice(0, 2).map((vid, idx) => {
        const isFirst = idx === 0;
        const tagText = isFirst ? 'Último Episodio' : 'Episodio Reciente';
        const videoId = escapeHtml(vid.id);
        const title = escapeHtml(vid.title);
        const url = escapeHtml(vid.url || `https://www.youtube.com/watch?v=${videoId}`);

        return `
          <div class="youtube-video-card">
            <div class="video-embed-wrapper">
              <iframe 
                src="https://www.youtube-nocookie.com/embed/${videoId}" 
                title="${title} - IT NEWS Latinoamerica" 
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
                allowfullscreen 
                loading="lazy">
              </iframe>
            </div>
            <div class="video-card-content">
              <span class="video-tag"><i class="ri-play-circle-fill"></i> ${tagText}</span>
              <h4 class="video-title">${title}</h4>
              <div class="video-footer">
                <span class="video-channel"><i class="ri-tv-line"></i> @ITNewslat</span>
                <a href="${url}" target="_blank" rel="noopener noreferrer" class="video-link" title="Ver en YouTube">
                  <span>Ver en YouTube</span>
                  <i class="ri-external-link-line"></i>
                </a>
              </div>
            </div>
          </div>
        `;
      }).join('');

      gridEl.innerHTML = html;
    }

    // 1. Cargar caché inmediata si existe (máximo 15 minutos para que detecte nuevos videos rápidamente)
    const FIFTEEN_MINUTES = 15 * 60 * 1000;
    try {
      const cached = localStorage.getItem(CACHE_KEY);
      const cacheTime = localStorage.getItem(CACHE_TIME_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length >= 2) {
          renderVideos(parsed);
          // Si la caché tiene menos de 15 minutos, mantenerla
          if (cacheTime && (Date.now() - Number(cacheTime) < FIFTEEN_MINUTES)) {
            return;
          }
        }
      }
    } catch (e) {
      // Continuar con la petición de red
    }

    // 2. Parser nativo de XML para el feed de YouTube
    function parseYouTubeXml(xmlText) {
      try {
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(xmlText, 'text/xml');
        const entries = xmlDoc.getElementsByTagName('entry');
        const results = [];
        for (let i = 0; i < Math.min(entries.length, 6); i++) {
          const entry = entries[i];
          const idEl = entry.getElementsByTagName('yt:videoId')[0] || entry.getElementsByTagName('videoId')[0];
          const titleEl = entry.getElementsByTagName('title')[0];
          const linkEl = entry.getElementsByTagName('link')[0];
          const pubEl = entry.getElementsByTagName('published')[0];
          const vidId = idEl ? idEl.textContent.trim() : '';
          const vidTitle = titleEl ? titleEl.textContent.trim() : '';
          const vidUrl = linkEl ? (linkEl.getAttribute('href') || `https://www.youtube.com/watch?v=${vidId}`) : `https://www.youtube.com/watch?v=${vidId}`;
          if (vidId) {
            results.push({
              id: vidId,
              title: vidTitle || 'Video de IT NEWS Latinoamerica',
              url: vidUrl,
              pubDate: pubEl ? pubEl.textContent.trim() : ''
            });
          }
        }
        return results;
      } catch (err) {
        return [];
      }
    }

    // 3. Consultar feed con múltiples proxies CORS de alta disponibilidad
    const feedTargetUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`;
    const proxyEndpoints = [
      `https://api.allorigins.win/raw?url=${encodeURIComponent(feedTargetUrl)}`,
      `https://corsproxy.io/?url=${encodeURIComponent(feedTargetUrl)}`,
      `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(feedTargetUrl)}`,
      `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(feedTargetUrl)}`
    ];

    for (const endpoint of proxyEndpoints) {
      try {
        const res = await fetch(endpoint, { cache: 'no-store' });
        if (!res.ok) continue;

        let parsedVideos = [];
        if (endpoint.includes('rss2json')) {
          const data = await res.json();
          if (data && data.status === 'ok' && Array.isArray(data.items)) {
            parsedVideos = data.items.slice(0, 4).map(item => {
              let id = '';
              if (item.guid && item.guid.includes('yt:video:')) {
                id = item.guid.replace('yt:video:', '');
              } else if (item.link) {
                const match = item.link.match(/(?:v=|shorts\/|youtu\.be\/)([\w-]+)/);
                if (match) id = match[1];
              }
              return {
                id: id,
                title: item.title || 'Video de IT NEWS Latinoamerica',
                url: item.link || `https://www.youtube.com/watch?v=${id}`,
                pubDate: item.pubDate || ''
              };
            }).filter(v => Boolean(v.id));
          }
        } else {
          const xmlText = await res.text();
          if (xmlText && xmlText.includes('<feed') && xmlText.includes('yt:video:')) {
            parsedVideos = parseYouTubeXml(xmlText);
          }
        }

        if (parsedVideos.length >= 2) {
          renderVideos(parsedVideos);
          try {
            localStorage.setItem(CACHE_KEY, JSON.stringify(parsedVideos));
            localStorage.setItem(CACHE_TIME_KEY, Date.now().toString());
          } catch (storageErr) {}
          return; // Éxito, salir del loop
        }
      } catch (err) {
        // Intentar siguiente proxy
      }
    }
  }

  // Sincronización y Carga Dinámica de Banners (Gestión Centralizada y Remota con Auto-UTM y CTR)
  async function loadDynamicBanners() {
    const BANNERS_CONFIG_KEY = 'itnews_custom_banners';
    const BANNERS_TIME_KEY = 'itnews_custom_banners_time';
    const BANNERS_STATS_KEY = 'itnews_banners_stats';

    function getBannerStats() {
      try {
        return JSON.parse(localStorage.getItem(BANNERS_STATS_KEY)) || {};
      } catch (e) {
        return {};
      }
    }

    function trackBannerEvent(bannerKey, type) {
      try {
        const stats = getBannerStats();
        if (!stats[bannerKey]) {
          stats[bannerKey] = { views: 0, clicks: 0, lastClick: null, lastView: null };
        }
        if (type === 'view') {
          stats[bannerKey].views = (stats[bannerKey].views || 0) + 1;
          stats[bannerKey].lastView = new Date().toISOString();
        } else if (type === 'click') {
          stats[bannerKey].clicks = (stats[bannerKey].clicks || 0) + 1;
          stats[bannerKey].lastClick = new Date().toISOString();
        }
        localStorage.setItem(BANNERS_STATS_KEY, JSON.stringify(stats));
      } catch (e) {}
    }

    function sanitizeBannerUrl(url, bannerKey, bannerTitle) {
      if (!url) return '#';
      let trimmed = url.trim();
      if (!/^[a-zA-Z][a-zA-Z\d+\-.]*?:/.test(trimmed) && !trimmed.startsWith('//') && !trimmed.startsWith('/') && !trimmed.startsWith('#')) {
        trimmed = `https://${trimmed}`;
      }

      // Auto-generación de parámetros UTM si el enlace es externo / web
      if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
        try {
          const urlObj = new URL(trimmed);
          if (!urlObj.searchParams.has('utm_source')) {
            urlObj.searchParams.set('utm_source', 'itnews_app');
            urlObj.searchParams.set('utm_medium', 'banner_728x90');
            const cleanCampaign = (bannerTitle || 'patrocinante_app').toLowerCase().replace(/[^a-z0-9_-]/gi, '_');
            urlObj.searchParams.set('utm_campaign', cleanCampaign);
            if (bannerKey) urlObj.searchParams.set('utm_content', bannerKey);
            return urlObj.toString();
          }
        } catch (err) {
          const separator = trimmed.includes('?') ? '&' : '?';
          return `${trimmed}${separator}utm_source=itnews_app&utm_medium=banner_728x90&utm_content=${encodeURIComponent(bannerKey || 'banner')}`;
        }
      }
      return trimmed;
    }

    // Helper global para generar HTML de banner dinámico dentro del feed de noticias
    window.getFeedBannerHtml = function(bannerKey) {
      if (!currentBannersData || !currentBannersData.banners) return '';
      const b = currentBannersData.banners[bannerKey];
      if (!b || b.active === false || !b.imageUrl) return '';

      trackBannerEvent(bannerKey, 'view');
      const targetUrl = sanitizeBannerUrl(b.targetUrl || '#', bannerKey, b.title);
      const title = escapeHtml(b.title || b.name || 'Publicidad');
      const img = escapeHtml(b.imageUrl);

      return `
        <div class="feed-banner-wrapper" data-banner-key="${bannerKey}">
          <a href="${targetUrl}" target="_blank" rel="noopener noreferrer" class="feed-banner-link" title="${title}">
            <img src="${img}" alt="${title}" class="feed-banner-img" width="728" height="90" loading="lazy" />
          </a>
        </div>
      `;
    };

    // Helper global para asociar eventos de clic en los banners del feed
    window.bindFeedBannerClicks = function(container) {
      if (!container) return;
      container.querySelectorAll('.feed-banner-wrapper[data-banner-key]').forEach(wrap => {
        const key = wrap.getAttribute('data-banner-key');
        const link = wrap.querySelector('a');
        if (link && key) {
          link.addEventListener('click', () => {
            trackBannerEvent(key, 'click');
          });
        }
      });
    };

    const DEFAULT_BANNERS_DATA = {
      banners: {
        hero_banner: {
          id: 'hero_banner',
          name: "Banner 1 - Antes de 'Lo Último'",
          imageUrl: 'https://raw.githubusercontent.com/itnewslat/assets/refs/heads/master/img/728x90/ITNEWSLAT-ABSIDE.gif',
          targetUrl: 'https://abside.com/',
          title: 'Abside - Patrocinante Oficial',
          active: true
        },
        banner_before_previous: {
          id: 'banner_before_previous',
          name: "Banner 2 - Antes de 'Anteriores'",
          imageUrl: 'https://raw.githubusercontent.com/itnewslat/assets/refs/heads/master/img/728x90/banner-wow-new.gif',
          targetUrl: 'https://wow.com.ve',
          title: 'WOW Internet que sorprende',
          active: true
        },
        banner_after_3_rows: {
          id: 'banner_after_3_rows',
          name: 'Banner 3 - Después de un bloque de 3 filas',
          imageUrl: 'https://raw.githubusercontent.com/itnewslat/assets/refs/heads/master/img/728x90/banner-youtubea.jpg',
          targetUrl: 'https://www.youtube.com/@ITNewslat',
          title: 'Canal Oficial YouTube @ITNewslat',
          active: true
        },
        banner_before_newsletter: {
          id: 'banner_before_newsletter',
          name: 'Banner 4 - Al final antes del registro del boletín',
          imageUrl: 'https://raw.githubusercontent.com/itnewslat/assets/refs/heads/master/img/728x90/Disponible-publicidad.jpg',
          targetUrl: 'https://itnews.lat/Publicidad.html',
          title: 'Publicidad y Patrocinios ITNEWS',
          active: true
        }
      }
    };

    let currentBannersData = (function() {
      try {
        const stored = localStorage.getItem('itnews_custom_banners');
        if (stored) {
          const parsed = JSON.parse(stored);
          if (parsed && parsed.banners) return parsed;
        }
      } catch (e) {}
      return DEFAULT_BANNERS_DATA;
    })();

    function applyBannersData(data) {
      if (!data || !data.banners) return;
      currentBannersData = data;
      const b = data.banners;

      // 1. Hero Banner / Antes de "Lo último" (Tanto en hero como sobre el feed)
      if (b.hero_banner) {
        // En cabecera hero
        const linkEl = document.getElementById('appHeroBannerLink');
        const imgEl = document.getElementById('appHeroBannerImg');
        const container = linkEl ? linkEl.closest('.hero-banner-container') : null;

        // En tope del feed antes de lo último
        const feedLatestLink = document.getElementById('appBannerBeforeLatestLink');
        const feedLatestImg = document.getElementById('appBannerBeforeLatestImg');
        const feedLatestWrap = document.getElementById('appBannerBeforeLatestWrapper');

        if (b.hero_banner.active === false) {
          if (container) container.style.display = 'none';
          if (feedLatestWrap) feedLatestWrap.style.display = 'none';
        } else {
          if (container) container.style.display = 'flex';
          if (feedLatestWrap) feedLatestWrap.style.display = 'flex';
          trackBannerEvent('hero_banner', 'view');

          const finalTarget = sanitizeBannerUrl(b.hero_banner.targetUrl, 'hero_banner', b.hero_banner.title);
          const finalTitle = b.hero_banner.title || 'Patrocinante Oficial';
          const finalImg = b.hero_banner.imageUrl || '';

          if (linkEl && b.hero_banner.targetUrl) {
            linkEl.href = finalTarget;
            linkEl.onclick = function() { trackBannerEvent('hero_banner', 'click'); };
          }
          if (linkEl && b.hero_banner.title) linkEl.title = finalTitle;
          if (imgEl && finalImg) imgEl.src = finalImg;
          if (imgEl && b.hero_banner.title) imgEl.alt = finalTitle;

          if (feedLatestLink) {
            feedLatestLink.href = finalTarget;
            feedLatestLink.onclick = function() { trackBannerEvent('hero_banner', 'click'); };
            feedLatestLink.title = finalTitle;
          }
          if (feedLatestImg && finalImg) feedLatestImg.src = finalImg;
          if (feedLatestImg) feedLatestImg.alt = finalTitle;
        }
      }

      // Re-renderizar posts para actualizar banners dinámicos del feed con las nuevas imágenes
      if (allPosts && allPosts.length > 0) {
        renderPosts();
      }

      // 4. Banner Al final antes del registro del boletín
      if (b.banner_before_newsletter) {
        const bnlLink = document.getElementById('appBannerBeforeNewsletterLink');
        const bnlImg = document.getElementById('appBannerBeforeNewsletterImg');
        const bnlContainer = document.getElementById('appBannerBeforeNewsletterWrapper');
        if (b.banner_before_newsletter.active === false) {
          if (bnlContainer) bnlContainer.style.display = 'none';
        } else {
          if (bnlContainer) bnlContainer.style.display = 'flex';
          trackBannerEvent('banner_before_newsletter', 'view');
          if (bnlLink && b.banner_before_newsletter.targetUrl) {
            bnlLink.href = sanitizeBannerUrl(b.banner_before_newsletter.targetUrl, 'banner_before_newsletter', b.banner_before_newsletter.title);
            bnlLink.onclick = function() { trackBannerEvent('banner_before_newsletter', 'click'); };
          }
          if (bnlLink && b.banner_before_newsletter.title) bnlLink.title = b.banner_before_newsletter.title;
          if (bnlImg && b.banner_before_newsletter.imageUrl) bnlImg.src = b.banner_before_newsletter.imageUrl;
          if (bnlImg && b.banner_before_newsletter.title) bnlImg.alt = b.banner_before_newsletter.title;
        }
      }

      // 5. Reader Top Banner
      if (b.reader_top) {
        const topLink = document.getElementById('appReaderBannerTopLink');
        const topImg = document.getElementById('appReaderBannerTopImg');
        const topWrap = document.getElementById('appReaderBannerTopWrapper');
        if (b.reader_top.active === false) {
          if (topWrap) topWrap.style.display = 'none';
        } else {
          if (topWrap) topWrap.style.display = 'block';
          trackBannerEvent('reader_top', 'view');
          if (topLink && b.reader_top.targetUrl) {
            topLink.href = sanitizeBannerUrl(b.reader_top.targetUrl, 'reader_top', b.reader_top.title);
            topLink.onclick = function() { trackBannerEvent('reader_top', 'click'); };
          }
          if (topLink && b.reader_top.title) topLink.title = b.reader_top.title;
          if (topImg && b.reader_top.imageUrl) topImg.src = b.reader_top.imageUrl;
          if (topImg && b.reader_top.title) topImg.alt = b.reader_top.title;
        }
      }

      // 6. Reader Bottom Banner
      if (b.reader_bottom) {
        const botLink = document.getElementById('appReaderBannerBottomLink');
        const botImg = document.getElementById('appReaderBannerBottomImg');
        const botWrap = document.getElementById('appReaderBannerBottomWrapper');
        if (b.reader_bottom.active === false) {
          if (botWrap) botWrap.style.display = 'none';
        } else {
          if (botWrap) botWrap.style.display = 'block';
          trackBannerEvent('reader_bottom', 'view');
          if (botLink && b.reader_bottom.targetUrl) {
            botLink.href = sanitizeBannerUrl(b.reader_bottom.targetUrl, 'reader_bottom', b.reader_bottom.title);
            botLink.onclick = function() { trackBannerEvent('reader_bottom', 'click'); };
          }
          if (botLink && b.reader_bottom.title) botLink.title = b.reader_bottom.title;
          if (botImg && b.reader_bottom.imageUrl) botImg.src = b.reader_bottom.imageUrl;
          if (botImg && b.reader_bottom.title) botImg.alt = b.reader_bottom.title;
        }
      }
    }

    // A. Carga instantánea desde caché local o anulación desde panel administrativo
    try {
      const stored = localStorage.getItem(BANNERS_CONFIG_KEY);
      if (stored) {
        applyBannersData(JSON.parse(stored));
      }
    } catch (e) {}

    // B. Carga desde endpoint remoto configurado o banners.json local
    try {
      const remoteEndpoint = localStorage.getItem('itnews_remote_banners_api') || 'banners.json?t=' + Date.now();
      const res = await fetch(remoteEndpoint, { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        applyBannersData(data);
        try {
          localStorage.setItem(BANNERS_CONFIG_KEY, JSON.stringify(data));
          localStorage.setItem(BANNERS_TIME_KEY, Date.now().toString());
        } catch (e) {}
      }
    } catch (err) {
      console.debug('Usando configuración actual de banners');
    }
  }

  // Inicialización de PWA (Service Worker, Banner Flotante e Instalación)
  function initPwaFeatures() {
    // 1. Registrar Service Worker
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').then((reg) => {
          console.log('ITNEWS PWA ServiceWorker registrado con éxito:', reg.scope);
        }).catch((err) => {
          console.warn('Fallo al registrar ServiceWorker PWA:', err);
        });
      });
    }

    const DISMISS_KEY = 'itnews_pwa_dismissed_v1';
    const isDismissed = localStorage.getItem(DISMISS_KEY) === 'true';
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;

    // Si ya está instalada o el usuario la cerró expresamente, no mostrar cápsula flotante
    if (isStandalone) return;

    const installHeaderBtn = document.getElementById('installPwaBtn');
    const floatingBanner = document.getElementById('pwaFloatingBanner');
    const pillInstallBtn = document.getElementById('pwaPillInstallBtn');
    const pillCloseBtn = document.getElementById('pwaPillCloseBtn');

    const iosModal = document.getElementById('iosInstallModal');
    const closeIosBtn = document.getElementById('closeIosModalBtn');
    const btnGotItIos = document.getElementById('btnGotItIos');

    const isIos = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
    let deferredPrompt = null;

    // Mostrar cápsula flotante con retardo sutil para no interrumpir
    function showFloatingPill() {
      if (!isDismissed && floatingBanner) {
        setTimeout(() => {
          floatingBanner.style.display = 'flex';
        }, 1500);
      }
    }

    // Evento de navegadores compatibles (Android Chrome/Edge, Windows, Mac, Linux)
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredPrompt = e;
      if (installHeaderBtn) {
        installHeaderBtn.style.display = 'inline-flex';
        installHeaderBtn.classList.add('pulse-attention');
      }
      showFloatingPill();
    });

    // En iOS Safari no existe beforeinstallprompt, mostrar banner tras unos segundos si no se descartó
    if (isIos && !isDismissed) {
      showFloatingPill();
    }

    // Acción de instalación unificada
    async function triggerInstallFlow() {
      if (deferredPrompt) {
        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        if (outcome === 'accepted') {
          if (floatingBanner) floatingBanner.style.display = 'none';
          if (installHeaderBtn) installHeaderBtn.style.display = 'none';
        }
        deferredPrompt = null;
      } else if (isIos) {
        if (iosModal) iosModal.style.display = 'flex';
      } else {
        alert('Para instalar ITNEWS Express:\n• En Google Chrome/Edge: Presiona el icono de instalar en la barra de direcciones o Menú (⋮) > "Instalar aplicación"\n• En móvil: Menú (⋮) > "Agregar a pantalla principal"');
      }
    }

    if (installHeaderBtn) installHeaderBtn.addEventListener('click', triggerInstallFlow);
    if (pillInstallBtn) pillInstallBtn.addEventListener('click', triggerInstallFlow);

    // Botón de descartar cápsula flotante
    if (pillCloseBtn) {
      pillCloseBtn.addEventListener('click', () => {
        if (floatingBanner) floatingBanner.style.display = 'none';
        localStorage.setItem(DISMISS_KEY, 'true');
      });
    }

    // Cerrar modal iOS
    if (closeIosBtn) closeIosBtn.addEventListener('click', () => { iosModal.style.display = 'none'; });
    if (btnGotItIos) btnGotItIos.addEventListener('click', () => { iosModal.style.display = 'none'; });

    window.addEventListener('appinstalled', () => {
      if (floatingBanner) floatingBanner.style.display = 'none';
      if (installHeaderBtn) installHeaderBtn.style.display = 'none';
      console.log('¡ITNEWS Express instalado exitosamente!');
    });
  }

  // Initial Execution
  loadData();
  trackAppVisits();
  initGeoLocation();
  initNewsletterForm();
  fetchLatestYouTubeVideos();
  loadDynamicBanners();
  initPwaFeatures();

  // Sincronización automática periódica (cada 60 segundos) para detectar cambios en feed.xml
  const SYNC_INTERVAL = 60 * 1000;
  setInterval(() => {
    loadData(true);
  }, SYNC_INTERVAL);

  // Sincronización inmediata cada vez que el usuario vuelve o enfoca la pestaña del navegador
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      loadData(true);
    }
  });

  window.addEventListener('focus', () => {
    loadData(true);
  });
})();

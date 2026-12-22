'use strict';

/* Per-page config — set window.__PRODUCT / window.__STOCK before this script.
   Falls back to Wanderer Vessel defaults so product-wanderer-vessel.html needs no change. */
const PRODUCT = window.__PRODUCT || {
    id: 'wanderer-vessel-tshirt',
    name: 'Wanderer Vessel',
    price: 45.00,
    url: 'product-wanderer-vessel.html',
    image: 'Website_Imgs/tshirt.svg',
    description: 'Ilustração original inspirada em viagens marítimas, 100% algodão orgânico',
    categories: ['T-shirt'],
    weight: 200,
};

const STOCK = window.__STOCK || {
    XS: 5,
    S: 2,
    M: 5,
    L: 10,
    XL: 4,
    XXL: 4,
};

let selectedSize = 'M';
let selectedColor = 'Branco';
let currentGalleryIndex = 0;
let _pswpLightbox = null;

document.addEventListener('DOMContentLoaded', () => {
    loadComponent('header.html', 'header-placeholder');
    loadComponent('footer.html', 'footer-placeholder');
    initGallery();
    initGalleryZoom();
    initColorSwatches();
    initSizeSelector();
    initSizeGuide();
    initAccordion();
    initAddToCart();
    renderSizeAvailability();
    renderStockNote();
    renderAddToCartButtons();
    initProductNav();
    injectProductSchema();
});

/* ---- Ficha de produto para o Google (E18) ----
   Gera o JSON-LD a partir de window.__PRODUCT e window.__STOCK, por isso
   o preço e a disponibilidade ficam sempre iguais aos da página: não há
   uma terceira lista para manter. Imagem e endereço vêm do og:image e do canonical. */
function injectProductSchema() {
    const canonical = document.querySelector('link[rel="canonical"]');
    const ogImage = document.querySelector('meta[property="og:image"]');
    const url = canonical ? canonical.href : location.href;
    const inStock = Object.values(STOCK).some(n => n > 0);
    const data = {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: PRODUCT.name,
        description: PRODUCT.description,
        sku: PRODUCT.id,
        image: ogImage ? [ogImage.content] : [new URL(PRODUCT.image, url).href],
        brand: { '@type': 'Brand', name: 'Cloverprints' },
        category: (PRODUCT.categories || [])[0],
        offers: {
            '@type': 'Offer',
            url,
            priceCurrency: 'EUR',
            price: Number(PRODUCT.price).toFixed(2),
            availability: inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
            itemCondition: 'https://schema.org/NewCondition',
            seller: { '@type': 'Organization', name: 'Cloverprints' },
            hasMerchantReturnPolicy: {
                '@type': 'MerchantReturnPolicy',
                applicableCountry: 'PT',
                returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
                merchantReturnDays: 14,
                returnMethod: 'https://schema.org/ReturnByMail',
                returnFees: 'https://schema.org/FreeReturn',
            },
        },
    };
    const el = document.createElement('script');
    el.type = 'application/ld+json';
    el.textContent = JSON.stringify(data);
    document.head.appendChild(el);
}

function loadComponent(url, placeholderId) {
    const el = document.getElementById(placeholderId);
    if (!el) return;
    fetch(url)
        .then(res => res.text())
        .then(html => { el.innerHTML = html; })
        .catch(err => console.error(`Erro ao carregar ${url}:`, err));
}

/* ---------------- Gallery ---------------- */
function initGallery() {
    const mainImage = document.getElementById('mainImage');

    document.querySelectorAll('.gallery-thumb:not(.gallery-thumb--skeleton)').forEach(thumb => {
        thumb.addEventListener('click', () => {
            document.querySelectorAll('.gallery-thumb').forEach(t => t.classList.remove('active'));
            thumb.classList.add('active');
            const img = thumb.querySelector('img');
            if (mainImage && img) mainImage.src = img.src;
            currentGalleryIndex = parseInt(thumb.dataset.index, 10) || 0;
        });
    });

    // Fade out "Ampliar" hint after 2.5 s
    const hint = document.getElementById('galleryZoomHint');
    if (hint) setTimeout(() => hint.classList.add('fade-out'), 2500);
}

/* ---------------- Gallery zoom (PhotoSwipe lightbox) ---------------- */
function initGalleryZoom() {
    const galleryMain = document.getElementById('galleryMain');
    if (!galleryMain) return;

    const openAtCurrent = () => openLightbox(currentGalleryIndex);
    galleryMain.addEventListener('click', openAtCurrent);
    galleryMain.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openAtCurrent(); }
    });
}

async function openLightbox(index) {
    if (!_pswpLightbox) {
        const { default: PhotoSwipeLightbox } = await import(
            'https://cdn.jsdelivr.net/npm/photoswipe@5/dist/photoswipe-lightbox.esm.js'
        );
        _pswpLightbox = new PhotoSwipeLightbox({
            gallery: '#pswp-gallery',
            children: 'a',
            pswpModule: () => import('https://cdn.jsdelivr.net/npm/photoswipe@5/dist/photoswipe.esm.js'),
        });
        _pswpLightbox.init();
    }
    _pswpLightbox.loadAndOpen(index);
}

/* ---------------- Color swatches ---------------- */
function initColorSwatches() {
    const swatches = document.querySelectorAll('.swatch');
    const valueLabel = document.getElementById('selectedColorLabel');

    swatches.forEach(swatch => {
        swatch.addEventListener('click', () => {
            swatches.forEach(s => s.classList.remove('active'));
            swatch.classList.add('active');
            selectedColor = swatch.dataset.color;
            if (valueLabel) valueLabel.textContent = selectedColor;
        });
    });
}

/* ---------------- Size selector ---------------- */
function initSizeSelector() {
    const valueLabel = document.getElementById('selectedSizeLabel');
    const stickyChip = document.getElementById('stickySizeChip');

    document.querySelectorAll('.size-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            if (btn.classList.contains('out-of-stock')) return;
            document.querySelectorAll('.size-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            selectedSize = btn.dataset.size;
            if (valueLabel) valueLabel.textContent = selectedSize;
            if (stickyChip) stickyChip.textContent = selectedSize;

            renderStockNote();
            renderAddToCartButtons();
        });
    });
}

/* ---------------- Stock note + size availability ---------------- */
function renderStockNote() {
    const note = document.getElementById('stockNote');
    if (!note) return;

    // Only say a size is sold out. No "only N left" counts: these numbers
    // are typed by hand, not read from a live inventory, so showing them
    // would be false scarcity.
    const stock = STOCK[selectedSize] || 0;
    if (stock === 0) {
        note.textContent = `Esgotado neste tamanho (${selectedSize})`;
        note.classList.add('out');
    } else {
        note.textContent = '';
        note.classList.remove('out');
    }
}

function renderSizeAvailability() {
    document.querySelectorAll('.size-btn').forEach(btn => {
        const size = btn.dataset.size;
        const outOfStock = (STOCK[size] || 0) === 0;
        btn.classList.toggle('out-of-stock', outOfStock);
        btn.disabled = outOfStock;
    });
}

function renderAddToCartButtons() {
    const stock = STOCK[selectedSize] || 0;
    document.querySelectorAll('.js-add-to-cart').forEach(btn => {
        if (!btn.dataset.label) btn.dataset.label = btn.textContent.trim();
        btn.disabled = stock === 0;
        btn.textContent = stock === 0 ? 'Esgotado neste tamanho' : btn.dataset.label;
    });
}

/* ---------------- Size guide modal ---------------- */
function initSizeGuide() {
    const openBtn = document.querySelector('.size-guide-link');
    const overlay = document.getElementById('sizeGuideOverlay');
    const closeBtn = document.querySelector('.size-guide-close');

    if (!openBtn || !overlay) return;

    openBtn.addEventListener('click', () => overlay.classList.add('open'));
    closeBtn?.addEventListener('click', () => overlay.classList.remove('open'));
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) overlay.classList.remove('open');
    });
}

/* ---------------- Accordion ---------------- */
function initAccordion() {
    document.querySelectorAll('.accordion-trigger').forEach(trigger => {
        trigger.addEventListener('click', () => {
            const item = trigger.closest('.accordion-item');
            item.classList.toggle('open');
        });
    });
}

/* ---------------- Add to cart (Snipcart JS SDK) ----------------
   data-item-custom*-value attributes are unreliable once Snipcart has
   already parsed the button: building the ProductDefinition at click
   time via Snipcart.api.cart.items.add() always reflects the live
   selection. See https://docs.snipcart.com/v3/sdk/basics */
function initAddToCart() {
    document.querySelectorAll('.js-add-to-cart').forEach(btn => {
        btn.addEventListener('click', addCurrentSelectionToCart);
    });
}

function addCurrentSelectionToCart() {
    const stock = STOCK[selectedSize] || 0;
    if (stock === 0) return;

    const productDefinition = {
        ...PRODUCT,
        quantity: 1,
        customFields: [
            // `options` must match the crawlable definition. `type: 'dropdown'`
            // is required with the JS API: without it Snipcart stores the
            // field with an empty type and the cart hides it, so the
            // customer can neither see nor change the size there.
            { name: 'Tamanho', type: 'dropdown', options: 'XS|S|M|L|XL|XXL', value: selectedSize },
            { name: 'Cor', type: 'dropdown', options: 'Branco', value: selectedColor },
        ],
    };

    // No local stock deduction: the page has no live inventory, so a
    // browser-only count would drift from reality. Real stock lives in
    // Snipcart (blocked at checkout when a size runs out).
    const onAdded = () => {};

    if (window.Snipcart) {
        window.Snipcart.api.cart.items.add(productDefinition).then(onAdded);
        return;
    }

    window.LoadSnipcart && window.LoadSnipcart();
    document.addEventListener('snipcart.ready', () => {
        window.Snipcart.api.cart.items.add(productDefinition).then(onAdded);
    }, { once: true });
}

/* ---------------- Prev / next product navigation ----------------
   A single text strip (no thumbnails) so it stays out of the way at the
   foot of the page. Renders nothing at all if products.json is missing,
   malformed, or doesn't contain this product. */
function initProductNav() {
    const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));

    fetch('products.json')
        .then(res => (res.ok ? res.json() : Promise.reject(res.status)))
        .then(data => {
            // Only entries we can actually link to.
            const items = Object.values(data || {}).filter(p => p && p.url && p.name);
            const idx = items.findIndex(p => p.id === PRODUCT.id);
            if (idx === -1 || items.length < 2) return;

            const prev = items[(idx - 1 + items.length) % items.length];
            const next = items[(idx + 1) % items.length];

            // With exactly two products prev and next are the same page — point
            // the left slot at the store instead of linking the same peça twice.
            const left = prev === next
                ? { url: 'store.html', name: 'Toda a loja', hint: 'Coleção' }
                : { url: prev.url, name: prev.name, hint: 'Anterior' };

            const nav = document.createElement('nav');
            nav.className = 'product-nav';
            nav.setAttribute('aria-label', 'Navegação entre produtos');
            nav.innerHTML = `
                <div class="product-nav__inner">
                    <a class="product-nav__btn product-nav__btn--prev" href="${esc(left.url)}">
                        <span class="product-nav__arrow" aria-hidden="true">←</span>
                        <span class="product-nav__label">
                            <span class="product-nav__hint">${esc(left.hint)}</span>
                            <span class="product-nav__name">${esc(left.name)}</span>
                        </span>
                    </a>
                    <a class="product-nav__btn product-nav__btn--next" href="${esc(next.url)}">
                        <span class="product-nav__arrow" aria-hidden="true">→</span>
                        <span class="product-nav__label">
                            <span class="product-nav__hint">Próximo</span>
                            <span class="product-nav__name">${esc(next.name)}</span>
                        </span>
                    </a>
                </div>`;

            const anchor = document.querySelector('.reviews-section')
                || document.getElementById('footer-placeholder');
            if (anchor) anchor.insertAdjacentElement('beforebegin', nav);
        })
        .catch(() => {});
}


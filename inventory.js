
/* Feature 2 Inventory management - Remas Ashraf 19004597 */
(function () {
    'use strict';

    var STORAGE_KEY = 'ma5zoni_inventory';

    var DEFAULT_PRODUCTS = [
        { id: 1, name: 'Rice 1kg',  category: 'Grains', quantity: 24, minimum: 5 },
        { id: 2, name: 'Sugar 1kg', category: 'Grains', quantity: 3,  minimum: 5 },
        { id: 3, name: 'Tea box',   category: 'Drinks', quantity: 0,  minimum: 5 }
    ];

    var STATUS_LABEL = { available: 'Available', low: 'Low stock', out: 'Out of stock' };

    /* small line icons (static markup, no user input inside) */
    var ICONS = {
        bowl:
            '<svg viewBox="0 0 40 40" aria-hidden="true">' +
            '<ellipse cx="12" cy="10" rx="2.5" ry="3.5"/><ellipse cx="20" cy="8" rx="2.5" ry="3.5"/><ellipse cx="28" cy="10" rx="2.5" ry="3.5"/>' +
            '<path class="fill" d="M6 20h28a14 12 0 0 1-28 0z"/></svg>',
        cubes:
            '<svg viewBox="0 0 40 40" aria-hidden="true">' +
            '<path class="fill" d="M20 6l12 6v14l-12 6-12-6V12z"/>' +
            '<path d="M8 12l12 6 12-6M20 18v14"/></svg>',
        tea:
            '<svg viewBox="0 0 40 40" aria-hidden="true">' +
            '<rect class="fill" x="9" y="5" width="22" height="30" rx="2"/>' +
            '<path d="M9 12h22"/><path d="M15 29c0-6 4-10 10-10 0 6-4 10-10 10z"/><path d="M15 29l5-5"/></svg>'
    };

    function pickIcon(p) {
        var n = p.name.toLowerCase();
        var c = (p.category || '').toLowerCase();
        if (/sugar|salt|cube/.test(n)) return ICONS.cubes;
        if (/rice|pasta|flour|bean|lentil|grain/.test(n)) return ICONS.bowl;
        if (/tea|coffee/.test(n)) return ICONS.tea;
        if (/sugar|salt/.test(c)) return ICONS.cubes;
        if (/grain/.test(c)) return ICONS.bowl;
        return ICONS.tea;
    }

    /* ---------- state ---------- */
    var products = load();
    var activeFilter = 'all';
    var searchText = '';

    function load() {
        try {
            var saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
            if (Array.isArray(saved)) return saved;
        } catch (e) { /* ignore */ }
        return DEFAULT_PRODUCTS.slice();
    }

    function save() {
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(products)); } catch (e) { /* ignore */ }
    }

    function statusOf(p) {
        if (p.quantity <= 0) return 'out';
        if (p.quantity <= p.minimum) return 'low';
        return 'available';
    }

    /* ---------- elements ---------- */
    var $ = function (id) { return document.getElementById(id); };
    var listEl = $('product-list');
    var totalEl = $('total-products');
    var metaEl = $('summary-meta');
    var searchEl = $('search-input');
    var noResultsEl = $('no-results');
    var emptyEl = $('empty-inventory');
    var addBottomEl = $('add-bottom');
    var addDialog = $('add-dialog');
    var detailsDialog = $('details-dialog');
    var formMsg = $('form-message');
    var chips = document.querySelectorAll('.inv-page .chip');

    /* ---------- render ---------- */
    function renderSummary() {
        var low = 0, out = 0;
        products.forEach(function (p) {
            var s = statusOf(p);
            if (s === 'low') low++;
            if (s === 'out') out++;
        });
        totalEl.textContent = products.length + (products.length === 1 ? ' item' : ' items');
        metaEl.textContent = 'Low ' + low + ' \u2022 Out ' + out;
    }

    function makeCard(p) {
        var status = statusOf(p);

        var card = document.createElement('button');
        card.type = 'button';
        card.className = 'product-card';
        card.addEventListener('click', function () { showDetails(p); });

        var icon = document.createElement('span');
        icon.className = 'product-icon';
        icon.innerHTML = pickIcon(p);

        var info = document.createElement('span');
        info.className = 'product-info';
        var name = document.createElement('span');
        name.className = 'name';
        name.textContent = p.name;
        var units = document.createElement('span');
        units.className = 'units';
        units.textContent = p.quantity + (p.quantity === 1 ? ' unit' : ' units');
        info.appendChild(name);
        info.appendChild(units);

        var badge = document.createElement('span');
        badge.className = 'badge ' + status;
        badge.textContent = STATUS_LABEL[status];

        card.appendChild(icon);
        card.appendChild(info);
        card.appendChild(badge);
        return card;
    }

    function render() {
        renderSummary();

        var q = searchText.trim().toLowerCase();
        var visible = products.filter(function (p) {
            var matchesSearch = !q || p.name.toLowerCase().indexOf(q) !== -1;
            var matchesFilter = activeFilter === 'all' || statusOf(p) === activeFilter;
            return matchesSearch && matchesFilter;
        });

        listEl.innerHTML = '';
        visible.forEach(function (p) { listEl.appendChild(makeCard(p)); });

        var inventoryEmpty = products.length === 0;
        emptyEl.hidden = !inventoryEmpty;
        addBottomEl.hidden = inventoryEmpty;
        noResultsEl.hidden = inventoryEmpty || visible.length > 0;
    }

    /* ---------- filters / search ---------- */
    function setFilter(value) {
        activeFilter = value;
        chips.forEach(function (c) {
            c.classList.toggle('active', c.getAttribute('data-filter') === value);
        });
    }

    function clearAll() {
        searchText = '';
        searchEl.value = '';
        setFilter('all');
        render();
    }

    chips.forEach(function (c) {
        c.addEventListener('click', function () {
            setFilter(c.getAttribute('data-filter'));
            render();
        });
    });

    searchEl.addEventListener('input', function () {
        searchText = searchEl.value;
        render();
    });

    $('clear-filters').addEventListener('click', clearAll);
    $('clear-from-empty').addEventListener('click', clearAll);

    /* ---------- add product ---------- */
    function openAdd() {
        $('product-form').reset();
        $('product-minimum').value = 5;
        formMsg.textContent = '';
        addDialog.showModal();
    }

    document.querySelectorAll('.inv-page .open-add').forEach(function (b) {
        b.addEventListener('click', openAdd);
    });

    $('cancel-add').addEventListener('click', function () { addDialog.close(); });

    $('product-form').addEventListener('submit', function (e) {
        e.preventDefault();

        var name = $('product-name').value.trim();
        var category = $('product-category').value.trim();
        var qtyRaw = $('product-quantity').value;
        var minRaw = $('product-minimum').value;
        var qty = parseInt(qtyRaw, 10);
        var min = parseInt(minRaw, 10);

        if (!name) { formMsg.textContent = 'Please enter a product name.'; return; }
        if (qtyRaw === '' || isNaN(qty) || qty < 0) { formMsg.textContent = 'Quantity must be 0 or more.'; return; }
        if (isNaN(min) || min < 1) { formMsg.textContent = 'Low stock level must be at least 1.'; return; }

        var duplicate = products.some(function (p) { return p.name.toLowerCase() === name.toLowerCase(); });
        if (duplicate) { formMsg.textContent = 'This product already exists.'; return; }

        var nextId = products.reduce(function (m, p) { return Math.max(m, p.id); }, 0) + 1;
        products.push({ id: nextId, name: name, category: category || 'General', quantity: qty, minimum: min });
        save();
        addDialog.close();
        render();
    });

    /* ---------- details ---------- */
    function addDetail(dl, term, value) {
        var dt = document.createElement('dt');
        dt.textContent = term;
        var dd = document.createElement('dd');
        dd.textContent = value;
        dl.appendChild(dt);
        dl.appendChild(dd);
    }

    function showDetails(p) {
        $('details-title').textContent = p.name;
        var dl = $('details-content');
        dl.innerHTML = '';
        addDetail(dl, 'Category', p.category);
        addDetail(dl, 'Quantity', String(p.quantity));
        addDetail(dl, 'Low stock level', String(p.minimum));
        addDetail(dl, 'Status', STATUS_LABEL[statusOf(p)]);
        detailsDialog.showModal();
    }

    $('close-details').addEventListener('click', function () { detailsDialog.close(); });

    /* close a dialog when the dark backdrop is clicked */
    [addDialog, detailsDialog].forEach(function (d) {
        d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
    });

    render();
})();

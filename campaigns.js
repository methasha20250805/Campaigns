/* =========================================================
   Loads campaign data from data/campaigns.xml and renders it
   as cards, filterable by category via the pill row.
   ========================================================= */
(function () {
  const grid = document.getElementById('campaign-grid');
  const status = document.getElementById('campaign-status');
  const filterRow = document.querySelector('.filter-row');
  if (!grid) return; // this page doesn't show campaigns

  const CATEGORY_LABEL = {
    water: 'Water',
    wildlife: 'Wildlife',
    community: 'Community',
    advocacy: 'Advocacy',
  };

  const currencyFmt = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  });

  let campaigns = [];
  let activeCategory = 'all';

  function textOf(node, tag) {
    const el = node.querySelector(tag);
    return el ? el.textContent.trim() : '';
  }

  function parseCampaigns(xmlDoc) {
    return Array.from(xmlDoc.querySelectorAll('campaign')).map((node) => ({
      id: node.getAttribute('id'),
      category: node.getAttribute('category'),
      title: textOf(node, 'title'),
      description: textOf(node, 'description'),
      goal: Number(textOf(node, 'goal')) || 0,
      raised: Number(textOf(node, 'raised')) || 0,
      location: textOf(node, 'location'),
      urgency: textOf(node, 'urgency') || 'medium',
    }));
  }

  function urgencyLabel(u) {
    switch (u) {
      case 'high': return '⏳ Time-sensitive';
      case 'funded': return '✓ Fully funded';
      case 'low': return 'Ongoing';
      default: return 'Needs support';
    }
  }

  function renderCard(c) {
    const pct = c.goal > 0 ? Math.min(100, Math.round((c.raised / c.goal) * 100)) : 0;
    const card = document.createElement('article');
    card.className = 'campaign-card';
    card.innerHTML = `
      <span class="tag tag-${c.category}">${CATEGORY_LABEL[c.category] || c.category}</span>
      <h3>${c.title}</h3>
      <p class="loc">${c.location}</p>
      <p>${c.description}</p>
      <div class="progress-track" role="img" aria-label="${pct}% of goal raised">
        <div class="progress-fill" style="width:${pct}%"></div>
      </div>
      <div class="progress-meta">
        <span><strong>${currencyFmt.format(c.raised)}</strong> raised</span>
        <span>Goal: ${currencyFmt.format(c.goal)}</span>
      </div>
      <span class="urgency-badge urgency-${c.urgency}">${urgencyLabel(c.urgency)}</span>
      <a class="btn btn-outline" href="donate.html?campaign=${encodeURIComponent(c.id)}">
        Support this campaign
      </a>
    `;
    return card;
  }

  function render() {
    grid.innerHTML = '';
    const visible = campaigns.filter(
      (c) => activeCategory === 'all' || c.category === activeCategory
    );

    if (visible.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      empty.textContent = "No campaigns in this category right now — check back soon.";
      grid.appendChild(empty);
    } else {
      visible.forEach((c) => grid.appendChild(renderCard(c)));
    }

    if (status) {
      const label = activeCategory === 'all' ? 'all causes' : CATEGORY_LABEL[activeCategory];
      status.textContent = `Showing ${visible.length} campaign${visible.length === 1 ? '' : 's'} — ${label}.`;
    }
  }

  function setActiveCategory(category) {
    activeCategory = category;
    if (filterRow) {
      filterRow.querySelectorAll('.filter-pill').forEach((pill) => {
        pill.setAttribute('aria-pressed', String(pill.dataset.category === category));
      });
    }
    render();
  }

  if (filterRow) {
    filterRow.addEventListener('click', (e) => {
      const pill = e.target.closest('.filter-pill');
      if (!pill) return;
      setActiveCategory(pill.dataset.category);
    });
  }

  fetch('campaigns.xml')
    .then((res) => {
      if (!res.ok) throw new Error('Network response was not ok');
      return res.text();
    })
    .then((text) => {
      const xmlDoc = new DOMParser().parseFromString(text, 'application/xml');
      const parserError = xmlDoc.querySelector('parsererror');
      if (parserError) throw new Error('Could not parse campaign data');
      campaigns = parseCampaigns(xmlDoc);
      render();

      const totals = campaigns.reduce(
        (acc, c) => ({ raised: acc.raised + c.raised, goal: acc.goal + c.goal }),
        { raised: 0, goal: 0 }
      );
      window.dispatchEvent(new CustomEvent('campaigns:loaded', { detail: totals }));
    })
    .catch((err) => {
      console.error(err);
      grid.innerHTML = '';
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      empty.textContent = "We couldn't load campaign data right now. Please refresh, or check back shortly.";
      grid.appendChild(empty);
      if (status) status.textContent = '';
    });
})();

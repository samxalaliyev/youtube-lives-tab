const PANEL_ID = 'yt-subscriptions-live-panel';
const REFRESH_BUTTON_ID = 'yt-subscriptions-live-refresh';
const LIST_ID = 'yt-subscriptions-live-list';

function waitForElement(selector, timeout = 10000) {
  return new Promise((resolve) => {
    const existing = document.querySelector(selector);
    if (existing) {
      resolve(existing);
      return;
    }

    const observer = new MutationObserver(() => {
      const node = document.querySelector(selector);
      if (node) {
        observer.disconnect();
        resolve(node);
      }
    });

    observer.observe(document.documentElement, { childList: true, subtree: true });
    setTimeout(() => {
      observer.disconnect();
      resolve(null);
    }, timeout);
  });
}

function createLivePanel() {
  if (document.getElementById(PANEL_ID)) return null;

  const panel = document.createElement('div');
  panel.id = PANEL_ID;
  panel.className = 'yt-subscriptions-live-panel';
  panel.innerHTML = `
    <div class="yt-subscriptions-live-header">
      <div>
        <span class="yt-subscriptions-live-title">Abone olduğum kanalların canlı yayınları</span>
        <span class="yt-subscriptions-live-subtitle">YouTube API anahtarı gerektirmez, doğrudan YouTube abonelik sayfasından veri alır.</span>
      </div>
      <button id="${REFRESH_BUTTON_ID}" class="yt-subscriptions-live-refresh">Yenile</button>
    </div>
    <div id="${LIST_ID}" class="yt-subscriptions-live-list">Yükleniyor...</div>
  `;
  return panel;
}

function getLiveNodes(doc) {
  const items = Array.from(doc.querySelectorAll('ytd-rich-item-renderer, ytd-grid-video-renderer, ytd-video-renderer'));
  return items
    .map((item) => {
      const badge = item.querySelector('yt-badge-supported-renderer span, .badge-style-type-live-now span, span[aria-label*="LIVE"], span[aria-label*="Canlı"]');
      const badgeText = badge?.textContent?.trim() || badge?.getAttribute('aria-label') || '';
      const isLive = /LIVE|CANLI/i.test(badgeText);
      if (!isLive) return null;

      const titleEl = item.querySelector('a#video-title, #video-title');
      const title = titleEl?.textContent?.trim() || 'Canlı yayın';
      const rawUrl = titleEl?.href || titleEl?.getAttribute('href') || '';
      const url = rawUrl.startsWith('/') ? `${location.origin}${rawUrl}` : rawUrl;
      const channelEl = item.querySelector('ytd-channel-name a, #channel-name a, a.yt-simple-endpoint.yt-formatted-string');
      const channel = channelEl?.textContent?.trim() || '';
      const thumbEl = item.querySelector('img#img, yt-img-shadow img, img');
      const thumbnail = thumbEl?.src || thumbEl?.getAttribute('src') || '';

      return { title, url, channel, thumbnail };
    })
    .filter(Boolean);
}

async function fetchSubscriptionsLiveItems() {
  try {
    const response = await fetch('/feed/subscriptions');
    const html = await response.text();
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');
    const items = getLiveNodes(doc);
    return items;
  } catch (error) {
    console.error('Live subscriptions fetch error:', error);
    return [];
  }
}

function renderLiveItems(items) {
  const list = document.getElementById(LIST_ID);
  if (!list) return;

  if (!items.length) {
    list.innerHTML = '<div class="yt-subscriptions-live-empty">Abone olduğun kanallarda şu anda canlı yayın bulunamadı.</div>';
    return;
  }

  const cards = items
    .map(
      (item) => `
      <a class="yt-subscriptions-live-card" href="${item.url}" target="_blank" rel="noreferrer noopener">
        <div class="yt-subscriptions-live-thumb" style="background-image: url('${item.thumbnail}');"></div>
        <div class="yt-subscriptions-live-meta">
          <div class="yt-subscriptions-live-video-title">${item.title}</div>
          <div class="yt-subscriptions-live-channel">${item.channel}</div>
        </div>
      </a>`
    )
    .join('');

  list.innerHTML = `<div class="yt-subscriptions-live-grid">${cards}</div>`;
}

async function refreshLivePanel() {
  const list = document.getElementById(LIST_ID);
  if (!list) return;
  list.innerHTML = 'Yükleniyor...';
  const items = await fetchSubscriptionsLiveItems();
  renderLiveItems(items);
}

async function insertPanelWhenReady() {
  const anchorSelectors = [
    'ytd-browse[page-subtype], ytd-two-column-browse-results-renderer, #contents',
    'ytd-page-manager',
    'ytd-watch-flexy',
    '#primary',
    'body'
  ];

  for (const selector of anchorSelectors) {
    const anchor = await waitForElement(selector, 5000);
    if (anchor) {
      const panel = createLivePanel();
      if (!panel) return;

      if (anchor.querySelector(`#${PANEL_ID}`)) return;
      anchor.prepend(panel);
      document.getElementById(REFRESH_BUTTON_ID)?.addEventListener('click', refreshLivePanel);
      refreshLivePanel();
      return;
    }
  }
}

function observeNavigation() {
  let currentUrl = location.href;
  const observer = new MutationObserver(() => {
    if (location.href !== currentUrl) {
      currentUrl = location.href;
      setTimeout(insertPanelWhenReady, 500);
    }
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });
}

insertPanelWhenReady();
observeNavigation();

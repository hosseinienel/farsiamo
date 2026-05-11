/**
 * Farsiamo Popup Script
 * Reads the active site from storage and highlights the matching AI card.
 * Security: No eval, no remote requests, no innerHTML injection.
 */

'use strict';

const STATUS_MESSAGES = {
  copilot: 'Microsoft Copilot شناسایی شد',
  gemini: 'Google Gemini شناسایی شد',
  chatgpt: 'ChatGPT شناسایی شد',
  claude: 'Claude شناسایی شد',
  perplexity: 'Perplexity AI شناسایی شد',
  mistral: 'Mistral AI شناسایی شد',
  grok: 'Grok شناسایی شد',
  huggingface: 'HuggingFace شناسایی شد',
  meta: 'Meta AI شناسایی شد',
  you: 'You.com شناسایی شد',
  poe: 'Poe شناسایی شد',
  cohere: 'Cohere شناسایی شد',
};

async function init() {
  const statusDot = document.getElementById('status-dot');
  const statusText = document.getElementById('status-text');

  // Try to detect from current active tab directly
  let activeSite = null;

  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab && tab.url) {
      const host = new URL(tab.url).hostname.replace(/^www\./, '');
      activeSite = detectSite(host);
    }
  } catch {
    // Fall back to stored value
    const data = await chrome.storage.local.get('activeSite');
    activeSite = data.activeSite || null;
  }

  // Highlight the correct card
  const cards = document.querySelectorAll('.ai-card');
  cards.forEach(card => card.classList.remove('active'));

  if (activeSite) {
    const match = document.querySelector(`.ai-card[data-site="${CSS.escape(activeSite)}"]`);
    if (match) {
      match.classList.add('active');
    }
    statusDot.classList.add('on-site');
    statusText.textContent = STATUS_MESSAGES[activeSite] || 'سایت هوش مصنوعی شناسایی شد';
  } else {
    statusText.textContent = 'سایت هوش مصنوعی شناسایی نشد';
  }
}

function detectSite(host) {
  const map = {
    'copilot.microsoft.com': 'copilot',
    'm365.cloud.microsoft': 'copilot',
    'gemini.google.com': 'gemini',
    'bard.google.com': 'gemini',
    'chat.openai.com': 'chatgpt',
    'chatgpt.com': 'chatgpt',
    'claude.ai': 'claude',
    'perplexity.ai': 'perplexity',
    'mistral.ai': 'mistral',
    'chat.mistral.ai': 'mistral',
    'grok.x.ai': 'grok',
    'x.com': 'grok',
    'huggingface.co': 'huggingface',
    'you.com': 'you',
    'poe.com': 'poe',
    'cohere.com': 'cohere',
    'coral.cohere.com': 'cohere',
    'meta.ai': 'meta',
    'ai.meta.com': 'meta',
  };
  return map[host] || null;
}

document.addEventListener('DOMContentLoaded', init);

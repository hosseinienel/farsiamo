/**
 * Farsiamo Background Service Worker
 * Tracks which AI site the active tab is on and stores it for the popup.
 * Security: No remote requests, no eval.
 */

'use strict';

const AI_SITES = {
  'copilot.microsoft.com': 'copilot',
  'm365.cloud.microsoft': 'copilot',
  'gemini.google.com': 'gemini',
  'bard.google.com': 'gemini',
  'chat.openai.com': 'chatgpt',
  'chatgpt.com': 'chatgpt',
  'claude.ai': 'claude',
  'perplexity.ai': 'perplexity',
  'www.perplexity.ai': 'perplexity',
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

function detectSite(url) {
  try {
    const host = new URL(url).hostname.replace(/^www\./, '');
    return AI_SITES[host] || null;
  } catch {
    return null;
  }
}

chrome.tabs.onActivated.addListener(async ({ tabId }) => {
  try {
    const tab = await chrome.tabs.get(tabId);
    const site = detectSite(tab.url || '');
    await chrome.storage.local.set({ activeSite: site });
  } catch {
    // Tab may not be accessible (e.g. chrome:// pages)
  }
});

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.status !== 'complete') return;
  try {
    const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (activeTab && activeTab.id === tabId) {
      const site = detectSite(tab.url || '');
      await chrome.storage.local.set({ activeSite: site });
    }
  } catch {
    // Ignore inaccessible tabs
  }
});

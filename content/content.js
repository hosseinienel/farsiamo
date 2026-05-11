/**
 * Farsiamo Content Script
 * Detects Persian text nodes and applies RTL + Vazirmatn/BZar font.
 * Runs at document_start; uses MutationObserver for dynamic content.
 *
 * Security: No eval, no remote resources, no innerHTML injection.
 */

'use strict';

const FARSI_REGEX = /[\u0600-\u06FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
const MIN_FARSI_RATIO = 0.25; // 25% Persian chars to trigger RTL

// Elements whose text we should NOT alter
const SKIP_TAGS = new Set([
  'SCRIPT', 'STYLE', 'NOSCRIPT', 'CODE', 'KBD', 'SAMP',
  'PRE', 'MATH', 'SVG', 'TEXTAREA', 'INPUT', 'SELECT',
]);

function hasFarsi(text) {
  if (!text || text.trim().length === 0) return false;
  const chars = text.replace(/\s/g, '');
  if (chars.length === 0) return false;
  const farsiCount = (text.match(/[\u0600-\u06FF\uFB50-\uFDFF\uFE70-\uFEFF]/g) || []).length;
  return farsiCount / chars.length >= MIN_FARSI_RATIO;
}

function processElement(el) {
  if (!el || el.nodeType !== Node.ELEMENT_NODE) return;
  if (SKIP_TAGS.has(el.tagName)) return;
  if (el.dataset.farsiamo === '1') return; // already processed

  // Check direct text content
  let hasDirectFarsi = false;
  for (const node of el.childNodes) {
    if (node.nodeType === Node.TEXT_NODE && hasFarsi(node.textContent)) {
      hasDirectFarsi = true;
      break;
    }
  }

  if (hasDirectFarsi) {
    el.dataset.farsiamo = '1';
    el.classList.add('farsiamo-rtl');
  }
}

function walk(root) {
  if (!root) return;
  const walker = document.createTreeWalker(
    root,
    NodeFilter.SHOW_ELEMENT,
    {
      acceptNode(node) {
        if (SKIP_TAGS.has(node.tagName)) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    }
  );
  let node = walker.currentNode;
  while (node) {
    processElement(node);
    node = walker.nextNode();
  }
}

// Initial scan after DOM is ready
function initialScan() {
  walk(document.body);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initialScan, { once: true });
} else {
  initialScan();
}

// Watch for dynamic content (AI chat streams text in dynamically)
const observer = new MutationObserver((mutations) => {
  for (const mutation of mutations) {
    if (mutation.type === 'childList') {
      for (const node of mutation.addedNodes) {
        if (node.nodeType === Node.ELEMENT_NODE) {
          walk(node);
          processElement(node);
        }
      }
    } else if (mutation.type === 'characterData') {
      if (mutation.target.parentElement) {
        processElement(mutation.target.parentElement);
      }
    }
  }
});

observer.observe(document.documentElement, {
  childList: true,
  subtree: true,
  characterData: true,
});

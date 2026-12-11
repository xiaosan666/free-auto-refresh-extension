/*
 * Manifest V3 经典 Service Worker 使用的共享运行时。
 * Chrome 88-91 不支持 background.type = "module"，因此不能直接 import
 * constants.js / utils.js。这里保留后台实际需要的常量与纯函数，并挂到
 * 全局对象供 service-worker.js 使用。
 */
(function attachSharedRuntime(global) {
  var SECOND_MS = 1000;
  var MINUTE_MS = 60 * SECOND_MS;
  var TICK_MS = SECOND_MS;
  var HEARTBEAT_ALARM = 'auto-refresh-heartbeat';
  var HEARTBEAT_PERIOD_MINUTES = 0.5;

  var STORE_KEY_CONFIGS = 'domainConfigs';
  var STORE_KEY_RUNTIMES = 'tabRuntimes';

  var ICONS = {
    normal: {
      16: 'images/icon-16.png',
      32: 'images/icon-32.png',
      48: 'images/icon-48.png',
      128: 'images/icon-128.png',
    },
    active: {
      16: 'images/icon-16-active.png',
      32: 'images/icon-32-active.png',
      48: 'images/icon-48-active.png',
      128: 'images/icon-128-active.png',
    },
  };

  var BADGE_BACKGROUND_COLOR = '#E8F0FF';
  var BADGE_FOREGROUND_COLOR = '#1D4ED8';
  var BADGE_BORDER_COLOR = 'rgba(29, 78, 216, 0.35)';
  var BADGE_STYLE = 'solid';
  var BADGE_SOLID_BACKGROUND_COLOR = '#1D4ED8';
  var BADGE_SOLID_TEXT_COLOR = '#FFFFFF';
  var BADGE_SOLID_RADIUS_RATIO = 0.22;
  var BADGE_ICON_SIZES = [16, 32, 64];
  var BADGE_BASE_ICON = {
    normal: 'images/icon-128.png',
    active: 'images/icon-128-active.png',
  };
  var DEFAULT_ACTION_TITLE = '定时刷新 & 自动点击';

  var MSG = {
    ENABLE_REFRESH: 'ENABLE_REFRESH',
    STOP_REFRESH: 'STOP_REFRESH',
    ENABLE_CLICK: 'ENABLE_CLICK',
    STOP_CLICK: 'STOP_CLICK',
  };

  function normalizeHost(hostname) {
    if (typeof hostname !== 'string') return '';
    var host = hostname.trim().toLowerCase();
    if (host.endsWith('.')) host = host.slice(0, -1);
    if (host.startsWith('www.')) host = host.slice(4);
    return host;
  }

  function getHostFromUrl(url) {
    if (!url) return '';
    try {
      var parsed = new URL(url);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return '';
      return normalizeHost(parsed.hostname);
    } catch (_error) {
      return '';
    }
  }

  function isSupportedUrl(url) {
    return getHostFromUrl(url) !== '';
  }

  function formatBadge(remainingMs) {
    var ms = Math.max(0, remainingMs);
    if (ms >= MINUTE_MS) return Math.ceil((ms - 1) / MINUTE_MS) + 'M';
    var seconds = Math.min(59, Math.floor(ms / SECOND_MS));
    return seconds + 'S';
  }

  function formatInterval(ms) {
    if (!ms) return '—';
    if (ms % MINUTE_MS === 0) return ms / MINUTE_MS + ' 分钟';
    if (ms % SECOND_MS === 0) return ms / SECOND_MS + ' 秒';
    return (ms / SECOND_MS).toFixed(1) + ' 秒';
  }

  function formatMatch(value) {
    if (value === 'last') return '最后一个';
    var index = Number(value);
    if (!isFinite(index) || index < 1) return '第 1 个';
    return '第 ' + index + ' 个';
  }

  function normalizeMatch(value) {
    if (value === 'last') return 'last';
    var index = Number(value);
    if (isFinite(index) && index >= 1) return Math.floor(index);
    return 1;
  }

  global.AutoRefreshShared = {
    SECOND_MS: SECOND_MS,
    MINUTE_MS: MINUTE_MS,
    TICK_MS: TICK_MS,
    HEARTBEAT_ALARM: HEARTBEAT_ALARM,
    HEARTBEAT_PERIOD_MINUTES: HEARTBEAT_PERIOD_MINUTES,
    STORE_KEY_CONFIGS: STORE_KEY_CONFIGS,
    STORE_KEY_RUNTIMES: STORE_KEY_RUNTIMES,
    ICONS: ICONS,
    BADGE_BACKGROUND_COLOR: BADGE_BACKGROUND_COLOR,
    BADGE_FOREGROUND_COLOR: BADGE_FOREGROUND_COLOR,
    BADGE_BORDER_COLOR: BADGE_BORDER_COLOR,
    BADGE_STYLE: BADGE_STYLE,
    BADGE_SOLID_BACKGROUND_COLOR: BADGE_SOLID_BACKGROUND_COLOR,
    BADGE_SOLID_TEXT_COLOR: BADGE_SOLID_TEXT_COLOR,
    BADGE_SOLID_RADIUS_RATIO: BADGE_SOLID_RADIUS_RATIO,
    BADGE_ICON_SIZES: BADGE_ICON_SIZES,
    BADGE_BASE_ICON: BADGE_BASE_ICON,
    DEFAULT_ACTION_TITLE: DEFAULT_ACTION_TITLE,
    MSG: MSG,
    getHostFromUrl: getHostFromUrl,
    isSupportedUrl: isSupportedUrl,
    formatBadge: formatBadge,
    formatInterval: formatInterval,
    formatMatch: formatMatch,
    normalizeMatch: normalizeMatch,
  };
})(self);

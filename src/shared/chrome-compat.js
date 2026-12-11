/**
 * Chrome 扩展异步 API 的兼容封装。
 *
 * Chrome 较早的 MV3 版本只支持 callback 形式；较新的版本同时支持
 * Promise。统一使用 callback 调用可以让同一份代码覆盖两种运行时。
 */

/**
 * 用 callback 调用 Chrome API，并转换为 Promise。
 * @param {Function} method 已绑定 this 的 Chrome API 方法
 * @param {Array<unknown>} args API 参数（不含 callback）
 * @returns {Promise<unknown>}
 */
export function callChrome(method, args) {
  return new Promise((resolve, reject) => {
    let settled = false;
    const finish = (callback, value) => {
      if (settled) return;
      settled = true;
      const lastError = chrome.runtime.lastError;
      if (lastError) {
        reject(new Error(lastError.message || 'Chrome API 调用失败'));
        return;
      }
      callback(value);
    };

    try {
      method(...args, (value) => finish(resolve, value));
    } catch (error) {
      finish(reject, error);
    }
  });
}

export async function storageGet(keys) {
  const value = await callChrome(chrome.storage.local.get.bind(chrome.storage.local), [keys]);
  return value || {};
}

export function storageSet(items) {
  return callChrome(chrome.storage.local.set.bind(chrome.storage.local), [items]);
}

export async function queryTabs(queryInfo) {
  const value = await callChrome(chrome.tabs.query.bind(chrome.tabs), [queryInfo]);
  return value || [];
}

export function sendRuntimeMessage(message) {
  return callChrome(chrome.runtime.sendMessage.bind(chrome.runtime), [message]);
}


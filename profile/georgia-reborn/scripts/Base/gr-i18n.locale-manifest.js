'use strict';

/** @global @constant @type {Array<{code: string, file: string}>} Built-in locale manifest. */
const grI18nLocaleManifest = Object.freeze([
	{ code: 'en-US', file: 'gr-i18n-en-US.js' },
	{ code: 'zh-CN', file: 'gr-i18n-zh-CN.js' }
]);

if (typeof module !== 'undefined' && module.exports) {
	module.exports = grI18nLocaleManifest;
}

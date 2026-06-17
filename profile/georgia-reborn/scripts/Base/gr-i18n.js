/////////////////////////////////////////////////////////////////////////////////
// * Georgia-ReBORN: A Clean - Full Dynamic Color Reborn - Foobar2000 Player * //
// * Description:    Georgia-ReBORN Internationalization                    * //
// * Author:         TT                                                      * //
// * Website:        https://github.com/TT-ReBORN/Georgia-ReBORN             * //
// * Version:        3.0-x64-DEV                                             * //
// * Dev. started:   22-12-2017                                              * //
// * Last change:    06-06-2026                                              * //
/////////////////////////////////////////////////////////////////////////////////


'use strict';


//////////////////////////
// * LANGUAGE REGISTRY * //
//////////////////////////
/** @global @constant @type {string} The default interface language. */
const grI18nDefaultLanguage = 'en-US';

/** @global @constant @type {Array<{code: string, file: string}>} Built-in locale manifest. */
const grI18nBuiltInLocaleManifest = typeof module !== 'undefined' && module.exports ?
	require('./gr-i18n.locale-manifest.js') :
	grI18nLocaleManifest;

/** @global @constant @type {Object<string, Object>} Registered locale definitions. */
const grI18nLocales = {};

/** @global @constant @type {Array<{code: string, nativeName: string, aliases: string[]}>} Supported interface languages. */
const grI18nLanguages = [];

/** @global @constant @type {Object<string, Object<string, string>>} Interface translation dictionaries. */
const grI18nDictionaries = {};

/** @global @constant @type {Object<string, Object<string, string>>} Supplemental dynamic translation dictionaries. */
const grI18nDynamicDictionaries = {};

/**
 * Registers an interface locale.
 * @param {{
 * 	code: string,
 * 	nativeName: string,
 * 	aliases?: string[],
 * 	messages?: Object<string, string>,
 * 	dynamicMessages?: Object<string, string>,
 * 	dynamicResolver?: Function
 * }} definition - The locale definition.
 * @returns {Object} The normalized locale definition.
 */
function registerLocale(definition) {
	if (!definition || typeof definition.code !== 'string' || !definition.code.trim()) {
		throw new Error('A locale must provide a non-empty code.');
	}
	if (typeof definition.nativeName !== 'string' || !definition.nativeName.trim()) {
		throw new Error(`Locale ${definition.code} must provide a nativeName.`);
	}

	const code = definition.code.trim();
	const normalizedCode = code.toLowerCase();
	const aliases = (definition.aliases || []).map(alias => String(alias).trim().toLowerCase()).filter(Boolean);
	const duplicateAliases = aliases.filter((alias, index) => aliases.indexOf(alias) !== index);
	if (duplicateAliases.length) {
		throw new Error(`Locale ${code} contains duplicate aliases: ${Array.from(new Set(duplicateAliases)).join(', ')}.`);
	}

	const existingCode = grI18nLanguages.find(language => language.code.toLowerCase() === normalizedCode);
	if (existingCode) {
		throw new Error(`Locale code ${code} is already registered by ${existingCode.code}.`);
	}

	const localeIdentifiers = new Set([normalizedCode, ...aliases]);
	for (const language of grI18nLanguages) {
		const conflictingIdentifier = [language.code.toLowerCase(), ...language.aliases].find(identifier => localeIdentifiers.has(identifier));
		if (conflictingIdentifier) {
			throw new Error(`Locale identifier ${conflictingIdentifier} is already registered by ${language.code}.`);
		}
	}

	const locale = {
		code,
		nativeName: definition.nativeName,
		aliases,
		messages: definition.messages || {},
		dynamicMessages: definition.dynamicMessages || {},
		dynamicResolver: typeof definition.dynamicResolver === 'function' ? definition.dynamicResolver : undefined
	};

	const language = { code, nativeName: locale.nativeName, aliases: locale.aliases };
	grI18nLanguages.push(language);

	grI18nLocales[code] = locale;
	grI18nDictionaries[code] = locale.messages;
	grI18nDynamicDictionaries[code] = locale.dynamicMessages;
	return locale;
}

/**
 * Resolves a theme-owned i18n key or a user-owned raw label.
 * @param {{i18nKey?: string, rawLabel?: string}} definition - The explicit label definition.
 * @param {ThemeLanguageManager} languageManager - The language manager to use.
 * @returns {string|undefined} The display label.
 */
function resolveI18nLabel(definition, languageManager) {
	if (definition && typeof definition.rawLabel === 'string') return definition.rawLabel;
	const key = definition && typeof definition.i18nKey === 'string' ? definition.i18nKey : undefined;
	return typeof key === 'string' && languageManager ? languageManager.t(key) : key;
}

/**
 * Loads the built-in locale files in both foobar2000 and Node test environments.
 */
function loadBuiltInLocales() {
	if (typeof module !== 'undefined' && module.exports) {
		for (const entry of grI18nBuiltInLocaleManifest) {
			const locale = require(`./${entry.file}`);
			if (locale.code !== entry.code) {
				throw new Error(`Locale manifest code ${entry.code} does not match ${entry.file} code ${locale.code}.`);
			}
			registerLocale(locale);
		}
		return;
	}

	for (const entry of grI18nBuiltInLocaleManifest) {
		include(`${fb.ProfilePath}georgia-reborn\\scripts\\base\\${entry.file}`);
		if (!grI18nLocales[entry.code]) {
			throw new Error(`Locale ${entry.code} from ${entry.file} did not register.`);
		}
	}
}

loadBuiltInLocales();


//////////////////////////
// * LANGUAGE MANAGER * //
//////////////////////////
/**
 * A small interface translation manager with fallback to English and source labels.
 */
class ThemeLanguageManager {
	/**
	 * Creates the `ThemeLanguageManager` instance.
	 * @param {string} language - The initial interface language.
	 */
	constructor(language) {
		/** @private @type {string} */
		this._language = this.normalize(language);
	}

	// * GETTERS * //
	// #region GETTERS
	/**
	 * Gets the active normalized language code.
	 * @returns {string} The current language code.
	 */
	get language() {
		return this._language;
	}
	// #endregion

	// * PUBLIC METHODS * //
	// #region PUBLIC METHODS
	/**
	 * Gets selectable language options for menus.
	 * @returns {Array<{code: string, label: string}>} The menu options.
	 */
	getLanguageOptions() {
		return grI18nLanguages.map(language => ({
			code: language.code,
			label: language.nativeName
		}));
	}

	/**
	 * Normalizes aliases and unsupported values to a supported language code.
	 * @param {string} language - The language code or alias.
	 * @returns {string} The normalized language code.
	 */
	normalize(language) {
		if (!language || typeof language !== 'string') return grI18nDefaultLanguage;

		const candidate = language.toLowerCase();
		const match = grI18nLanguages.find(item => item.code.toLowerCase() === candidate || item.aliases.includes(candidate));
		return match ? match.code : grI18nDefaultLanguage;
	}

	/**
	 * Sets the active language and persists it to `grSet` when available.
	 * @param {string} language - The requested language code.
	 * @returns {string} The normalized language code.
	 */
	setLanguage(language) {
		this._language = this.normalize(language);
		if (typeof grSet !== 'undefined' && grSet.language !== this._language) {
			grSet.language = this._language;
		}
		return this._language;
	}

	/**
	 * Translates a key or source label.
	 * @param {string} key - Translation key or English source text.
	 * @param {Object<string, string|number>} [replacements] - Placeholder values.
	 * @param {string} [fallback] - Fallback text when key is not translated.
	 * @returns {string} The translated text.
	 */
	t(key, replacements = undefined, fallback = undefined) {
		if (typeof key !== 'string') return key;

		let value = this._lookup(key);
		if (typeof value === 'undefined' && key.includes('\t')) {
			const parts = key.split('\t');
			const label = parts[0].trimEnd();
			const trailingSpace = parts[0].slice(label.length);
			const translatedLabel = this._lookup(label);
			if (typeof translatedLabel !== 'undefined') {
				value = `${translatedLabel}${trailingSpace}\t${parts.slice(1).join('\t')}`;
			}
		}
		if (typeof value === 'undefined') value = typeof fallback === 'string' ? fallback : key;

		return this.format(value, replacements);
	}

	/**
	 * Replaces `{placeholder}` tokens.
	 * @param {string} value - The text containing placeholders.
	 * @param {Object<string, string|number>} [replacements] - Placeholder values.
	 * @returns {string} The formatted string.
	 */
	format(value, replacements = undefined) {
		if (!replacements) return value;
		return value.replace(/\{([^}]+)\}/g, (match, key) =>
			Object.prototype.hasOwnProperty.call(replacements, key) ? String(replacements[key]) : match
		);
	}

	/**
	 * Translates and joins a list of strings using the provided separator.
	 * @param {string[]} labels - The source labels.
	 * @param {string} [separator] - The separator.
	 * @returns {string} The translated list.
	 */
	list(labels, separator = '\n') {
		return labels.map(label => this.t(label)).join(separator);
	}
	// #endregion

	// * PRIVATE METHODS * //
	// #region PRIVATE METHODS
	/**
	 * Looks up a translation in the active language, then English.
	 * @param {string} key - The translation key.
	 * @returns {string|undefined} The translated value.
	 * @private
	 */
	_lookup(key) {
		const activeLocale = grI18nLocales[this._language];
		const defaultLocale = grI18nLocales[grI18nDefaultLanguage];
		return this._lookupMessage(activeLocale, key) ??
			this._lookupDynamic(activeLocale, key) ??
			this._lookupMessage(defaultLocale, key) ??
			this._lookupDynamic(defaultLocale, key);
	}

	/**
	 * Looks up a static message in a locale.
	 * @param {Object|undefined} locale - The locale definition.
	 * @param {string} key - The translation key.
	 * @returns {string|undefined} The translated value.
	 * @private
	 */
	_lookupMessage(locale, key) {
		return locale && Object.prototype.hasOwnProperty.call(locale.messages, key) ? locale.messages[key] : undefined;
	}

	/**
	 * Looks up supplemental and generated translations for dynamic menu labels.
	 * @param {Object|undefined} locale - The locale definition.
	 * @param {string} key - The source label.
	 * @returns {string|undefined} The translated value.
	 * @private
	 */
	_lookupDynamic(locale, key) {
		if (!locale) return undefined;
		if (Object.prototype.hasOwnProperty.call(locale.dynamicMessages, key)) return locale.dynamicMessages[key];
		return locale.dynamicResolver ? locale.dynamicResolver(key, locale, this) : undefined;
	}
	// #endregion
}


/** @global @type {ThemeLanguageManager} The active interface language manager. */
const grLang = new ThemeLanguageManager(typeof grSet !== 'undefined' ? grSet.language : grI18nDefaultLanguage);
if (typeof grSet !== 'undefined') grLang.setLanguage(grSet.language);

if (typeof module !== 'undefined' && module.exports) {
	module.exports = {
		ThemeLanguageManager,
		registerLocale,
		resolveI18nLabel,
		grI18nDefaultLanguage,
		grI18nLocaleManifest: grI18nBuiltInLocaleManifest,
		grI18nLocales,
		grI18nLanguages,
		grI18nDictionaries,
		grI18nDynamicDictionaries
	};
}

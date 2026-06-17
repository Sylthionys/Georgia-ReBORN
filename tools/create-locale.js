'use strict';

const fs = require('fs');
const path = require('path');
const {
	analyzeUsage,
	findDuplicateCatalogKeys,
	validateDynamicUsageAllowlist
} = require('./i18n-usage.js');

const repoRoot = path.join(__dirname, '..');
const i18nDir = path.join(repoRoot, 'profile', 'georgia-reborn', 'scripts', 'Base');
const manifestPath = path.join(i18nDir, 'gr-i18n.locale-manifest.js');
const defaultLanguage = 'en-US';

function usage() {
	console.log([
		'Usage:',
		'  node tools/create-locale.js --check [--full-report]',
		'  node tools/create-locale.js <code> <nativeName> [--aliases=a,b] [--dry-run] [--full-report]',
		'',
		'New locales contain a complete commented skeleton so runtime fallback remains safe and missing-key reports stay honest.'
	].join('\n'));
}

function parseArgs(argv) {
	const options = {
		aliases: [],
		check: false,
		dryRun: false,
		fullReport: false,
		positionals: []
	};
	for (const arg of argv) {
		if (arg === '--check') options.check = true;
		else if (arg === '--dry-run') options.dryRun = true;
		else if (arg === '--full-report') options.fullReport = true;
		else if (arg.startsWith('--aliases=')) {
			options.aliases = arg.slice('--aliases='.length).split(',').map(alias => alias.trim()).filter(Boolean);
		}
		else if (arg === '--help' || arg === '-h') options.help = true;
		else options.positionals.push(arg);
	}
	return options;
}

function loadModule(filePath) {
	delete require.cache[require.resolve(filePath)];
	return require(filePath);
}

function placeholderSet(value) {
	return new Set(Array.from(String(value).matchAll(/\{([^}]+)\}/g), match => match[1]));
}

function difference(left, right) {
	const rightSet = new Set(right);
	return left.filter(item => !rightSet.has(item));
}

function validatePlaceholders(localeCode, kind, key, source, translation) {
	const missing = difference([...placeholderSet(source)], [...placeholderSet(translation)]);
	const extra = difference([...placeholderSet(translation)], [...placeholderSet(source)]);
	if (missing.length || extra.length) {
		throw new Error(`${localeCode}:${kind}:${key} placeholder mismatch. Missing: ${missing.join(', ')} Extra: ${extra.join(', ')}`);
	}
}

const mojibakePatterns = [
	/\uFFFD/,
	/Ã[\x80-\xBF]/,
	/Â[\x80-\xBF]/,
	/â[\x80-\xBF][\x80-\xBF]?/,
	/锟/,
	/(?:鏂囦欢|璁剧疆)/
];

function hasBom(buffer) {
	return buffer.length >= 3 && buffer[0] === 0xEF && buffer[1] === 0xBB && buffer[2] === 0xBF;
}

function validateEncoding(filePath) {
	const buffer = fs.readFileSync(filePath);
	const text = buffer.toString('utf8').replace(/^\uFEFF/, '');
	if (mojibakePatterns.some(pattern => pattern.test(text))) {
		throw new Error(`${path.basename(filePath)} contains replacement characters or likely mojibake.`);
	}
	const needsBom = /[^\x00-\x7F]/.test(text);
	if (needsBom !== hasBom(buffer)) {
		throw new Error(`${path.basename(filePath)} ${needsBom ? 'must include' : 'must not include'} a UTF-8 BOM.`);
	}
}

function encodeUtf8(text) {
	const normalized = text.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
	return `${/[^\x00-\x7F]/.test(normalized) ? '\uFEFF' : ''}${normalized}`;
}

function localeFileName(code) {
	return `gr-i18n-${code}.js`;
}

function renderSkeleton(entries) {
	return Object.entries(entries)
		.map(([key, value]) => `\t\t// ${JSON.stringify(key)}: ${JSON.stringify(value)},`)
		.join('\n');
}

function renderLocale(locale, catalog) {
	return encodeUtf8(`'use strict';

(function registerBuiltInLocale() {
\tconst locale = {
\t\tcode: ${JSON.stringify(locale.code)},
\t\tnativeName: ${JSON.stringify(locale.nativeName)},
\t\taliases: ${JSON.stringify(locale.aliases)},
\t\tmessages: {
${renderSkeleton(catalog.messages)}
\t\t},
\t\tdynamicMessages: {
${renderSkeleton(catalog.dynamicMessages)}
\t\t}
\t};

\tif (typeof module !== 'undefined' && module.exports) module.exports = locale;
\telse registerLocale(locale);
})();
`);
}

function renderManifest(entries) {
	const rows = entries.map(entry => `\t{ code: ${JSON.stringify(entry.code)}, file: ${JSON.stringify(entry.file)} }`);
	return `'use strict';

/** @global @constant @type {Array<{code: string, file: string}>} Built-in locale manifest. */
const grI18nLocaleManifest = Object.freeze([
${rows.join(',\n')}
]);

if (typeof module !== 'undefined' && module.exports) {
\tmodule.exports = grI18nLocaleManifest;
}
`;
}

function loadCatalog() {
	const source = loadModule(path.join(i18nDir, localeFileName(defaultLanguage)));
	return {
		messages: source.messages || {},
		dynamicMessages: source.dynamicMessages || {}
	};
}

function validateLocale(locale, catalog) {
	if (!locale || typeof locale.code !== 'string' || !locale.code) throw new Error('Locale code is required.');
	if (typeof locale.nativeName !== 'string' || !locale.nativeName) throw new Error(`Locale ${locale.code} nativeName is required.`);

	const messages = locale.messages || {};
	const dynamicMessages = locale.dynamicMessages || {};
	const sourceKeys = Object.keys(catalog.messages).sort();
	const sourceDynamicKeys = Object.keys(catalog.dynamicMessages).sort();
	const keys = Object.keys(messages).sort();
	const dynamicKeys = Object.keys(dynamicMessages).sort();
	const extra = difference(keys, sourceKeys);
	const extraDynamic = difference(dynamicKeys, sourceDynamicKeys);
	if (extra.length) throw new Error(`${locale.code} has unknown static keys:\n${extra.join('\n')}`);
	if (extraDynamic.length) throw new Error(`${locale.code} has unknown dynamic keys:\n${extraDynamic.join('\n')}`);

	for (const key of keys) {
		validatePlaceholders(locale.code, 'static', key, catalog.messages[key], messages[key]);
	}
	for (const key of dynamicKeys) {
		validatePlaceholders(locale.code, 'dynamic', key, catalog.dynamicMessages[key], dynamicMessages[key]);
	}

	return {
		code: locale.code,
		missing: difference(sourceKeys, keys),
		missingDynamic: difference(sourceDynamicKeys, dynamicKeys)
	};
}

function printReport(report, fullReport) {
	console.log(`${report.code}: missing ${report.missing.length} static and ${report.missingDynamic.length} dynamic keys.`);
	const allMissing = [
		...report.missing.map(key => `static:${JSON.stringify(key)}`),
		...report.missingDynamic.map(key => `dynamic:${JSON.stringify(key)}`)
	];
	const visible = fullReport ? allMissing : allMissing.slice(0, 20);
	for (const key of visible) console.log(`  ${key}`);
	if (!fullReport && allMissing.length > visible.length) {
		console.log(`  ... ${allMissing.length - visible.length} more; use --full-report to list every missing key.`);
	}
}

function validateManifest(manifest) {
	const codes = manifest.map(entry => entry.code.toLowerCase());
	const files = manifest.map(entry => entry.file.toLowerCase());
	if (new Set(codes).size !== codes.length) throw new Error('Locale manifest contains duplicate codes.');
	if (new Set(files).size !== files.length) throw new Error('Locale manifest contains duplicate files.');
}

function validateLocaleIdentifierSet(locales) {
	const owners = new Map();
	for (const locale of locales) {
		const aliases = (locale.aliases || []).map(identifier => String(identifier).trim().toLowerCase()).filter(Boolean);
		if (new Set(aliases).size !== aliases.length) throw new Error(`${locale.code} contains duplicate aliases.`);
		const identifiers = new Set([String(locale.code).trim().toLowerCase(), ...aliases]);
		for (const identifier of identifiers) {
			if (owners.has(identifier)) {
				throw new Error(`Locale identifier ${identifier} is shared by ${owners.get(identifier)} and ${locale.code}.`);
			}
			owners.set(identifier, locale.code);
		}
	}
}

function validateAll(fullReport) {
	const manifest = loadModule(manifestPath);
	validateManifest(manifest);
	const discovered = fs.readdirSync(i18nDir).filter(file => /^gr-i18n-[A-Za-z0-9-]+\.js$/.test(file)).sort();
	const declared = manifest.map(entry => entry.file).sort();
	if (JSON.stringify(discovered) !== JSON.stringify(declared)) {
		throw new Error(`Locale files differ from manifest. Files: ${discovered.join(', ')} Manifest: ${declared.join(', ')}`);
	}
	const catalog = loadCatalog();
	const locales = [];
	for (const entry of manifest) {
		const filePath = path.join(i18nDir, entry.file);
		if (!fs.existsSync(filePath)) throw new Error(`Manifest locale file does not exist: ${entry.file}`);
		validateEncoding(filePath);
		const duplicates = findDuplicateCatalogKeys(filePath);
		if (duplicates.length) throw new Error(`${entry.code} contains duplicate catalog keys:\n${duplicates.join('\n')}`);
		const locale = loadModule(filePath);
		if (locale.code !== entry.code) throw new Error(`Manifest code ${entry.code} does not match ${entry.file} code ${locale.code}.`);
		locales.push(locale);
		printReport(validateLocale(locale, catalog), fullReport);
	}
	validateLocaleIdentifierSet(locales);

	const usage = analyzeUsage();
	validateDynamicUsageAllowlist(usage.unresolved);
	const catalogKeys = new Set([...Object.keys(catalog.messages), ...Object.keys(catalog.dynamicMessages)]);
	const missingUsed = [...usage.keys.keys()].filter(key => !catalogKeys.has(key)).sort();
	if (missingUsed.length) throw new Error(`Source uses undeclared i18n keys:\n${missingUsed.join('\n')}`);
	const unused = [...catalogKeys].filter(key => !usage.keys.has(key)).sort();
	console.log(`Runtime i18n usage validated: ${usage.keys.size} declared keys across ${usage.callCount} calls; ${usage.unresolved.length} dynamic calls require runtime coverage.`);
	console.log(`Unused catalog keys reported: ${unused.length}.${fullReport && unused.length ? `\n${unused.join('\n')}` : ''}`);
	console.log(`Locale catalog validated: ${Object.keys(catalog.messages).length} static + ${Object.keys(catalog.dynamicMessages).length} dynamic entries.`);
}

function main() {
	const options = parseArgs(process.argv.slice(2));
	if (options.help) {
		usage();
		return;
	}
	if (options.check) {
		validateAll(options.fullReport);
		return;
	}
	if (options.positionals.length !== 2) {
		usage();
		process.exitCode = 1;
		return;
	}

	const [code, nativeName] = options.positionals;
	if (!/^[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/.test(code)) {
		throw new Error(`Invalid locale code: ${code}`);
	}

	const manifest = loadModule(manifestPath);
	validateManifest(manifest);
	const file = localeFileName(code);
	if (manifest.some(entry => entry.code.toLowerCase() === code.toLowerCase())) throw new Error(`Locale code already exists: ${code}`);
	if (manifest.some(entry => entry.file.toLowerCase() === file.toLowerCase())) throw new Error(`Locale file already exists in manifest: ${file}`);
	if (fs.existsSync(path.join(i18nDir, file))) throw new Error(`Locale file already exists: ${file}`);

	const locale = { code, nativeName, aliases: options.aliases, messages: {}, dynamicMessages: {} };
	const existingLocales = manifest.map(entry => loadModule(path.join(i18nDir, entry.file)));
	validateLocaleIdentifierSet([...existingLocales, locale]);
	const catalog = loadCatalog();
	const report = validateLocale(locale, catalog);
	printReport(report, options.fullReport);
	const renderedLocale = renderLocale(locale, catalog);
	console.log(`Generated complete skeleton: ${Object.keys(catalog.messages).length} static + ${Object.keys(catalog.dynamicMessages).length} dynamic entries.`);
	console.log(`Generated locale encoding: UTF-8${renderedLocale.startsWith('\uFEFF') ? ' with BOM' : ' without BOM'}.`);
	if (options.dryRun) {
		console.log(`Dry run: would create ${file} and append ${code} to the locale manifest.`);
		return;
	}

	fs.writeFileSync(path.join(i18nDir, file), renderedLocale, 'utf8');
	fs.writeFileSync(manifestPath, renderManifest([...manifest, { code, file }]), 'utf8');
	console.log(`Created ${file} and updated ${path.basename(manifestPath)}.`);
	validateAll(false);
}

if (require.main === module) {
	try {
		main();
	}
	catch (error) {
		console.error(error.message);
		process.exitCode = 1;
	}
}

module.exports = {
	loadCatalog,
	renderLocale,
	validateAll,
	validateLocale,
	validateLocaleIdentifierSet
};

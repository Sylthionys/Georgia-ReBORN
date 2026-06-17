'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { execFileSync } = require('child_process');
const {
	analyzeUsage,
	findDuplicateCatalogKeys,
	findDuplicateKeysInSource,
	validateDynamicUsageAllowlist
} = require('./i18n-usage.js');
const {
	validateLocale,
	validateLocaleIdentifierSet
} = require('./create-locale.js');

const repoRoot = path.join(__dirname, '..');
const i18nDir = path.join(repoRoot, 'profile', 'georgia-reborn', 'scripts', 'Base');
const {
	ThemeLanguageManager,
	registerLocale,
	resolveI18nLabel,
	grI18nDefaultLanguage,
	grI18nLocaleManifest,
	grI18nLocales,
	grI18nLanguages,
	grI18nDictionaries,
	grI18nDynamicDictionaries
} = require(path.join(i18nDir, 'gr-i18n.js'));

function assert(condition, message) {
	if (!condition) throw new Error(message);
}

function assertThrows(callback, pattern, message) {
	try {
		callback();
	}
	catch (e) {
		assert(pattern.test(e.message), `${message} Unexpected error: ${e.message}`);
		return;
	}
	throw new Error(message);
}

function placeholderSet(value) {
	return new Set(Array.from(String(value).matchAll(/\{([^}]+)\}/g), match => match[1]));
}

function diff(left, right) {
	const rightSet = new Set(right);
	return left.filter(item => !rightSet.has(item));
}

function findCallArguments(source, marker) {
	const calls = [];
	let searchFrom = 0;
	while (true) {
		const markerIndex = source.indexOf(marker, searchFrom);
		if (markerIndex < 0) return calls;

		const args = [];
		const openParen = markerIndex + marker.length - 1;
		let start = openParen + 1;
		let depth = 0;
		let quote = null;
		let escaped = false;
		let lineComment = false;
		let blockComment = false;
		for (let i = openParen + 1; i < source.length; i++) {
			const char = source[i];
			const next = source[i + 1];
			if (lineComment) {
				if (char === '\n') lineComment = false;
				continue;
			}
			if (blockComment) {
				if (char === '*' && next === '/') {
					blockComment = false;
					i++;
				}
				continue;
			}
			if (quote) {
				if (escaped) escaped = false;
				else if (char === '\\') escaped = true;
				else if (char === quote) quote = null;
				continue;
			}
			if (char === '/' && next === '/') {
				lineComment = true;
				i++;
				continue;
			}
			if (char === '/' && next === '*') {
				blockComment = true;
				i++;
				continue;
			}
			if (char === '\'' || char === '"' || char === '`') {
				quote = char;
				continue;
			}
			if (char === '(' || char === '[' || char === '{') {
				depth++;
				continue;
			}
			if (char === ')' || char === ']' || char === '}') {
				if (char === ')' && depth === 0) {
					args.push(source.slice(start, i).trim());
					calls.push(args);
					searchFrom = i + 1;
					break;
				}
				depth--;
				continue;
			}
			if (char === ',' && depth === 0) {
				args.push(source.slice(start, i).trim());
				start = i + 1;
			}
		}
	}
}

function assertPlaceholdersMatch(language, key, expected, actual) {
	const expectedPlaceholders = placeholderSet(expected);
	const actualPlaceholders = placeholderSet(actual);
	const missing = diff([...expectedPlaceholders], [...actualPlaceholders]);
	const extra = diff([...actualPlaceholders], [...expectedPlaceholders]);
	assert(missing.length === 0 && extra.length === 0,
		`${language}:${key} placeholder mismatch. Missing: ${missing.join(', ')} Extra: ${extra.join(', ')}`);
}

validateLocale(
	{ code: 'es-ES', nativeName: 'Español', messages: { File: '¿Archivo?' } },
	{ messages: { File: 'File' }, dynamicMessages: {} }
);

function loadMenuRuntime(languageManager) {
	const records = [];
	const createPopupMenu = () => ({
		AppendMenuItem(flags, index, label) {
			records.push({ type: 'item', flags, index, label });
		},
		AppendMenuSeparator() {
			records.push({ type: 'separator' });
		},
		AppendTo(parent, flags, label) {
			records.push({ type: 'submenu', flags, label });
		},
		CheckMenuItem() {},
		CheckMenuRadioItem() {},
		TrackPopupMenu() {
			return 0;
		}
	});
	const sandbox = {
		console,
		grLang: languageManager,
		resolveI18nLabel,
		MenuFlag: { String: 1, Disabled: 2, Grayed: 4 },
		window: { CreatePopupMenu: createPopupMenu }
	};
	vm.createContext(sandbox);
	const menuManagerSource = fs.readFileSync(path.join(i18nDir, 'gr-menu-manager.js'), 'utf8');
	vm.runInContext(`${menuManagerSource}\nglobalThis.__menuRuntime = { Menu, ContextMenu, ContextMainMenu };`, sandbox);
	return { ...sandbox.__menuRuntime, records };
}

function runMenuSmoke(languageManager) {
	const { Menu, ContextMenu, ContextMainMenu, records } = loadMenuRuntime(languageManager);

	const mainRoot = new Menu(Menu.rawLabel('root'));
	const optionsMenu = new Menu(Menu.i18nKey('Options'));
	optionsMenu.createRadioSubMenu(
		Menu.i18nKey('Design'),
		Menu.i18nKeys(['Default', 'Rounded']),
		'default',
		['default', 'rounded'],
		() => {}
	);
	optionsMenu.appendTo(mainRoot);

	const contextRoot = new ContextMainMenu();
	const libraryMenu = new ContextMenu(ContextMenu.i18nKey('Library'));
	libraryMenu.appendItem(ContextMenu.rawLabel('Library'), () => {});
	const playlistMenu = new ContextMenu(ContextMenu.i18nKey('Playlist'));
	playlistMenu.appendItem(ContextMenu.rawLabel('Library'), () => {});
	contextRoot.append(libraryMenu);
	contextRoot.append(playlistMenu);
	contextRoot.initMenuIndex(1);
	for (const item of contextRoot.menu_items) item.initMenu(contextRoot);

	return records;
}

const mojibakePatterns = [
	/\uFFFD/,
	/Ã[\x80-\xBF]/,
	/Â[\x80-\xBF]/,
	/â[\x80-\xBF][\x80-\xBF]?/,
	/锟/,
	/(?:鏂囦欢|璁剧疆)/
];

function hasLikelyMojibake(text) {
	return mojibakePatterns.some(pattern => pattern.test(text));
}

function checkEncoding(filePath) {
	const source = fs.readFileSync(filePath);
	const text = source.toString('utf8');
	assert(!hasLikelyMojibake(text), `${path.basename(filePath)} contains likely mojibake.`);

	const content = text.replace(/^\uFEFF/, '');
	if (/[^\x00-\x7F]/.test(content)) {
		assert(source.subarray(0, 3).equals(Buffer.from([0xEF, 0xBB, 0xBF])),
			`${path.basename(filePath)} contains non-ASCII text and must be UTF-8 with BOM.`);
	}
}

function findJavaScriptFiles(directory) {
	return fs.readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
		const entryPath = path.join(directory, entry.name);
		return entry.isDirectory() ? findJavaScriptFiles(entryPath) : entry.name.endsWith('.js') ? [entryPath] : [];
	});
}

const localeFiles = fs.readdirSync(i18nDir)
	.filter(file => /^gr-i18n-[A-Za-z0-9-]+\.js$/.test(file))
	.map(file => path.join(i18nDir, file));
assert(localeFiles.length >= 2, 'Expected independent built-in locale files.');
for (const file of localeFiles) checkEncoding(file);
checkEncoding(path.join(i18nDir, 'gr-i18n.js'));
assert(hasLikelyMojibake('文件 -> 鏂囦欢'), 'Common 文件 mojibake must be detected.');
assert(hasLikelyMojibake('设置 -> 璁剧疆'), 'Common 设置 mojibake must be detected.');
assert(!hasLikelyMojibake('文件和设置'), 'Valid Chinese text must not be flagged as mojibake.');

const discoveredLocaleFiles = localeFiles.map(file => path.basename(file)).sort();
const manifestLocaleFiles = grI18nLocaleManifest.map(entry => entry.file).sort();
const manifestLocaleCodes = grI18nLocaleManifest.map(entry => entry.code).sort();
const registeredLocaleCodes = grI18nLanguages.map(language => language.code).sort();
assert(new Set(manifestLocaleFiles).size === manifestLocaleFiles.length, 'Locale manifest contains duplicate files.');
assert(new Set(manifestLocaleCodes.map(code => code.toLowerCase())).size === manifestLocaleCodes.length,
	'Locale manifest contains duplicate language codes.');
assert(JSON.stringify(discoveredLocaleFiles) === JSON.stringify(manifestLocaleFiles),
	`Discovered locale files differ from manifest. Discovered: ${discoveredLocaleFiles.join(', ')} Manifest: ${manifestLocaleFiles.join(', ')}`);
assert(JSON.stringify(registeredLocaleCodes) === JSON.stringify(manifestLocaleCodes),
	`Registered locales differ from manifest. Registered: ${registeredLocaleCodes.join(', ')} Manifest: ${manifestLocaleCodes.join(', ')}`);

const defaultDictionary = grI18nDictionaries[grI18nDefaultLanguage];
const defaultDynamicDictionary = grI18nDynamicDictionaries[grI18nDefaultLanguage];
assert(defaultDictionary, `Missing default dictionary: ${grI18nDefaultLanguage}`);
assert(defaultDynamicDictionary, `Missing default dynamic dictionary: ${grI18nDefaultLanguage}`);
assert(grI18nLanguages.every(language => language.nativeName), 'Every locale must provide a nativeName.');

const defaultKeys = Object.keys(defaultDictionary).sort();
const defaultDynamicKeys = Object.keys(defaultDynamicDictionary).sort();
assert(defaultDynamicKeys.length >= 600,
	'The authoritative en-US catalog must include the existing dynamic source-label keys.');
const runtimeUsage = analyzeUsage();
validateDynamicUsageAllowlist(runtimeUsage.unresolved);
assertThrows(
	() => validateDynamicUsageAllowlist([...runtimeUsage.unresolved, {
		expression: 'newDynamicKey',
		location: 'Base/example.js:1',
		marker: 'grLang.t'
	}]),
	/differ from tools\/i18n-dynamic-allowlist\.json/,
	'New unresolved dynamic calls must require explicit review.'
);
const defaultCatalogKeys = new Set([...defaultKeys, ...defaultDynamicKeys]);
const undeclaredUsedKeys = [...runtimeUsage.keys.keys()].filter(key => !defaultCatalogKeys.has(key)).sort();
assert(undeclaredUsedKeys.length === 0,
	`Source uses undeclared i18n keys:\n${undeclaredUsedKeys.join('\n')}`);
for (const file of localeFiles) {
	const duplicates = findDuplicateCatalogKeys(file);
	assert(duplicates.length === 0, `${path.basename(file)} contains duplicate catalog keys:\n${duplicates.join('\n')}`);
}
assert(JSON.stringify(findDuplicateKeysInSource(`const x = {
	"A": 1,
	"A": 2
};`)) === JSON.stringify(['A']),
	'Duplicate locale keys must be detectable before JavaScript object evaluation.');

function resolveOwnLocale(locale, key) {
	if (Object.prototype.hasOwnProperty.call(locale.messages, key)) return locale.messages[key];
	if (Object.prototype.hasOwnProperty.call(locale.dynamicMessages, key)) return locale.dynamicMessages[key];
	return locale.dynamicResolver ? locale.dynamicResolver(key, locale) : undefined;
}

const coverage = [];
for (const language of grI18nLanguages) {
	const dictionary = grI18nDictionaries[language.code];
	const dynamicDictionary = grI18nDynamicDictionaries[language.code];
	const locale = grI18nLocales[language.code];
	assert(dictionary, `Missing dictionary: ${language.code}`);
	assert(dynamicDictionary, `Missing dynamic dictionary: ${language.code}`);

	const keys = Object.keys(dictionary).sort();
	const dynamicKeys = Object.keys(dynamicDictionary).sort();
	const missing = diff(defaultKeys, keys);
	const missingDynamic = diff(defaultDynamicKeys, dynamicKeys);
	const extra = diff(keys, defaultKeys);
	const extraDynamic = diff(dynamicKeys, defaultDynamicKeys);
	assert(extra.length === 0, `${language.code} has unknown i18n keys:\n${extra.join('\n')}`);
	assert(extraDynamic.length === 0, `${language.code} has unknown dynamic i18n keys:\n${extraDynamic.join('\n')}`);

	for (const key of keys) {
		assertPlaceholdersMatch(language.code, key, defaultDictionary[key], dictionary[key]);
	}
	for (const key of dynamicKeys) {
		assertPlaceholdersMatch(language.code, key, defaultDynamicDictionary[key], dynamicDictionary[key]);
	}

	const translatedStatic = language.code === grI18nDefaultLanguage ? defaultKeys.length :
		keys.filter(key => dictionary[key] !== defaultDictionary[key]).length;
	const translatedDynamic = language.code === grI18nDefaultLanguage ? defaultDynamicKeys.length :
		dynamicKeys.filter(key => dynamicDictionary[key] !== defaultDynamicDictionary[key]).length;
	const fallbackKeys = [...runtimeUsage.keys.keys()].filter(key => typeof resolveOwnLocale(locale, key) === 'undefined');
	coverage.push({
		code: language.code,
		staticCataloged: defaultKeys.length - missing.length,
		staticTotal: defaultKeys.length,
		dynamicCataloged: defaultDynamicKeys.length - missingDynamic.length,
		dynamicTotal: defaultDynamicKeys.length,
		cataloged: defaultKeys.length + defaultDynamicKeys.length - missing.length - missingDynamic.length,
		translated: translatedStatic + translatedDynamic,
		total: defaultKeys.length + defaultDynamicKeys.length,
		catalogPercent: ((defaultKeys.length + defaultDynamicKeys.length - missing.length - missingDynamic.length) /
			(defaultKeys.length + defaultDynamicKeys.length) * 100).toFixed(1),
		translationPercent: ((translatedStatic + translatedDynamic) /
			(defaultKeys.length + defaultDynamicKeys.length) * 100).toFixed(1),
		fallbackKeys
	});
}

const zh = new ThemeLanguageManager('zh-cn');
assert(zh.language === 'zh-CN', 'Language aliases should normalize to zh-CN.');
assert(zh.t('File') === '文件', 'Expected zh-CN translation for File.');
assert(zh.t('menu.settings.language') === '语言', 'Expected stable semantic key translation.');
assert(zh.t('Playlist manager \tCtrl+M') === '播放列表管理器 \tCtrl+M', 'Expected accelerator suffix to be preserved.');
assert(zh.t('Open {label} menu', { label: zh.t('Options') }) === '打开选项菜单', 'Expected placeholder interpolation.');
assert(zh.t('Clean') === '简洁', 'Expected registered dynamic message lookup.');
assert(zh.t('5 sec (default)') === '5 秒（默认）', 'Expected locale dynamic resolver lookup.');
assert(zh.t('Common - CD - Album cover') === '通用 - CD - 专辑封面', 'Expected locale compound-label resolver lookup.');
for (const key of ['Restart', 'Appearance', 'Remove', 'Collapse all']) {
	assert(zh.t(key) !== key, `Expected a real zh-CN translation for used key: ${key}`);
}
assert(zh.t('missing.translation.key') === 'missing.translation.key', 'Missing keys should fall back to source key.');

global.grSet = { language: 'zh-CN' };
const switchingLanguage = new ThemeLanguageManager(global.grSet.language);
switchingLanguage.setLanguage('en-US');
assert(global.grSet.language === 'en-US', 'Switching to en-US must persist the explicit selection.');
const languageAfterReload = new ThemeLanguageManager(global.grSet.language);
assert(languageAfterReload.language === 'en-US', 'An explicit en-US selection must survive reload initialization.');
delete global.grSet;

assert(resolveI18nLabel({ i18nKey: 'Library' }, zh) === '媒体库', 'Theme-owned Library label should translate.');
assert(typeof resolveI18nLabel('Library', zh) === 'undefined', 'Plain strings must not be translated as menu labels.');
for (const rawLabel of ['Library', 'Artist', 'My custom view']) {
	assert(resolveI18nLabel({ rawLabel }, zh) === rawLabel, `User-owned label must remain raw: ${rawLabel}`);
}

const libMenuText = fs.readFileSync(path.join(i18nDir, '..', 'Library', 'scripts', 'lib-menu.js'), 'utf8');
for (const expectedRawPath of [
	'rawLabel: v',
	'rawLabel: this.pl[i].menuName',
	'rawLabel: n',
	'rawLabel: i && i < lib.panel.filter.menu.length ? lib.panel.filter.menu[i] : null',
	'rawLabel: i && i < lib.search.menu.length + 1 ? lib.search.menu[i - 1].search : null'
]) {
	assert(libMenuText.includes(expectedRawPath), `Library menu user data path is not marked raw: ${expectedRawPath}`);
}
assert(!/\bstr:/.test(libMenuText), 'Library menu API must not retain the implicit str label path.');
assert(libMenuText.includes('Library menu labels must use i18nKey or rawLabel.'),
	'Library menu API must reject implicit labels.');

const menuText = fs.readFileSync(path.join(i18nDir, 'gr-menu.js'), 'utf8');
for (const expectedRawPath of [
	'customThemeName.map(Menu.rawLabel)',
	'customDiscArtLabels.map(Menu.rawLabel)',
	'new Menu(Menu.rawLabel(n))',
	'languageOptions.map(option => Menu.rawLabel(option.label))',
	'index < customWebsiteStart ? Menu.i18nKey(label) : Menu.rawLabel(label)'
]) {
	assert(menuText.includes(expectedRawPath), `Main menu user data path is not marked raw: ${expectedRawPath}`);
}
for (const implicitLabelPattern of [
	/new Menu\(\s*['"`]/,
	/\.addItem\(\s*['"`]/,
	/\.addToggleItem\(\s*['"`]/,
	/\.createRadioSubMenu\(\s*['"`]/,
	/\.addRadioItems\(\s*\[\s*(?!Menu\.(?:i18nKey|rawLabel)\()/,
	/\.addToggleItems\(\s*\[\s*(?!Menu\.(?:i18nKey|rawLabel)\()/
]) {
	assert(!implicitLabelPattern.test(menuText), `Main Menu API contains an implicit label matching ${implicitLabelPattern}.`);
}
const radioSubMenuCalls = findCallArguments(menuText, '.createRadioSubMenu(');
assert(radioSubMenuCalls.length >= 100, 'Expected the Options menu to contain its full set of radio submenus.');
for (const args of radioSubMenuCalls) {
	assert(args[1] && args[1].startsWith('Menu.i18nKeys('),
		`createRadioSubMenu option labels must use Menu.i18nKeys(...): ${args[1] || '<missing>'}`);
}

const menuManagerText = fs.readFileSync(path.join(i18nDir, 'gr-menu-manager.js'), 'utf8');
assert(menuManagerText.includes('Menu labels must use Menu.i18nKey() or Menu.rawLabel().'),
	'Main Menu API must reject implicit string labels.');
assert(menuManagerText.includes('ContextMenu labels must use ContextMenu.i18nKey() or ContextMenu.rawLabel().'),
	'ContextMenu API must reject implicit string labels.');

const {
	Menu: RuntimeMenu,
	ContextMenu: RuntimeContextMenu,
	ContextMainMenu: RuntimeContextMainMenu,
	records: menuRecords
} = loadMenuRuntime(zh);
const optionsMenu = new RuntimeMenu(RuntimeMenu.i18nKey('Options'));
optionsMenu.createRadioSubMenu(
	RuntimeMenu.i18nKey('Design'),
	RuntimeMenu.i18nKeys(['Default', 'Rounded']),
	'default',
	['default', 'rounded'],
	() => {}
);
optionsMenu.addRadioItems([RuntimeMenu.rawLabel('Library')], 'Library', ['Library'], () => {});
assert(menuRecords.some(record => record.type === 'item' && record.label === '默认'),
	'Real Menu build must translate radio option descriptors.');
assert(menuRecords.some(record => record.type === 'item' && record.label === 'Library'),
	'Real Menu build must preserve user-owned option labels.');
assert(menuRecords.some(record => record.type === 'submenu' && record.label === '设计'),
	'Real Menu build must translate submenu descriptors.');
assertThrows(() => optionsMenu.createRadioSubMenu(
	RuntimeMenu.i18nKey('Design'),
	['Default'],
	'default',
	['default'],
	() => {}
), /Menu labels must use/, 'Real Menu build must reject implicit radio option labels.');

const contextRoot = new RuntimeContextMainMenu();
const contextSubMenu = new RuntimeContextMenu(RuntimeContextMenu.i18nKey('Library'));
contextSubMenu.appendItem(RuntimeContextMenu.rawLabel('Library'), () => {});
contextSubMenu.appendItem(RuntimeContextMenu.i18nKey('Library'), () => {});
contextSubMenu.initMenuIndex(1);
contextSubMenu.initMenu(contextRoot);
const contextLabels = menuRecords.filter(record => record.type === 'item').map(record => record.label);
assert(contextLabels.includes('Library'), 'Real ContextMenu build must preserve a user-owned Library label.');
assert(contextLabels.includes('媒体库'), 'Real ContextMenu build must translate a theme-owned Library label.');
assertThrows(() => {
	const invalidContextMenu = new RuntimeContextMenu(RuntimeContextMenu.i18nKey('Library'));
	invalidContextMenu.appendItem('Library', () => {});
	invalidContextMenu.initMenuIndex(1);
	invalidContextMenu.initMenu(contextRoot);
}, /ContextMenu labels must use/, 'Real ContextMenu build must reject implicit labels.');

const smokeSwitch = new ThemeLanguageManager('en-US');
smokeSwitch.setLanguage('zh-CN');
const smokeMatrix = [
	{ name: 'en-US', language: new ThemeLanguageManager('en-US'), options: 'Options', library: 'Library', playlist: 'Playlist' },
	{ name: 'zh-CN', language: new ThemeLanguageManager('zh-CN'), options: '选项', library: '媒体库', playlist: '播放列表' },
	{ name: 'zh-CN reload', language: new ThemeLanguageManager(smokeSwitch.language), options: '选项', library: '媒体库', playlist: '播放列表' }
];
for (const smoke of smokeMatrix) {
	const records = runMenuSmoke(smoke.language);
	const labels = records.map(record => record.label).filter(Boolean);
	assert(labels.includes(smoke.options), `${smoke.name} smoke must build the Options menu.`);
	assert(labels.includes(smoke.library), `${smoke.name} smoke must build the Library ContextMenu.`);
	assert(labels.includes(smoke.playlist), `${smoke.name} smoke must build the Playlist ContextMenu.`);
	assert(labels.filter(label => label === 'Library').length >= 2,
		`${smoke.name} smoke must preserve custom Library names in Library and Playlist ContextMenus.`);
}

const contextMenuFiles = [
	path.join(i18nDir, 'gr-menu-context.js'),
	path.join(i18nDir, '..', 'Playlist', 'scripts', 'pl-callbacks.js'),
	path.join(i18nDir, '..', 'Playlist', 'scripts', 'pl-components.js'),
	path.join(i18nDir, '..', 'Playlist', 'scripts', 'pl-controls.js'),
	path.join(i18nDir, '..', 'Playlist', 'scripts', 'pl-list.js'),
	path.join(i18nDir, '..', 'Playlist', 'scripts', 'pl-playlist.js')
];
const contextMenuText = contextMenuFiles.map(file => fs.readFileSync(file, 'utf8')).join('\n');
assert(!contextMenuText.includes('Playback/Order/'),
	'Playback order context menu must not depend on localized main-menu command paths.');
for (const [marker, description] of [
	['new ContextMenu(', 'constructors'],
	['.appendItem(', 'items']
]) {
	for (const args of findCallArguments(contextMenuText, marker)) {
		assert(args[0] && /^ContextMenu\.(?:i18nKey|rawLabel)\(/.test(args[0]),
			`ContextMenu ${description} must use explicit label descriptors: ${args[0] || '<missing>'}`);
	}
}
for (const expectedRawPath of [
	'ContextMenu.rawLabel(customDiscArtLabel)',
	'ContextMenu.rawLabel(website[0])',
	'ContextMenu.rawLabel(playlist_text)',
	'ContextMenu.rawLabel(group_by_text)'
]) {
	assert(contextMenuText.includes(expectedRawPath), `ContextMenu user data path is not marked raw: ${expectedRawPath}`);
}

const scriptFiles = findJavaScriptFiles(path.join(repoRoot, 'profile', 'georgia-reborn', 'scripts'));
for (const file of scriptFiles) {
	const source = fs.readFileSync(file, 'utf8');
	for (const args of findCallArguments(source, 'fb.RunMainMenuCommand(')) {
		assert(args[0] && !args[0].startsWith('grLang.t('),
			`Host main-menu command paths must remain raw: ${path.relative(repoRoot, file)}: ${args[0] || '<missing>'}`);
	}
}

const loaderText = fs.readFileSync(path.join(i18nDir, 'gr-async-loader.js'), 'utf8');
assert(loaderText.indexOf('gr-i18n.locale-manifest.js') < loaderText.indexOf('gr-i18n.js'),
	'Runtime loader must include the locale manifest before the i18n manager.');

const createLocaleScript = path.join(repoRoot, 'tools', 'create-locale.js');
const manifestBeforeDryRun = fs.readFileSync(path.join(i18nDir, 'gr-i18n.locale-manifest.js'), 'utf8');
const localeCheckOutput = execFileSync(process.execPath, [createLocaleScript, '--check'], { encoding: 'utf8' });
assert(localeCheckOutput.includes(`Locale catalog validated: ${defaultKeys.length} static + ${defaultDynamicKeys.length} dynamic entries.`),
	'create-locale --check must validate the authoritative source catalog.');
assert(localeCheckOutput.includes(`Runtime i18n usage validated: ${runtimeUsage.keys.size} declared keys across ${runtimeUsage.callCount} calls;`),
	'create-locale --check must validate real runtime usage against the source catalog.');
const localeDryRunOutput = execFileSync(process.execPath, [
	createLocaleScript,
	'fr-FR',
	'Fran\u00e7ais',
	'--aliases=fr,french',
	'--dry-run'
], { encoding: 'utf8' });
assert(localeDryRunOutput.includes(`missing ${defaultKeys.length} static and ${defaultDynamicKeys.length} dynamic keys.`),
	'create-locale dry run must report all missing catalog entries.');
assert(localeDryRunOutput.includes(`Generated complete skeleton: ${defaultKeys.length} static + ${defaultDynamicKeys.length} dynamic entries.`),
	'create-locale must generate a complete commented locale skeleton.');
assert(localeDryRunOutput.includes('Generated locale encoding: UTF-8 with BOM.'),
	'create-locale must add a UTF-8 BOM when generated locale metadata contains non-ASCII text.');
assert(fs.readFileSync(path.join(i18nDir, 'gr-i18n.locale-manifest.js'), 'utf8') === manifestBeforeDryRun,
	'create-locale dry run must not modify the locale manifest.');
assert(!fs.existsSync(path.join(i18nDir, 'gr-i18n-fr-FR.js')),
	'create-locale dry run must not create a locale file.');

const libButtonsText = fs.readFileSync(path.join(i18nDir, '..', 'Library', 'scripts', 'lib-buttons.js'), 'utf8');
assert(libButtonsText.includes("libSet.filterBy ? lib.panel.filter.mode[libSet.filterBy].name : libLang('No filter')"),
	'Custom filter button labels must remain raw.');
const libPanelText = fs.readFileSync(path.join(i18nDir, '..', 'Library', 'scripts', 'lib-panel.js'), 'utf8');
assert(libPanelText.includes("libSet.filterBy ? this.filter.mode[libSet.filterBy].name : libLang('No filter')"),
	'Custom filter button measurement must use the same raw user label as rendering.');

const setupText = fs.readFileSync(path.join(i18nDir, 'gr-setup.js'), 'utf8');
assert(!setupText.includes('themeSettings.language'), 'Startup must not override the persisted panel language from config defaults.');
const settingsText = fs.readFileSync(path.join(i18nDir, 'gr-settings.js'), 'utf8');
const configDefaultsText = fs.readFileSync(path.join(i18nDir, 'gr-config-defaults.js'), 'utf8');
assert(!settingsText.includes("_setSetting(grSet, 'language'"),
	'Loading theme defaults or config must not reset the independent interface language preference.');
assert(!configDefaultsText.includes("language: 'en-US'"),
	'Interface language must not be stored as a theme configuration setting.');

const buttonsText = fs.readFileSync(path.join(i18nDir, 'gr-buttons.js'), 'utf8');
const mainText = fs.readFileSync(path.join(i18nDir, 'gr-main.js'), 'utf8');
const playbackOrderCalls = findCallArguments(buttonsText, 'this.setPlaybackOrder(');
assert(playbackOrderCalls.every(args => args.length === 3),
	'Playback order changes must not depend on localized main-menu command paths.');
assert(JSON.stringify(playbackOrderCalls.map(args => args[2])) === JSON.stringify([
	'PlaybackOrder.RepeatPlaylist',
	'PlaybackOrder.RepeatTrack',
	'PlaybackOrder.ShuffleTracks',
	'PlaybackOrder.Default'
]), 'Playback order button must preserve the repeat playlist, repeat track, shuffle tracks, default sequence.');
assert(buttonsText.includes('plman.PlaybackOrder = fbValue;'),
	'Playback order changes must use the documented writable plman.PlaybackOrder property.');
assert(!buttonsText.includes('fb.PlaybackOrder') && !buttonsText.includes('Playback/Order/'),
	'Playback order changes must not use the unsupported fb.PlaybackOrder property or localized menu commands.');
assert(!mainText.includes('fb.PlaybackOrder'),
	'Playback order state tracking must use the documented plman.PlaybackOrder property.');
assert(!/\.addRadioItems\(\s*\[/.test(buttonsText), 'Button menus must use explicit i18n label descriptors.');

registerLocale({
	code: 'fr-FR',
	nativeName: 'Francais',
	aliases: ['fr'],
	messages: {
		File: 'Fichier',
		'message.test.template': 'Translated: {content}'
	},
	dynamicResolver: key => key === 'Clean' ? 'Propre' : undefined
});
const fr = new ThemeLanguageManager('fr');
assert(fr.t('File') === 'Fichier', 'Third locale static messages should register independently.');
assert(fr.t('Clean') === 'Propre', 'Third locale dynamic resolver should register independently.');
assert(fr.t('Edit') === 'Edit', 'Incomplete locales should fall back to English.');
assert(fr.t('message.test.template', { content: 'dynamic value' }, 'Fallback: {content}') === 'Translated: dynamic value',
	'Translated message templates must interpolate dynamic content.');
assert(grI18nLocales['fr-FR'], 'Third locale should be present in the registry.');

assertThrows(() => registerLocale({
	code: 'fr-FR',
	nativeName: 'Duplicate French'
}), /already registered/, 'Duplicate locale codes must be rejected.');
assertThrows(() => registerLocale({
	code: 'de-DE',
	nativeName: 'Deutsch',
	aliases: ['de', 'de']
}), /duplicate aliases/, 'Duplicate aliases within a locale must be rejected.');
assertThrows(() => registerLocale({
	code: 'de-DE',
	nativeName: 'Deutsch',
	aliases: ['fr']
}), /already registered/, 'Aliases already owned by another locale must be rejected.');
assertThrows(() => validateLocaleIdentifierSet([
	{ code: 'en-US', aliases: ['en'] },
	{ code: 'fr-FR', aliases: ['en'] }
]), /shared by/, 'create-locale --check must reject runtime locale alias conflicts.');

const messagesText = fs.readFileSync(path.join(i18nDir, 'gr-messages.js'), 'utf8');
assert(messagesText.includes("grLang.t(`message.${category}.${key}.${messageType}`, { content }, targetMsg)"),
	'MessageManager must use separate prompt and feedback semantic translation keys.');

console.log('i18n coverage and real usage:');
for (const item of coverage) {
	console.log(`  ${item.code}: catalog ${item.cataloged}/${item.total} (${item.catalogPercent}%), ` +
		`translated ${item.translated}/${item.total} (${item.translationPercent}%), runtime fallbacks ${item.fallbackKeys.length} ` +
		`[static ${item.staticCataloged}/${item.staticTotal}, dynamic ${item.dynamicCataloged}/${item.dynamicTotal}]`);
}
console.log(`Authoritative source catalog: ${defaultKeys.length} static + ${defaultDynamicKeys.length} dynamic entries.`);
console.log(`Extracted runtime usage: ${runtimeUsage.keys.size} keys across ${runtimeUsage.callCount} calls; ${runtimeUsage.unresolved.length} dynamic calls.`);
console.log(`Runtime menu smoke matrix passed: ${smokeMatrix.map(smoke => smoke.name).join(', ')}.`);
console.log(`i18n checks passed. Built-in locales: ${coverage.map(item => item.code).join(', ')}. Locale files checked: ${localeFiles.length}.`);

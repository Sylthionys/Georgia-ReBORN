'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const crypto = require('crypto');

const runtimeRoot = path.join(__dirname, '..', 'profile', 'georgia-reborn', 'scripts');
const dynamicAllowlistPath = path.join(__dirname, 'i18n-dynamic-allowlist.json');
const callSpecs = [
	{ marker: '.i18nKey(', name: 'i18nKey' },
	{ marker: '.i18nKeys(', name: 'i18nKeys' },
	{ marker: 'grLang.t(', name: 'grLang.t' },
	{ marker: 'libLang(', name: 'libLang' },
	{ marker: 'tl(', name: 'tl', files: new Set(['Base/gr-buttons.js', 'Base/gr-menu.js']) }
];

function listJavaScriptFiles(root = runtimeRoot) {
	const files = [];
	for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
		const entryPath = path.join(root, entry.name);
		if (entry.isDirectory()) files.push(...listJavaScriptFiles(entryPath));
		else if (entry.isFile() && entry.name.endsWith('.js') && !/^gr-i18n(?:-|\.js)/.test(entry.name)) files.push(entryPath);
	}
	return files;
}

function lineNumberAt(source, index) {
	return source.slice(0, index).split('\n').length;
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
		let closed = false;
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
					calls.push({ args, index: markerIndex });
					searchFrom = i + 1;
					closed = true;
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
		if (!closed) return calls;
	}
}

function readStringLiteral(source, start) {
	const quote = source[start];
	let escaped = false;
	let dynamicTemplate = false;
	for (let i = start + 1; i < source.length; i++) {
		const char = source[i];
		const next = source[i + 1];
		if (escaped) {
			escaped = false;
			continue;
		}
		if (char === '\\') {
			escaped = true;
			continue;
		}
		if (quote === '`' && char === '$' && next === '{') dynamicTemplate = true;
		if (char !== quote) continue;

		const literal = source.slice(start, i + 1);
		if (dynamicTemplate) return { end: i + 1, dynamic: true };
		try {
			return { end: i + 1, value: vm.runInNewContext(literal, Object.create(null), { timeout: 50 }) };
		}
		catch (e) {
			return { end: i + 1, invalid: true };
		}
	}
	return { end: source.length, invalid: true };
}

function topLevelTokens(source, accepted) {
	const tokens = [];
	let depth = 0;
	let quote = null;
	let escaped = false;
	let lineComment = false;
	let blockComment = false;
	for (let i = 0; i < source.length; i++) {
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
			depth--;
			continue;
		}
		if (depth === 0 && accepted.has(char)) tokens.push({ char, index: i });
	}
	return tokens;
}

function stripOuterParentheses(expression) {
	let value = expression.trim();
	while (value.startsWith('(') && value.endsWith(')')) {
		let depth = 0;
		let closesAtEnd = false;
		for (let i = 0; i < value.length; i++) {
			if (value[i] === '(') depth++;
			else if (value[i] === ')' && --depth === 0) {
				closesAtEnd = i === value.length - 1;
				break;
			}
		}
		if (!closesAtEnd) break;
		value = value.slice(1, -1).trim();
	}
	return value;
}

function splitTopLevel(source, separator) {
	const indexes = topLevelTokens(source, new Set([separator])).map(token => token.index);
	const parts = [];
	let start = 0;
	for (const index of indexes) {
		parts.push(source.slice(start, index));
		start = index + 1;
	}
	parts.push(source.slice(start));
	return parts;
}

function extractStaticStrings(expression) {
	const value = stripOuterParentheses(expression);
	if (!value) return { values: [], dynamic: true };

	if (value[0] === '\'' || value[0] === '"' || value[0] === '`') {
		const literal = readStringLiteral(value, 0);
		if (literal.end === value.length && typeof literal.value === 'string') {
			return { values: literal.value ? [literal.value] : [], dynamic: false };
		}
		return { values: [], dynamic: true };
	}

	if (value.startsWith('[') && value.endsWith(']')) {
		const results = splitTopLevel(value.slice(1, -1), ',').map(extractStaticStrings);
		return {
			values: results.flatMap(result => result.values),
			dynamic: results.some(result => result.dynamic)
		};
	}

	const conditionalTokens = topLevelTokens(value, new Set(['?', ':']));
	const question = conditionalTokens.findIndex(token => token.char === '?' && value[token.index + 1] !== '.');
	if (question >= 0) {
		let nested = 0;
		for (let i = question + 1; i < conditionalTokens.length; i++) {
			if (conditionalTokens[i].char === '?') nested++;
			else if (nested > 0) nested--;
			else {
				const whenTrue = extractStaticStrings(value.slice(conditionalTokens[question].index + 1, conditionalTokens[i].index));
				const whenFalse = extractStaticStrings(value.slice(conditionalTokens[i].index + 1));
				return {
					values: [...whenTrue.values, ...whenFalse.values],
					dynamic: whenTrue.dynamic || whenFalse.dynamic
				};
			}
		}
	}

	return { values: [], dynamic: true };
}

function analyzeUsage(root = runtimeRoot) {
	const keys = new Map();
	const unresolved = [];
	let callCount = 0;
	for (const filePath of listJavaScriptFiles(root)) {
		const relativePath = path.relative(root, filePath).replace(/\\/g, '/');
		const source = fs.readFileSync(filePath, 'utf8');
		for (const spec of callSpecs) {
			if (spec.files && !spec.files.has(relativePath)) continue;
			for (const call of findCallArguments(source, spec.marker)) {
				callCount++;
				const expression = call.args[0] || '';
				const extracted = extractStaticStrings(expression);
				const location = `${relativePath}:${lineNumberAt(source, call.index)}`;
				for (const key of extracted.values) {
					if (!keys.has(key)) keys.set(key, []);
					keys.get(key).push({ location, marker: spec.name });
				}
				if (extracted.dynamic || extracted.values.length === 0) {
					unresolved.push({ expression, location, marker: spec.name });
				}
			}
		}
	}
	return { callCount, keys, unresolved };
}

function dynamicUsageGroups(unresolved) {
	const groups = new Map();
	for (const call of unresolved) {
		const file = call.location.replace(/:\d+$/, '');
		const id = `${file}|${call.marker}`;
		if (!groups.has(id)) groups.set(id, []);
		groups.get(id).push(call.expression);
	}
	return [...groups.entries()].sort(([left], [right]) => left.localeCompare(right)).map(([id, expressions]) => ({
		id,
		count: expressions.length,
		fingerprint: crypto.createHash('sha256').update(expressions.sort().join('\n---\n')).digest('hex')
	}));
}

function validateDynamicUsageAllowlist(unresolved) {
	const expected = JSON.parse(fs.readFileSync(dynamicAllowlistPath, 'utf8'));
	const actual = dynamicUsageGroups(unresolved);
	if (JSON.stringify(actual) !== JSON.stringify(expected)) {
		throw new Error(
			'Unresolved dynamic i18n calls differ from tools/i18n-dynamic-allowlist.json. ' +
			'Review the changed calls and update the allowlist only when runtime coverage remains intentional.'
		);
	}
}

function findDuplicateKeysInSource(source) {
	const counts = new Map();
	for (const line of source.split(/\r?\n/)) {
		const match = line.match(/^\s*("(?:\\.|[^"\\])*")\s*:/);
		if (!match) continue;
		const key = JSON.parse(match[1]);
		counts.set(key, (counts.get(key) || 0) + 1);
	}
	return [...counts.entries()].filter(([, count]) => count > 1).map(([key]) => key).sort();
}

function findDuplicateCatalogKeys(filePath) {
	return findDuplicateKeysInSource(fs.readFileSync(filePath, 'utf8'));
}

module.exports = {
	analyzeUsage,
	dynamicUsageGroups,
	extractStaticStrings,
	findCallArguments,
	findDuplicateCatalogKeys,
	findDuplicateKeysInSource,
	listJavaScriptFiles,
	runtimeRoot,
	validateDynamicUsageAllowlist
};

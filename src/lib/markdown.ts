import { marked, type Token } from 'marked';

marked.setOptions({ gfm: true, breaks: false });

export function renderMarkdown(content: string): string {
	return marked.parse(content) as string;
}

function plainText(tokens: Token[]): string {
	return tokens
		.map((token) => {
			if (token.type === 'image' || token.type === 'html') return '';
			if (token.type === 'br') return ' ';
			if ('tokens' in token && token.tokens) return plainText(token.tokens);
			return 'text' in token ? token.text : '';
		})
		.join('');
}

/**
 * The first real paragraph of a markdown document as plain text, for previews.
 * Skips headings, quotes, lists, code and image-only paragraphs. Empty string
 * if there isn't one.
 */
export function firstParagraph(content: string): string {
	for (const token of marked.lexer(content)) {
		if (token.type !== 'paragraph') continue;
		const text = plainText(token.tokens ?? []).replace(/\s+/g, ' ').trim();
		if (text) return text;
	}
	return '';
}

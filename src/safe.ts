/** Languages whose code blocks SiYuan draws by running what is in them. */
const DRAWN = /^(\s*(?:`{3,}|~{3,})\s*)(echarts|mindmap|html|abc|graphviz|flowchart|plantuml|mermaid)\b/i;

/**
 * Text from the web must not run. SiYuan runs scripts in HTML blocks, SQL in embed blocks and
 * attribute lists, so these are left readable and inactive. Code blocks keep their text.
 */
export function makeInactive(markdown: string): string {
	let fence = '';
	return markdown
		.split('\n')
		.map((line) => {
			const mark = line.trim().match(/^(`{3,}|~{3,})/)?.[1];
			if (fence) {
				if (mark && mark[0] === fence[0] && mark.length >= fence.length && line.trim() === mark) fence = '';
				return line;
			}
			if (mark) {
				fence = mark;
				return line.replace(DRAWN, '$1text');
			}
			return line
				.replace(/<(?=[a-z/!?])/gi, '&lt;')
				.replace(/\{\{/g, '{ {')
				.replace(/\{:/g, '{ :')
				.replace(/\]\(\s*(?:javascript|data|vbscript):/gi, '](about:blank#');
		})
		.join('\n');
}

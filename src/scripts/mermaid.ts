const blocks = Array.from(
	document.querySelectorAll<HTMLElement>("pre > code.language-mermaid"),
);

async function renderDiagrams() {
	const containers = blocks.map((code) => {
		const pre = code.parentElement as HTMLElement;
		const figure = document.createElement("figure");
		figure.className = "diagram";
		figure.dataset.source = code.textContent ?? "";
		figure.textContent = figure.dataset.source;
		pre.replaceWith(figure);
		return figure;
	});

	const { default: mermaid } = await import("mermaid");
	const scheme = window.matchMedia("(prefers-color-scheme: dark)");

	const render = async () => {
		const css = getComputedStyle(document.documentElement);
		const token = (name: string) => css.getPropertyValue(name).trim();
		mermaid.initialize({
			startOnLoad: false,
			securityLevel: "strict",
			theme: "base",
			fontFamily: getComputedStyle(document.body).fontFamily,
			themeVariables: {
				darkMode: scheme.matches,
				background: token("--bg"),
				fontSize: "15px",
				primaryColor: token("--code-bg"),
				primaryTextColor: token("--fg"),
				primaryBorderColor: token("--accent"),
				secondaryColor: token("--bg"),
				tertiaryColor: token("--bg"),
				lineColor: token("--muted"),
				textColor: token("--fg"),
				mainBkg: token("--code-bg"),
				nodeBorder: token("--accent"),
				clusterBkg: token("--bg"),
				clusterBorder: token("--border"),
				edgeLabelBackground: token("--bg"),
				noteBkgColor: token("--code-bg"),
				noteBorderColor: token("--border"),
				noteTextColor: token("--fg"),
				actorBkg: token("--code-bg"),
				actorBorder: token("--accent"),
				actorTextColor: token("--fg"),
				signalColor: token("--muted"),
				signalTextColor: token("--fg"),
			},
		});
		for (const figure of containers) {
			figure.removeAttribute("data-processed");
			figure.textContent = figure.dataset.source ?? "";
			figure.classList.add("mermaid");
		}
		await mermaid.run({ nodes: containers });
	};

	await render();
	scheme.addEventListener("change", render);
}

if (blocks.length > 0) {
	renderDiagrams();
}

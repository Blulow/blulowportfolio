import { marked } from "https://cdn.jsdelivr.net/npm/marked/lib/marked.esm.js";

class Blog extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: "open" });
        this.shadowRoot.innerHTML = `
            <style>
                :host {
                    --x-blog-bg-col: unset;
                    --x-blog-width: unset;
                    --x-title-font-size: unset;
                    --x-title-padding-top: unset;
                    --x-title-padding-right: unset;
                    --x-title-padding-bottom: unset;
                    --x-title-padding-left: unset;
                    --x-content-font-size: unset;
                    --x-content-padding-top: unset;
                    --x-content-padding-right: unset;
                    --x-content-padding-bottom: unset;
                    --x-content-padding-left: unset;
                    --x-content-hl-text-col: unset;
                    --x-a-color: unset;

                    display: flex;
                    justify-content: center;
                }

                .container {
                    background-color: var(--x-blog-bg-col);
                    width: var(--x-blog-width);
                }

                .title {
                    margin: 0;
                    font-size: var(--x-title-font-size);
                    text-align: center;
                    padding: var(--x-title-padding-top) var(--x-title-padding-right) var(--x-title-padding-bottom) var(--x-title-padding-left);
                }
                
                .content {
                    font-size: var(--x-content-font-size);
                    padding: var(--x-content-padding-top) var(--x-content-padding-right) var(--x-content-padding-bottom) var(--x-content-padding-left);
                }

                .content a {
                    color: var(--x-a-color);
                }

                blockquote {
                    background-color: #00000039;
                    padding: 0.1rem 3rem;
                    border-left: 0.5rem solid #00000088;
                }

                code {
                    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
                    font-size: 0.9em;
                    background-color: #2d2d2dad;
                    color: #ffdf3e;
                    padding: 0.2em 0.4em;
                    border-radius: 4px;
                }

                pre {
                    background-color: #2d2d2d;
                    color: #ffffff;
                    padding: 1rem 1.25rem;
                    border-radius: 8px;
                    overflow-x: auto;
                    margin: 1.5rem 0;
                }

                pre code {
                    background-color: transparent;
                    color: inherit;
                    padding: 0;
                    font-size: 0.875rem;
                    border-radius: 0;
                }

                .hl-text {
                    color: var(--x-content-hl-text-col);
                }
            </style>
            <div class="container">
                <h1 class="title"></h1>
                <div class="content"></div>
            </div>
        `;
    }

    static get observedAttributes() {
        return ["x-title", "x-content"];
    }

    attributeChangedCallback(name, oldValue, newValue) {
        const title = this.shadowRoot.querySelector(".title");
        const content = this.shadowRoot.querySelector(".content");
        switch (name) {
            case "x-title":
                title.textContent = newValue;
                break;
            case "x-content":
                if (!newValue) throw new Error("The attribute x-content is empty.");

                const f = new URL(".", import.meta.url).href;
                const p = new URL("../../../../", f).href;

                fetch(newValue)
                    .then(res => res.text())
                    .then(text => {
                        const t = marked.parse(text);
                        
                        const t2 = t.replace(/(\b(?:href|src)\s*=\s*["'])(\.{1,2}\/|\/)([^"']*)(["'])/gi,
                            (_, start, relative, path, end) =>
                            `${start}${p}${path}${end}`
                        );

                        content.innerHTML = t2;
                    })
                    .catch(err => {
                        content.innerHTML = "Error loading content.";
                        console.error(err);
                    });
                    
                break;
        }
    }
}

customElements.define("x-blog", Blog);
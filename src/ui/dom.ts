/** Pár soros DOM-segédek, hogy a panelek olvashatók maradjanak. */

type Props = {
  cls?: string;
  txt?: string;
  html?: string;
  attr?: Record<string, string>;
  on?: Partial<Record<keyof HTMLElementEventMap, (e: Event) => void>>;
  style?: Partial<CSSStyleDeclaration>;
};

export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Props = {},
  children: Array<Node | string | null | undefined> = [],
): HTMLElementTagNameMap[K] {
  const n = document.createElement(tag);
  if (props.cls) n.className = props.cls;
  if (props.txt !== undefined) n.textContent = props.txt;
  if (props.html !== undefined) n.innerHTML = props.html;
  if (props.attr) for (const [k, v] of Object.entries(props.attr)) n.setAttribute(k, v);
  if (props.on)
    for (const [k, v] of Object.entries(props.on))
      n.addEventListener(k, v as EventListener);
  if (props.style) Object.assign(n.style, props.style);
  for (const ch of children) {
    if (ch === null || ch === undefined) continue;
    n.append(typeof ch === 'string' ? document.createTextNode(ch) : ch);
  }
  return n;
}

export function urit(n: Element): void {
  while (n.firstChild) n.removeChild(n.firstChild);
}

export function overlay(): HTMLElement {
  return document.getElementById('overlay')!;
}

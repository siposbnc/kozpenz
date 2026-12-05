/** A panelek közös szerződése. */

export interface PanelPelda {
  node: HTMLElement;
  /** minden képkockában hívjuk – csak apró szövegfrissítés legyen benne */
  frissit(): void;
}

export interface PanelDef {
  id: string;
  nev: string;
  /** piros buborék a fülön (pl. megvehető elemek száma) */
  jelzes?: () => number;
  keszit(): PanelPelda;
}

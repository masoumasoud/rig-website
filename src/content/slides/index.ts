/**
 * Stock pictures for the home page slider, used until the workshop's own photos exist.
 * They are NOT photos of this workshop, so each one is labelled and credited on the slide.
 * A photo chosen for a service in the panel replaces the stock picture of that service.
 */
import type { StaticImageData } from "next/image";
import hero from "./hero.jpg";
import milling from "./cnc-milling.jpg";
import turning from "./cnc-turning.jpg";
import wireEdm from "./wire-edm.jpg";
import specialMachines from "./special-machines.jpg";
import measure from "./measure.jpg";

export type StockPhoto = {
  image: StaticImageData;
  /** CSS object-position: the part of the picture that must survive cropping. */
  focus: string;
  author: string;
  license: string;
  source: string;
};

const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replaceAll(" ", "_"))}`;

export const stockPhotos = {
  hero: { image: hero, focus: "50% 25%", author: "U.S. Air Force", license: "Public domain", source: commons("B1 machining.jpg") },
  "cnc-milling": {
    image: milling,
    focus: "50% 8%",
    author: "NASA",
    license: "Public domain",
    source: commons("Machining NICER’s Patches (SVS14610 - NICER MachineShop-09).jpg"),
  },
  "cnc-turning": {
    image: turning,
    focus: "50% 8%",
    author: "U.S. Air Force",
    license: "Public domain",
    source: commons("A metals technology journeyman from the 379th Expeditionary Aircraft Maintenance Squadron 130326-F-YT824-023.JPG"),
  },
  "wire-edm": { image: wireEdm, focus: "50% 45%", author: "Ricard1990", license: "CC BY-SA 3.0", source: commons("Electroerosiofinal.JPG") },
  "special-machines": {
    image: specialMachines,
    focus: "50% 55%",
    author: "U.S. Air National Guard",
    license: "Public domain",
    source: commons("121 ARW practices welding at Lajes Field (9870983).jpg"),
  },
  measure: { image: measure, focus: "50% 30%", author: "Andrew Napier", license: "CC BY 2.0", source: commons("Battery Eliminator Circuit Board (4177521753).jpg") },
} satisfies Record<string, StockPhoto>;

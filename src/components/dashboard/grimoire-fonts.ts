import { Cormorant_Garamond, EB_Garamond } from "next/font/google";

// Polices propres au grimoire : un objet "livre" à l'intérieur de l'appli,
// avec sa propre typographie (titres et lettrines en Cormorant, texte courant
// en EB Garamond, très lisible en corps 17-18 px). Chargées seulement sur les
// pages qui affichent un grimoire.

export const grimoireDisplay = Cormorant_Garamond({
  variable: "--font-grimoire-display",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

export const grimoireBody = EB_Garamond({
  variable: "--font-grimoire-body",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  display: "swap",
});

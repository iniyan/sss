/**
 * Facts the client still has to confirm (PRD §13). Edit here; both pages read them.
 * Anything left as TBC shows "to be confirmed" on the page. Both pages need a
 * legal review before launch (PRD §11).
 */
export const LEGAL = {
  organiser: "Aspire Ubuntu Films",
  /** Email / WhatsApp for deletion requests and questions (PRD §13.6). */
  contact: { en: "TBC", ta: "TBC" },
  /** Prize (PRD §13.1). */
  prize: {
    en: "A personal invitation to a special screening or event with the team. Details to be confirmed.",
    ta: "படக்குழுவுடன் ஒரு சிறப்புக் காட்சி அல்லது நிகழ்ச்சிக்கு நேரடி அழைப்பு. விவரங்கள் விரைவில்.",
  },
  winners: { en: "TBC", ta: "TBC" },
  /** Campaign dates (PRD §13.3). The site's "Last date" line uses NEXT_PUBLIC_DEADLINE. */
  entriesClose: { en: "TBC", ta: "TBC" },
  winnersAnnounced: { en: "TBC", ta: "TBC" },
  retentionMonths: 6,
  updated: "10 December 2026",
};

export function tbc(v: string, lang: "ta" | "en"): string {
  return v === "TBC" ? (lang === "ta" ? "உறுதிசெய்யப்பட வேண்டும்" : "to be confirmed") : v;
}

/**
 * Dialogue cards from Sathuranga Vettai (2014), shown in the "What Gandhi Babu says…"
 * strip. Add, remove or reorder entries here; no component changes needed.
 *
 * - `ta` / `en`: the line (used as the card's caption when there is no image, and as
 *   alt text when there is one, since the image already shows the words).
 * - `image`: optional, under /public. Give `width` and `height` (pixels) with it.
 */
export interface Dialogue {
  ta: string;
  en: string;
  image?: string;
  width?: number;
  height?: number;
}

export const dialogues: Dialogue[] = [
  {
    ta: "ஒருத்தன ஏமாத்தணும்னா அவன்கிட்ட கருணைய எதிர்பார்க்கக் கூடாது. அவன் ஆசைய தூண்டணும்.",
    en: "If you want to con someone, don't expect mercy from him. Stoke his greed.",
    image: "/images/dialogue-1.webp",
    width: 1080,
    height: 1080,
  },
  {
    ta: "நான் யாரையும் ஏமாத்தலை, ஏமாறத் தயாரா இருந்தவங்களுக்கு ஒரு வாய்ப்பு தந்தேன்.",
    en: "I didn't con anyone. I just gave a chance to people who were ready to be conned.",
    image: "/images/dialogue-2.webp",
    width: 1080,
    height: 1080,
  },
  {
    ta: "இந்த உலகத்துலயே ரொம்ப ஈசியான வேலை தப்பான வழில பணம் சம்பாதிப்பதுதான்.",
    en: "The easiest job in the world is making money the wrong way.",
    image: "/images/dialogue-3.webp",
    width: 810,
    height: 1080,
  },
  {
    ta: "நாம உழைச்சா பணக்காரன் ஆக முடியாது... மத்தவங்க உழைப்ப எடுத்துக்கிட்டா தான் பணக்காரன் ஆக முடியும்.",
    en: "You can't get rich from your own work... only by taking other people's.",
    image: "/images/dialogue-4.webp",
    width: 987,
    height: 1080,
  },
  {
    ta: "பணம் இருந்தா என்ன வேணும்னாலும் பண்ணலாம்னா, அந்தப் பணத்தைச் சம்பாதிக்க நான் ஏன் என்ன வேணும்னாலும் பண்ணக் கூடாது? பணம் தான் என் மொழி... பணம் தான் என் ஜாதி... பணம் தான் என் மதம்...",
    en: "If money lets you do anything, why shouldn't I do anything to earn it? Money is my language... money is my caste... money is my religion...",
    image: "/images/dialogue-5.webp",
    width: 987,
    height: 1080,
  },
  {
    ta: "வெள்ளை வேட்டி, வெள்ளை சட்ட போட்டா ஒருத்தனை ஏமாத்துற தைரியம் எங்க இருந்து வருதுன்னே தெரியலை.",
    en: "Put on a white veshti and a white shirt, and somehow the nerve to con a man just comes.",
    image: "/images/dialogue-6.webp",
    width: 1080,
    height: 720,
  },
  {
    ta: "நான் யாரையும் ஏமாத்தலை, ஏமாறத் தயாரா இருந்தவங்களுக்கு ஒரு வாய்ப்பு தந்தேன்.",
    en: "I didn't con anyone. I just gave a chance to people who were ready to be conned.",
    image: "/images/dialogue-7.webp",
    width: 1080,
    height: 843,
  },
];

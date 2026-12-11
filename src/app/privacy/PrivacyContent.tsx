"use client";

import { LegalPage } from "@/components/LegalPage";
import { useLang } from "@/components/LangProvider";
import { LEGAL, tbc } from "@/lib/legal";

export function PrivacyContent() {
  const { lang } = useLang();
  const contact = tbc(LEGAL.contact[lang], lang);
  const m = LEGAL.retentionMonths;
  return (
    <LegalPage
      content={{
        en: {
          title: "Privacy",
          intro: `Short and plain: what we collect on shareyourscamstory.com, why, and how to ask us to delete it. ${LEGAL.organiser} is responsible for this data under India's Digital Personal Data Protection Act, 2023.`,
          sections: [
            { h: "What we collect", p: ["Your story (written, or a voice recording), and the scam type if you pick one.", "Your mobile number, unless you send your story without your name. Only if you choose to give them: your name, town and age range.", "Your two consent choices, the site language, how you found us (for example an Instagram link), and a short device description such as “Android Chrome”. We do not store your IP address; we keep a one-way scrambled form of it for one hour to stop spam."] },
            { h: "Why", p: ["To read your story, consider it for the prize, and call you if you win.", "If you ticked the promotions box: to use your story, without your name, in the film's promotions.", "To count stories and see which posts bring people here."] },
            { h: "Who sees it", p: [`A small named team at ${LEGAL.organiser}. Stories are kept in a private Google Sheet and voice notes in a private Google Drive folder, never public. Voice notes are sent to Groq, a speech-to-text service, to make a written transcript. Cloudflare Turnstile checks that you are human, and Vercel hosts the site.`, "To count visits, the site uses Vercel Analytics and Google Analytics (through Google Tag Manager), which may set cookies. They see pages visited, not what you write or record.", "Nothing is published automatically. Before anything is used publicly, we remove names of other people and businesses."] },
            { h: "How long we keep it", p: [`We delete voice recordings and personal details (name, number, town) ${m} months after the campaign ends, unless you allowed promotional use.`] },
            { h: "Your rights", p: [`You can ask to see, correct or delete your story and details at any time. Write to ${contact} with your story ID (it looks like SSS-7K2Q), or the mobile number you gave.`] },
            { h: "Stay safe", p: ["Please don't put OTPs, passwords or account numbers in your story. If you type a card or account number, we hide all but the last 4 digits before saving. If you lost money just now, call 1930 or report at cybercrime.gov.in."] },
          ],
          updated: `Last updated: ${LEGAL.updated}`,
        },
        ta: {
          title: "தனியுரிமை",
          intro: `சுருக்கமாக: shareyourscamstory.com-ல் என்ன சேகரிக்கிறோம், ஏன், அதை நீக்கச் சொல்வது எப்படி. இந்தியாவின் டிஜிட்டல் தனிநபர் தரவுப் பாதுகாப்புச் சட்டம் 2023-இன் கீழ் இந்தத் தரவுக்கு ${LEGAL.organiser} பொறுப்பு.`,
          sections: [
            { h: "என்ன சேகரிக்கிறோம்", p: ["உங்க கதை (எழுத்து அல்லது குரல் பதிவு), நீங்க தேர்ந்தெடுத்தால் மோசடி வகை.", "பெயர் இல்லாமல் அனுப்பினால் தவிர, உங்க மொபைல் எண். நீங்க கொடுத்தால் மட்டும்: பெயர், ஊர், வயது வரம்பு.", "உங்க இரண்டு ஒப்புதல் தேர்வுகள், தள மொழி, எங்களை எப்படிக் கண்டீங்க (எ.கா. Instagram லிங்க்), “Android Chrome” போன்ற சுருக்கமான சாதன விவரம். உங்க IP முகவரியைச் சேமிப்பதில்லை; ஸ்பாமைத் தடுக்க அதன் மாற்ற முடியாத குறியீட்டை ஒரு மணி நேரம் மட்டும் வைத்திருப்போம்."] },
            { h: "ஏன்", p: ["உங்க கதையைப் படிக்க, பரிசுக்குப் பரிசீலிக்க, வென்றால் உங்களை அழைக்க.", "விளம்பர அனுமதி கொடுத்திருந்தால்: உங்க பெயர் இல்லாமல் படத்தின் விளம்பரங்களில் பயன்படுத்த.", "கதைகளை எண்ணவும், எந்தப் பதிவுகள் மக்களை இங்கே கொண்டு வருகின்றன என்று பார்க்கவும்."] },
            { h: "யார் பார்ப்பாங்க", p: [`${LEGAL.organiser}-இன் பெயர் குறிப்பிட்ட ஒரு சிறிய குழு மட்டும். கதைகள் தனிப்பட்ட Google Sheet-லும், குரல் பதிவுகள் தனிப்பட்ட Google Drive கோப்புறையிலும் இருக்கும்; பொதுவில் இல்லை. எழுத்து வடிவம் பெற, குரல் பதிவுகள் Groq என்ற speech-to-text சேவைக்கு அனுப்பப்படும். நீங்க மனிதர் என்று Cloudflare Turnstile சரிபார்க்கும்; தளத்தை Vercel இயக்குகிறது.`, "வருகைகளைக் கணக்கிட, Vercel Analytics, Google Analytics (Google Tag Manager வழியாக) பயன்படுத்துகிறோம்; இவை cookies வைக்கலாம். நீங்க பார்த்த பக்கங்கள் மட்டுமே இவற்றுக்குத் தெரியும்; நீங்க எழுதுவதோ பதிவு செய்வதோ அல்ல.", "எதுவும் தானாக வெளியிடப்படாது. பொதுவில் பயன்படுத்தும் முன், மற்றவர்களின், நிறுவனங்களின் பெயர்களை நீக்குவோம்."] },
            { h: "எவ்வளவு காலம் வைத்திருப்போம்", p: [`முயற்சி முடிந்து ${m} மாதங்களில் குரல் பதிவுகளையும் தனிப்பட்ட விவரங்களையும் (பெயர், எண், ஊர்) நீக்குவோம், நீங்க விளம்பர அனுமதி கொடுத்திருந்தால் தவிர.`] },
            { h: "உங்க உரிமைகள்", p: [`உங்க கதையையும் விவரங்களையும் எப்போது வேண்டுமானாலும் பார்க்க, திருத்த, நீக்கக் கேட்கலாம். உங்க கதை எண்ணுடன் (SSS-7K2Q போல) அல்லது கொடுத்த மொபைல் எண்ணுடன் ${contact} என்ற முகவரிக்கு எழுதுங்க.`] },
            { h: "பாதுகாப்பா இருங்க", p: ["கதையில் OTP, பாஸ்வேர்டு, அக்கவுண்ட் நம்பர் எழுதாதீங்க. கார்டு அல்லது அக்கவுண்ட் நம்பர் எழுதினால், சேமிக்கும் முன் கடைசி 4 இலக்கங்கள் தவிர மற்றவற்றை மறைப்போம். இப்போதுதான் பணம் இழந்தீங்கன்னா, 1930-க்கு அழையுங்க அல்லது cybercrime.gov.in-ல் புகார் செய்யுங்க."] },
          ],
          updated: `கடைசியாகப் புதுப்பித்தது: ${LEGAL.updated}`,
        },
      }}
    />
  );
}

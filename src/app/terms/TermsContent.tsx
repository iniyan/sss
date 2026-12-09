"use client";

import { LegalPage } from "@/components/LegalPage";
import { useLang } from "@/components/LangProvider";
import { LEGAL, tbc } from "@/lib/legal";

export function TermsContent() {
  const { lang } = useLang();
  const t = (v: { en: string; ta: string }) => tbc(v[lang], lang);
  return (
    <LegalPage
      content={{
        en: {
          title: "Prize terms",
          intro: `These terms cover the #SSS (Share Your Scam Story) campaign run by ${LEGAL.organiser} for the Sathuranga Vettai sequel.`,
          sections: [
            { h: "The prize", p: [LEGAL.prize.en, "The prize has no cash value and cannot be exchanged. Travel and stay are not included unless we say so when we contact you."] },
            { h: "Who can take part", p: ["Anyone can share a story. To be considered for the prize you must give a mobile number we can reach, and the story must be your own real experience."] },
            { h: "How winners are chosen", p: [`The ${LEGAL.organiser} team reads every story and picks the most interesting ones. This is an editorial choice, not a lucky draw or a lottery, and there is no fee to enter.`, `Number of winners: ${t(LEGAL.winners)}.`] },
            { h: "Dates", p: [`Last date for entries: ${t(LEGAL.entriesClose)}.`, `Winners will be contacted by: ${t(LEGAL.winnersAnnounced)}.`, "We only call winners. We will never ask you for money, an OTP, a PIN or bank details. Anyone who does is not us."] },
            { h: "Your story", p: ["You keep the rights to your story. By sending it you let us read it and contact you if you gave a number. If you also ticked the promotions box, we may use your story without your name in the film's promotions. We remove names of other people and businesses before anything is published."] },
            { h: "Changes", p: [`${LEGAL.organiser} may change the event, date or venue for reasons outside its control, and will tell winners directly.`] },
          ],
          updated: `Last updated: ${LEGAL.updated}`,
        },
        ta: {
          title: "பரிசு விதிமுறைகள்",
          intro: `இந்த விதிமுறைகள், சதுரங்க வேட்டை அடுத்த பாகத்துக்காக ${LEGAL.organiser} நடத்தும் #SSS (Share Your Scam Story) முயற்சிக்கானவை.`,
          sections: [
            { h: "பரிசு", p: [LEGAL.prize.ta, "பரிசுக்கு பண மதிப்பு இல்லை; மாற்றித் தர இயலாது. உங்களைத் தொடர்பு கொள்ளும்போது சொல்லாவிட்டால், பயணம், தங்குமிடம் சேர்க்கப்படவில்லை."] },
            { h: "யார் பங்கேற்கலாம்", p: ["யார் வேண்டுமானாலும் கதை சொல்லலாம். பரிசுக்குத் தகுதி பெற, தொடர்பு கொள்ளக்கூடிய மொபைல் எண் கொடுக்க வேண்டும்; கதை உங்க சொந்த உண்மை அனுபவமாக இருக்க வேண்டும்."] },
            { h: "வெற்றியாளர் தேர்வு", p: [`${LEGAL.organiser} குழு ஒவ்வொரு கதையையும் படித்து, மிகச் சுவாரஸ்யமானவற்றைத் தேர்வு செய்யும். இது குலுக்கல் அல்லது லாட்டரி அல்ல; பங்கேற்கக் கட்டணம் இல்லை.`, `வெற்றியாளர்கள் எண்ணிக்கை: ${t(LEGAL.winners)}.`] },
            { h: "தேதிகள்", p: [`கதைகளுக்குக் கடைசி நாள்: ${t(LEGAL.entriesClose)}.`, `வெற்றியாளர்களைத் தொடர்பு கொள்ளும் நாள்: ${t(LEGAL.winnersAnnounced)}.`, "வெற்றியாளர்களை மட்டுமே அழைப்போம். பணம், OTP, PIN, வங்கி விவரம் எதையும் கேட்க மாட்டோம். கேட்டால், அது நாங்கள் அல்ல."] },
            { h: "உங்க கதை", p: ["உங்க கதையின் உரிமை உங்களிடமே. அனுப்புவதன் மூலம், நாங்கள் அதைப் படிக்கவும், நீங்க எண் கொடுத்திருந்தால் தொடர்பு கொள்ளவும் அனுமதிக்கிறீங்க. விளம்பர அனுமதியும் கொடுத்திருந்தால், உங்க பெயர் இல்லாமல் படத்தின் விளம்பரங்களில் பயன்படுத்தலாம். வெளியிடும் முன் மற்றவர்களின், நிறுவனங்களின் பெயர்களை நீக்குவோம்."] },
            { h: "மாற்றங்கள்", p: [`கட்டுப்பாட்டுக்கு அப்பாற்பட்ட காரணங்களால் நிகழ்ச்சி, தேதி, இடம் மாறலாம்; வெற்றியாளர்களுக்கு நேரடியாகத் தெரிவிப்போம்.`] },
          ],
          updated: `கடைசியாகப் புதுப்பித்தது: ${LEGAL.updated}`,
        },
      }}
    />
  );
}

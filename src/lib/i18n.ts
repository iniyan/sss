/**
 * Every UI string. The `ta` / `en` blocks marked "from design/reference.html" are
 * copied word for word from the approved prototype's `T` object (only `preview`
 * removed). Do not rewrite, shorten or re-translate them. The Tamil site says
 * சம்பவம் (not கதை), except the form heading `shH`, on purpose.
 *
 * The "additions" below each block are strings the prototype didn't have but the
 * real site needs (accessible names, server errors, upload checks). Keep their
 * tone in line with the prototype's.
 */

export type Lang = "ta" | "en";
export const LANGS: Lang[] = ["ta", "en"];
export const DEFAULT_LANG: Lang = "ta";
export const LANG_STORAGE_KEY = "sss-lang";

const en = {
  // ---- from design/reference.html (verbatim) ----
  brandSub:"Share Your Scam Story",
  h1pre:"There's been a",h1name:"Gandhi Babu",h1post:"in your life too!",tiles:[["G","A","N","D","H","I"],["B","A","B","U"]],
  lead:"Share what happened when a Gandhi Babu conned you.",
  prize:"A special prize awaits the most interesting incidents! 🎁",
  ctaRec:"Record it",ctaWrite:"Write it",t1:"No name needed",t2:"Takes 3 minutes",t3:"Tamil or English",
  notscam:"Relax… this is not a scam! 😄",movesK:"gandhi babu's moves",now:"now",
  n1a:"Mail",n1q:"You've won a ₹1 crore lottery!",n1p:"…a mail like this got your hopes up.",
  n2a:"Mail",n2q:"A parcel worth ₹10 lakh is waiting at the airport. Pay ₹1 lakh for clearance.",n2p:"…he sent you a mail like this.",
  n3a:"Incoming call",n3q:"Sir, please tell me your card number and OTP.",n3p:"…he called you like this.",decline:"Decline",accept:"Accept",
  n4a:"Delivery",n4q:"Your order has been delivered!",n4p:"You ordered a phone online, and he sent a brick in the box.",
  seq:"The <b>thematic sequel</b> to Sathuranga Vettai is coming. That's what this contest is for!",
  shH:"Tell us the story of how you were scammed",shP:"Three small steps. You can go back any time.",
  s1:"Incident",s2:"You",s3:"Send",mRec:"By voice",mWrite:"In writing",mUp:"As an attachment",
  pH:"Just tell us:",p1:"What happened?",p2:"How did they approach you?",p3:"Why did you trust them?",p4:"When did you realise?",p5:"What did you do, and how did you fix it?",
  recIdle:"Tap the button and start talking.",recLive:"Recording… take your time.",recPaused:"Paused. Tap the button to continue.",recDone:"Your recording is ready. Have a listen.",recMin:"Say a little more (at least 10 seconds).",recMax:"3 minutes reached. Your recording is saved.",
  pause:"Pause",resume:"Resume",redo:"Re-record",redoQ:"Delete this recording and start again?",
  denH:"We couldn't use your microphone.",denP:"Tap the 🔒 in your browser's address bar and allow Microphone. Or write it down, or send a WhatsApp voice note as a file.",
  storyPh:"Write what happened here… in Tamil or English, however you like.",nudgeShort:"Could you tell us a little more?",nudgeOk:"Looks good ✓",
  upB:"Choose a voice note",upS:"WhatsApp voice notes (.opus), .m4a, .mp3 · up to 4 MB",upBig:"That file is over 4 MB. Please send a shorter one.",
  warn:"Don't include OTPs, passwords or bank account numbers.",next:"Next",back:"Back",
  e1:"Record or write what happened first (at least 30 characters).",
  anonB:"Send without my name",anonS:"Your name won't be shown anywhere.",nm:"Name",opt:"(optional)",ph:"Mobile number",phH:"We'll only call you if you win.",pl:"Town / city",plPh:"e.g. Madurai",age:"Age",
  e2:"Please enter a 10-digit mobile number.",
  typeL:"What kind of scam was it?",c1:"I agree that Aspire Ubuntu Films can read what I share and contact me if I've given my number.",c2:"You may use my incident, without my name, in the film's promotions. (optional)",
  e3:"Please tick the first box to continue.",send:"Send it",sending:"Sending…",
  tyH:"Thank you. We've got your incident.",tyP:"This is your reference number. Keep it safe.",copy:"Copy link",copied:"Link copied",
  safe:"Lost money just now? Call 1930 right away or report at cybercrime.gov.in.",
  waTxt:"I shared how a Gandhi Babu conned me. Share yours! #SSS",
  howH:"How it works",h1t:"Tell us what happened",h1p:"Talk for up to 3 minutes, or write it. Tamil or English.",h2t:"The team reads it",h2p:"The film's team reads every incident carefully. Without your name.",h3t:"Special prize",h3p:"A special prize awaits the most interesting incidents.",
  dlgH:"What Gandhi Babu says…",d1:"[Dialogue 1 from Part 1 — from the client]",d2:"[Dialogue 2 from Part 1]",d3:"[Dialogue 3 from Part 1]",
  faqH:"Questions",q1:"Will my name be shown?",a1:"No. You can send without a name. Even if you give one, we won't show it without your permission.",
  q2:"How are winners chosen?",a2:"The team reads every incident and picks the most interesting ones. It isn't a lucky draw.",
  q3:"Which language can I use?",a3:"Tamil, English, or a mix of both. Whatever is comfortable.",
  q4:"Is this site genuine?",a4:"Relax… this is not a scam! It's Aspire Ubuntu Films' official contest. We will never ask for an OTP, money or bank details.",
  sos1:"Lost money? Call",sos2:"or report at",terms:"Contest terms",privacy:"Privacy",
  types:["UPI / payment","Bank or OTP call","Lottery / prize","Parcel / customs","Online shopping","Digital arrest / fake police","Job offer","Investment / trading","Loan app","MLM / chit / scheme","Romance / friendship","Other"],
  cues:["What happened?","How did they approach you?","Why did you trust them?","When did you realise?","How did you fix it?"],
  // ---- additions ----
  metaTitle:"Share Your Scam Story · #SSS",
  metaDesc:"There's been a Gandhi Babu in your life too! Share what happened when you were conned. Sathuranga Vettai thematic sequel campaign.",
  skip:"Skip to the form",langLabel:"Language",progress:"Progress",modesLabel:"How do you want to share?",storyLabel:"Your story",
  recStartL:"Start recording",recStopL:"Stop recording",recDoneL:"Recording done",
  recUnsupported:"This browser can't record audio. Write it down, or send a WhatsApp voice note as a file.",
  recError:"We couldn't start the microphone. Try again, or write it down.",
  tryAgain:"Try again",writeInstead:"Write it instead",uploadInstead:"Send a voice note file",
  upLong:"That voice note is longer than 3 minutes. Please send a shorter one.",
  upBad:"We can't use this file. Send a voice note (.opus, .m4a, .mp3, .wav, .webm, .aac).",
  upNoPlay:"This browser can't play it here, but it will send fine.",
  uploading:"Uploading… {p}%",verifying:"Checking you're human…",retry:"Try again",
  errNetwork:"The connection dropped. Tap “Try again”. What you wrote is still here.",
  errSave:"We couldn't save it. Tap “Try again”. What you wrote is still here.",
  errTurnstile:"The security check didn't pass. Tap “Try again”. If it keeps failing, reload the page (your writing is kept).",
  errRate:"Lots of incidents came from this connection in the last hour. Please try again in an hour.",
  errFast:"That was quick! Wait a few seconds, then tap “Try again”.",
  errLarge:"The recording is too large. Record a shorter one, or write it down.",
  errInvalid:"Something needs a fix. Go back through the steps, then send again.",
  dlgFrom:"சதுரங்க வேட்டை (2014)",copyright:"© 2026 Aspire Ubuntu Films Private Limited",home:"Home",termsLinks:"Contest terms · Privacy",
};

export type Dict = typeof en;

const ta: Dict = {
  // ---- from design/reference.html (verbatim) ----
  brandSub:"உங்க சம்பவம் சொல்லுங்க",
  h1pre:"உங்க வாழ்க்கையிலும்\u00a0ஒரு",h1name:"காந்தி பாபு",h1post:"வந்திருப்பார்!",tiles:[["கா","ந்","தி"],["பா","பு"]],
  lead:"உங்களை ஏமாற்றிய அந்த காந்தி பாபுவின் சம்பவத்தை எங்களோடு பகிர்ந்துகொள்ளுங்கள்.",
  prize:"சுவாரஸ்யமான சம்பவங்களுக்கு சிறப்புப் பரிசு காத்திருக்கிறது! 🎁",
  ctaRec:"குரலில் சொல்லுங்க",ctaWrite:"எழுதி அனுப்புங்க",t1:"பெயர் தேவையில்லை",t2:"3 நிமிடம் போதும்",t3:"தமிழ் அல்லது English",
  notscam:"ஏங்க... இது Scam இல்லை! 😄",movesK:"காந்தி பாபுவின் நகர்வுகள்",now:"இப்போது",
  n1a:"மெயில்",n1q:"உங்களுக்கு ஒரு கோடி லாட்டரி விழுந்திருக்கு!",n1p:"…என்று ஒரு மெயில் வந்து ஆசையைத் தூண்டி இருப்பார்.",
  n2a:"மெயில்",n2q:"பத்து லட்சம் மதிப்புள்ள பார்சல் ஏர்போர்ட்டில் காத்திருக்கு. கிளியரன்ஸுக்கு ஒரு லட்சம் கட்டுங்க.",n2p:"…என்று ஒரு மெயில் அனுப்பி இருப்பார்.",
  n3a:"அழைப்பு",n3q:"சார், உங்க கார்டு நம்பரையும் OTP-யையும் சொல்லுங்க.",n3p:"…என்று கால் செய்திருப்பார்.",decline:"நிராகரி",accept:"ஏற்க",
  n4a:"டெலிவரி",n4q:"உங்க ஆர்டர் டெலிவரி ஆயிடுச்சு!",n4p:"ஆன்லைனில் போன் ஆர்டர் பண்ணினால், பெட்டிக்குள் செங்கல் வச்சு அனுப்பி இருப்பார்.",
  seq:"சதுரங்க வேட்டையின் <b>Thematic Sequel</b> வரப்போகுது. அதுக்காகத்தான் இந்தப் போட்டி!",
  shH:"நீங்கள் ஸ்கேம் செய்யப்பட்ட கதையை எங்களிடம் சொல்லுங்கள்",shP:"மூன்று சின்ன படிகள். எப்போ வேணும்னாலும் பின்னால் போகலாம்.",
  s1:"சம்பவம்",s2:"நீங்கள்",s3:"அனுப்பு",mRec:"குரல் வடிவில்",mWrite:"எழுத்து வடிவில்",mUp:"Attachmentஆக",
  pH:"இதையெல்லாம் சொன்னா போதும்:",p1:"என்ன நடந்தது?",p2:"எப்படி அணுகினாங்க?",p3:"ஏன் நம்பினீங்க?",p4:"எப்போ புரிஞ்சது?",p5:"என்ன செஞ்சீங்க, எப்படி சரி பண்ணீங்க?",
  recIdle:"பட்டனைத் தொட்டு பேசத் தொடங்குங்க.",recLive:"பதிவாகிறது… நிதானமா பேசுங்க.",recPaused:"இடைநிறுத்தம். தொடர பட்டனைத் தொடுங்க.",recDone:"பதிவு தயார். கேட்டுப் பாருங்க.",recMin:"இன்னும் கொஞ்சம் பேசுங்க (குறைந்தது 10 வினாடி).",recMax:"3 நிமிடம் ஆயிடுச்சு. பதிவு சேமிக்கப்பட்டது.",
  pause:"இடைநிறுத்து",resume:"தொடர்",redo:"மீண்டும் பதிவு",redoQ:"இந்தப் பதிவை அழித்து மீண்டும் பதிவு செய்யவா?",
  denH:"மைக் அனுமதி கிடைக்கல.",denP:"பிரவுசர் முகவரிப் பட்டியில் உள்ள 🔒 குறியைத் தொட்டு Microphone-ஐ Allow செய்யுங்க. இல்லைன்னா எழுதியோ, வாட்ஸ்அப் வாய்ஸ் நோட்டை ஃபைலாகவோ அனுப்பலாம்.",
  storyPh:"உங்க சம்பவத்தை இங்கே எழுதுங்க… தமிழோ English-ஓ, எப்படி வேணும்னாலும்.",nudgeShort:"இன்னும் கொஞ்சம் சொல்லுங்களேன்?",nudgeOk:"நல்லா இருக்கு ✓",
  upB:"வாய்ஸ் நோட்டைத் தேர்ந்தெடுங்க",upS:"வாட்ஸ்அப் வாய்ஸ் நோட் (.opus), .m4a, .mp3 · 4 MB வரை",upBig:"ஃபைல் 4 MB-க்கு மேல் இருக்கு. சின்னதா அனுப்புங்க.",
  warn:"OTP, பாஸ்வேர்டு, வங்கிக் கணக்கு எண் எதையும் சேர்க்க வேண்டாம்.",next:"அடுத்து",back:"பின்னால்",
  e1:"சம்பவத்தைப் பதிவு செய்யுங்க அல்லது எழுதுங்க (குறைந்தது 30 எழுத்துகள்).",
  anonB:"பெயர் இல்லாமல் அனுப்புறேன்",anonS:"உங்க பெயர் எங்கேயும் காட்டப்படாது.",nm:"பெயர்",opt:"(விருப்பம்)",ph:"மொபைல் எண்",phH:"பரிசுக்குத் தேர்வானால் மட்டுமே அழைப்போம்.",pl:"ஊர்",plPh:"உதா: மதுரை",age:"வயது",
  e2:"மொபைல் எண் 10 இலக்கமாக இருக்க வேண்டும்.",
  typeL:"எந்த மாதிரி மோசடி?",c1:"என் சம்பவத்தை Aspire Ubuntu Films படிக்கவும், நான் எண் கொடுத்திருந்தால் என்னைத் தொடர்பு கொள்ளவும் சம்மதிக்கிறேன்.",c2:"என் பெயர் இல்லாமல், என் சம்பவத்தைப் படத்தின் விளம்பரங்களில் பயன்படுத்தலாம். (விருப்பம்)",
  e3:"தொடர, முதல் சம்மதத்தை டிக் செய்யுங்க.",send:"என் சம்பவத்தை அனுப்பு",sending:"அனுப்புகிறது…",
  tyH:"நன்றி. உங்க சம்பவம் எங்ககிட்ட வந்துடுச்சு.",tyP:"இதுதான் உங்க சம்பவ எண். பத்திரமா வெச்சுக்கோங்க.",copy:"லிங்க் காப்பி",copied:"லிங்க் காப்பி ஆச்சு",
  safe:"இப்போதுதான் பணம் போச்சா? உடனே 1930-க்கு அழையுங்க அல்லது cybercrime.gov.in-ல் புகார் செய்யுங்க.",
  waTxt:"என்னை ஏமாற்றிய காந்தி பாபுவின் சம்பவத்தைச் சொல்லிட்டேன். நீங்களும் சொல்லுங்க! #SSS",
  howH:"எப்படி வேலை செய்யுது?",h1t:"சம்பவத்தைச் சொல்லுங்க",h1p:"3 நிமிடம் வரை பேசுங்க, அல்லது எழுதுங்க. தமிழோ English-ஓ.",h2t:"படக்குழு படிக்கும்",h2p:"ஒவ்வொரு சம்பவத்தையும் படக்குழு கவனமா படிக்கும். பெயர் இல்லாமல்தான்.",h3t:"சிறப்புப் பரிசு",h3p:"சுவாரஸ்யமான சம்பவங்களுக்கு சிறப்புப் பரிசு காத்திருக்கிறது.",
  dlgH:"காந்தி பாபு சொல்றது இது…",d1:"[முதல் பாக வசனம் 1 — படக்குழு அனுப்பும்]",d2:"[முதல் பாக வசனம் 2]",d3:"[முதல் பாக வசனம் 3]",
  faqH:"கேள்விகள்",q1:"என் பெயர் வெளியே வருமா?",a1:"இல்லை. நீங்க பெயர் கொடுக்காம அனுப்பலாம். கொடுத்தாலும், உங்க அனுமதி இல்லாம எங்கேயும் காட்ட மாட்டோம்.",
  q2:"பரிசு எப்படித் தேர்வு செய்யப்படும்?",a2:"படக்குழு எல்லா சம்பவங்களையும் படித்து, சுவாரஸ்யமானவற்றைத் தேர்ந்தெடுக்கும். அதிர்ஷ்டக் குலுக்கல் இல்லை.",
  q3:"எந்த மொழியில் சொல்லலாம்?",a3:"தமிழ், English, அல்லது ரெண்டும் கலந்து. எப்படி வசதியோ அப்படி.",
  q4:"இது உண்மையான தளம்தானா?",a4:"ஏங்க... இது Scam இல்லை! இது Aspire Ubuntu Films-இன் அதிகாரப்பூர்வ போட்டி. நாங்க எப்போதும் OTP, பணம், வங்கி விவரம் கேட்க மாட்டோம்.",
  sos1:"பணம் போச்சா? உடனே அழையுங்க",sos2:"அல்லது புகார் செய்யுங்க:",terms:"போட்டி விதிமுறைகள்",privacy:"தனியுரிமை",
  types:["UPI / பேமெண்ட்","பேங்க் / OTP அழைப்பு","லாட்டரி / பரிசு","பார்சல் / கஸ்டம்ஸ்","ஆன்லைன் ஷாப்பிங்","டிஜிட்டல் அரெஸ்ட் / போலி போலீஸ்","வேலை வாய்ப்பு","முதலீடு / ட்ரேடிங்","லோன் ஆப்","MLM / சீட்டு / திட்டம்","காதல் / நட்பு","மற்றவை"],
  cues:["என்ன நடந்தது?","எப்படி அணுகினாங்க?","ஏன் நம்பினீங்க?","எப்போ புரிஞ்சது?","எப்படி சரி பண்ணீங்க?"],
  // ---- additions ----
  metaTitle:"உங்க சம்பவம் சொல்லுங்க · #SSS",
  metaDesc:"உங்க வாழ்க்கையிலும் ஒரு காந்தி பாபு வந்திருப்பார்! உங்களை ஏமாற்றிய சம்பவத்தைப் பகிருங்கள். Sathuranga Vettai thematic sequel campaign.",
  skip:"படிவத்துக்குச் செல்ல",langLabel:"மொழி",progress:"படிகள்",modesLabel:"எப்படிச் சொல்ல விரும்புறீங்க?",storyLabel:"உங்க சம்பவம்",
  recStartL:"பதிவு செய்யத் தொடங்கு",recStopL:"பதிவை நிறுத்து",recDoneL:"பதிவு முடிந்தது",
  recUnsupported:"இந்த பிரவுசரில் பதிவு செய்ய முடியாது. எழுதியோ, வாட்ஸ்அப் வாய்ஸ் நோட்டை ஃபைலாகவோ அனுப்புங்க.",
  recError:"மைக்கை இயக்க முடியல. மீண்டும் முயற்சி செய்யுங்க, அல்லது எழுதி அனுப்புங்க.",
  tryAgain:"மீண்டும் முயற்சி",writeInstead:"எழுதி அனுப்புங்க",uploadInstead:"வாய்ஸ் நோட் ஃபைல் அனுப்புங்க",
  upLong:"இந்த வாய்ஸ் நோட் 3 நிமிடத்துக்கு மேல் இருக்கு. சின்னதா அனுப்புங்க.",
  upBad:"இந்த ஃபைலைப் பயன்படுத்த முடியாது. வாய்ஸ் நோட் அனுப்புங்க (.opus, .m4a, .mp3, .wav, .webm, .aac).",
  upNoPlay:"இந்த பிரவுசரில் இங்கே கேட்க முடியாது, ஆனா சரியா அனுப்பலாம்.",
  uploading:"அனுப்புகிறது… {p}%",verifying:"நீங்க மனிதர்தானா என்று சரிபார்க்கிறோம்…",retry:"மீண்டும் முயற்சி",
  errNetwork:"இணைப்பு துண்டிச்சுடுச்சு. ‘மீண்டும் முயற்சி’ தட்டுங்க. நீங்க சொன்னது இங்கேயே இருக்கு.",
  errSave:"சேமிக்க முடியல. ‘மீண்டும் முயற்சி’ தட்டுங்க. நீங்க சொன்னது இங்கேயே இருக்கு.",
  errTurnstile:"பாதுகாப்புச் சரிபார்ப்பு முடியல. ‘மீண்டும் முயற்சி’ தட்டுங்க. தொடர்ந்தால் பக்கத்தை reload பண்ணுங்க (எழுதியது சேமிக்கப்பட்டிருக்கு).",
  errRate:"கடந்த ஒரு மணி நேரத்தில் இந்த இணைப்பிலிருந்து நிறைய சம்பவங்கள் வந்திருக்கு. ஒரு மணி நேரம் கழித்து முயற்சி செய்யுங்க.",
  errFast:"ரொம்ப வேகம்! சில வினாடிகள் கழித்து ‘மீண்டும் முயற்சி’ தட்டுங்க.",
  errLarge:"பதிவு ரொம்பப் பெருசு. சின்னதா பதிவு செய்யுங்க, அல்லது எழுதி அனுப்புங்க.",
  errInvalid:"ஏதோ சரிசெய்ய வேண்டியிருக்கு. படிகளைச் சரிபார்த்து மீண்டும் அனுப்புங்க.",
  dlgFrom:"சதுரங்க வேட்டை (2014)",copyright:"© 2026 Aspire Ubuntu Films Private Limited",home:"முகப்பு",termsLinks:"போட்டி விதிமுறைகள் · தனியுரிமை",
};

export const dictionaries: Record<Lang, Dict> = { ta, en };

/**
 * Stable ids for the scam-type chips, in the same order as `types` above.
 * These ids are what the Sheet stores.
 */
export const SCAM_TYPES = [
  "upi",
  "bank_otp",
  "lottery",
  "parcel_customs",
  "shopping",
  "digital_arrest",
  "job",
  "investment",
  "loan_app",
  "mlm",
  "romance",
  "other",
] as const;
export type ScamType = (typeof SCAM_TYPES)[number];

/** Age chips: ids stored in the Sheet, labels as in the prototype. */
export const AGE_RANGES = ["under_25", "25_40", "40_60", "60_plus"] as const;
export type AgeRange = (typeof AGE_RANGES)[number];
export const AGE_LABELS: Record<AgeRange, string> = {
  under_25: "< 25",
  "25_40": "25–40",
  "40_60": "40–60",
  "60_plus": "60+",
};

/** Suggestions for "Place" (free text is still fine). */
export const PLACES = [
  "Chennai", "Coimbatore", "Madurai", "Tiruchirappalli", "Salem", "Tirunelveli", "Vellore",
  "Erode", "Thanjavur", "Puducherry", "Ariyalur", "Chengalpattu", "Cuddalore", "Dharmapuri",
  "Dindigul", "Kallakurichi", "Kancheepuram", "Kanniyakumari", "Karur", "Krishnagiri",
  "Mayiladuthurai", "Nagapattinam", "Namakkal", "Nilgiris", "Perambalur", "Pudukkottai",
  "Ramanathapuram", "Ranipet", "Sivaganga", "Tenkasi", "Theni", "Thoothukudi", "Tirupathur",
  "Tiruppur", "Tiruvallur", "Tiruvannamalai", "Tiruvarur", "Viluppuram", "Virudhunagar",
];

export function isLang(v: unknown): v is Lang {
  return v === "ta" || v === "en";
}

/** Replace `{key}` placeholders. */
export function fmt(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k) => (k in vars ? String(vars[k]) : `{${k}}`));
}

/** Optional prize-line override from env (the client may change the prize copy). */
export function prizeLine(lang: Lang, d: Dict): string {
  const env = lang === "ta" ? process.env.NEXT_PUBLIC_PRIZE_LINE_TA : process.env.NEXT_PUBLIC_PRIZE_LINE_EN;
  return env && env.trim() ? env.trim() : d.prize;
}

/**
 * Every UI string lives here. Tamil (`ta`) is the default language.
 * Keep both dictionaries in the same shape: the `Dict` type is inferred from `en`
 * and `ta` must satisfy it, so a missing key is a type error.
 */

export type Lang = "ta" | "en";
export const LANGS: Lang[] = ["ta", "en"];
export const DEFAULT_LANG: Lang = "ta";
export const LANG_STORAGE_KEY = "sss-lang";

export const SCAM_TYPES = [
  "upi",
  "bank_otp",
  "digital_arrest",
  "job",
  "investment",
  "loan_app",
  "shopping",
  "lottery",
  "mlm",
  "romance",
  "fake_product",
  "other",
] as const;
export type ScamType = (typeof SCAM_TYPES)[number];

export const AGE_RANGES = ["under_25", "25_40", "40_60", "60_plus"] as const;
export type AgeRange = (typeof AGE_RANGES)[number];

/** Tamil Nadu districts, used as a suggestion list for "Place" (free text is still fine). */
export const TN_DISTRICTS = [
  "Ariyalur", "Chengalpattu", "Chennai", "Coimbatore", "Cuddalore", "Dharmapuri",
  "Dindigul", "Erode", "Kallakurichi", "Kancheepuram", "Kanniyakumari", "Karur",
  "Krishnagiri", "Madurai", "Mayiladuthurai", "Nagapattinam", "Namakkal", "Nilgiris",
  "Perambalur", "Pudukkottai", "Ramanathapuram", "Ranipet", "Salem", "Sivaganga",
  "Tenkasi", "Thanjavur", "Theni", "Thoothukudi", "Tiruchirappalli", "Tirunelveli",
  "Tirupathur", "Tiruppur", "Tiruvallur", "Tiruvannamalai", "Tiruvarur", "Vellore",
  "Viluppuram", "Virudhunagar",
];

const en = {
  meta: {
    title: "Share Your Scam Story · #SSS",
    description:
      "Ever been conned? Tell us how it happened, in Tamil or English, by voice or text. For the Sathuranga Vettai sequel by Aspire Ubuntu Films × H. Vinoth.",
  },
  header: {
    brand: "Share Your Scam Story",
    langLabel: "Language",
    skip: "Skip to the story form",
  },
  hero: {
    kicker: "For the Sathuranga Vettai sequel · H. Vinoth",
    headline: "Ever been conned? Tell us.",
    sub: "The smartest people get scammed. Your story could warn thousands.",
    permission: "Anonymous. No judgement. It happens to everyone.",
    prize: "Best stories get a personal invite to a special show with the team.",
    stamp: "Not a scam",
    record: "Record your story",
    write: "Write your story",
    trust: ["Anonymous by default", "Takes 3 minutes", "Tamil or English"],
    counter: "{n} stories shared",
    deadline: "Last date: {date}",
    imageAlt: "A still from Sathuranga Vettai",
  },
  steps: {
    labels: ["Your story", "About you", "Send"],
    of: "Step {n} of 3",
    next: "Next",
    back: "Back",
  },
  story: {
    title: "Tell us what happened",
    modes: { write: "Write", record: "Record", upload: "Upload" },
    modesLabel: "How do you want to share?",
    promptsTitle: "You could talk about",
    prompts: [
      "What happened?",
      "How did they approach you?",
      "Why did you trust them?",
      "When did you realise?",
      "What did you do, and how did you fix it?",
    ],
    textLabel: "Your story",
    placeholder: "One day I got a call…",
    safety: "Don't include OTPs, passwords or account numbers.",
    addMore: "Add a bit more?",
    good: "Good. Tell us how you got out of it, too.",
    great: "Great detail. Thank you.",
    count: "{n} / 5000",
    needMore: "Write a few more lines (at least 30 characters), then tap Next.",
    needAudio: "Record your story or upload a voice note first, then tap Next.",
    draftRestored: "We kept your draft from last time.",
  },
  recorder: {
    tapToStart: "Tap to record",
    requesting: "Asking for microphone access…",
    recording: "Recording",
    paused: "Paused",
    recorded: "Recorded",
    pause: "Pause",
    resume: "Resume",
    stop: "Stop",
    limit: "Up to 3 minutes",
    autoStopped: "That's 3 minutes. We stopped and kept your recording. Have a listen.",
    tooShort: "Speak for at least 10 seconds. Please record again.",
    useThis: "Use this",
    rerecord: "Re-record",
    confirmRerecord: "This recording will be deleted. Record again?",
    confirmYes: "Yes, record again",
    confirmNo: "Keep it",
    deniedTitle: "The microphone is blocked",
    deniedAndroid:
      "Android Chrome: tap the 🔒 icon next to the address → Permissions → Microphone → Allow. Then reload the page.",
    deniedIos:
      "iPhone Safari: tap “aA” in the address bar → Website Settings → Microphone → Allow. Then reload the page.",
    tryAgain: "Try again",
    writeInstead: "Write instead",
    uploadInstead: "Upload a voice note",
    unsupported: "This browser can't record audio. Write your story, or upload a voice note.",
    micError: "We couldn't start the microphone. Try again, or write your story instead.",
    sayNow: "You could say:",
    playback: "Your recording",
    secondsLeft: "{s} s left",
  },
  uploader: {
    title: "Already have a voice note?",
    help: "WhatsApp voice notes (.opus), .m4a, .mp3, .wav, .webm, .aac · up to 4 MB and 3 minutes.",
    choose: "Choose a file",
    change: "Choose another",
    tooBig: "This file is over 4 MB. Pick a shorter voice note, or record here instead.",
    tooLong: "This is longer than about 3 minutes. Pick a shorter one, or record here instead.",
    badType: "We can't take this file type. Use .opus, .ogg, .m4a, .mp3, .wav, .webm or .aac.",
    noPreview: "This browser can't play it, but it will send fine.",
    useThis: "Use this",
  },
  details: {
    title: "About you",
    subtitle: "Everything here is optional.",
    anon: "Stay anonymous",
    anonOn: "We won't show your name anywhere.",
    name: "Your name",
    mobile: "Mobile number",
    mobileHelp: "Add your number if you want a chance at the prize. We'll only call winners.",
    mobileInvalid:
      "That number doesn't look right. Use a 10-digit mobile, or add your country code with +. Or leave it empty.",
    place: "Town or city",
    placePlaceholder: "e.g. Madurai",
    age: "Age",
    ages: { under_25: "Under 25", "25_40": "25–40", "40_60": "40–60", "60_plus": "60+" },
  },
  send: {
    title: "Last step: send it",
    scamType: "What kind of scam? (optional)",
    scamTypes: {
      upi: "UPI / payment",
      bank_otp: "Bank or OTP call",
      digital_arrest: "“Digital arrest” / fake police",
      job: "Job offer",
      investment: "Investment / trading app",
      loan_app: "Loan app",
      shopping: "Online shopping",
      lottery: "Lottery / prize",
      mlm: "MLM / chit / scheme",
      romance: "Romance / friendship",
      fake_product: "Fake product / service",
      other: "Other",
    },
    consentContact:
      "I agree that Aspire Ubuntu Films can read my story and contact me if I give my number.",
    consentPromo: "You may use my story (without my name) in the film's promotions.",
    required: "required",
    consentNeeded: "Tick the first box to send your story.",
    terms: "Prize terms",
    privacy: "Privacy",
    submit: "Send my story",
    sending: "Sending your story…",
    uploading: "{p}% uploaded",
    verifying: "Checking you're human…",
    retry: "Try again",
    errors: {
      network: "The connection dropped. Tap “Try again”. Your story is still here.",
      save_failed: "We couldn't save your story. Tap “Try again”. Your story is still here.",
      turnstile:
        "The security check didn't pass. Tap “Try again”. If it keeps failing, reload the page (your written draft is kept).",
      rate_limited:
        "Lots of stories came from this connection in the last hour. Please try again in an hour.",
      too_fast: "That was quick! Wait a few seconds, then tap “Try again”.",
      too_large: "The recording is too large. Record a shorter one, or write your story instead.",
      invalid: "Something in the form needs a fix. Go back through the steps, then send again.",
    },
  },
  thanks: {
    title: "Thank you. Your story is with us.",
    idLabel: "Your story ID",
    keepId: "Keep this ID. We'll mention it if we call you.",
    shareTitle: "Know someone with a story? Send them this.",
    whatsapp: "WhatsApp",
    x: "X",
    copy: "Copy link",
    copied: "Copied!",
    shareText: "Ever been conned? Share your scam story for the Sathuranga Vettai sequel. #SSS",
    another: "Share another story",
  },
  safety: {
    lead: "Lost money just now?",
    call: "Call {n}",
    or: "or report at",
  },
  how: {
    title: "How it works",
    steps: [
      { t: "Tell your story", d: "Record a voice note or write it. Tamil, English or both." },
      { t: "Stay anonymous", d: "Your name is optional. Add a number only if you want a shot at the prize." },
      { t: "We read every one", d: "The team reads every story. The most striking ones win a personal invite." },
    ],
  },
  dialogues: { title: "From the film that started it", alt: "Sathuranga Vettai dialogue card {n}" },
  faq: {
    title: "Questions",
    items: [
      {
        q: "Is it really anonymous?",
        a: "Yes. Anonymous is on by default and your name is never shown. Your number, if you give it, is only used to call winners.",
      },
      {
        q: "Can I speak in Tamil, or mix Tamil and English?",
        a: "Of course. Speak the way you normally talk. We transcribe voice notes automatically and the team listens to the originals.",
      },
      {
        q: "What happens to my story?",
        a: "It goes to a small team at Aspire Ubuntu Films. Nothing is published automatically. If you allow it, parts may be used in the film's promotions without your name.",
      },
      {
        q: "How are winners chosen?",
        a: "The team picks the most interesting stories. It's an editorial choice, not a lucky draw. See the prize terms.",
      },
      {
        q: "I was scammed just now. What should I do?",
        a: "Call the National Cyber Crime Helpline 1930 right away, and report at cybercrime.gov.in. The sooner you call, the better the chance of stopping the money.",
      },
    ],
  },
  footer: {
    by: "A campaign by Aspire Ubuntu Films × H. Vinoth",
    terms: "Prize terms",
    privacy: "Privacy",
    home: "Home",
  },
};

export type Dict = typeof en;

/** Widen literal string types so `ta` can hold different text with the same shape. */
type Widen<T> = T extends string
  ? string
  : T extends readonly (infer U)[]
    ? Widen<U>[]
    : T extends object
      ? { [K in keyof T]: Widen<T[K]> }
      : T;

const ta: Widen<Dict> = {
  meta: {
    title: "உங்க ஏமாந்த கதையைச் சொல்லுங்க · #SSS",
    description:
      "ஏமாந்த கதை இருக்கா? குரலிலோ எழுத்திலோ, தமிழிலோ English-லோ சொல்லுங்க. சதுரங்க வேட்டை அடுத்த பாகத்துக்காக, Aspire Ubuntu Films × H. வினோத்.",
  },
  header: {
    brand: "Share Your Scam Story",
    langLabel: "மொழி",
    skip: "கதைப் படிவத்துக்குச் செல்ல",
  },
  hero: {
    kicker: "சதுரங்க வேட்டை அடுத்த பாகத்துக்காக · H. வினோத்",
    headline: "ஏமாந்த கதை இருக்கா? சொல்லுங்க.",
    sub: "புத்திசாலிகளும் ஏமாறுவாங்க. உங்க கதை ஆயிரம் பேரை எச்சரிக்கலாம்.",
    permission: "பெயர் தேவையில்லை. யாரும் குறை சொல்ல மாட்டாங்க. இது யாருக்கும் நடக்கலாம்.",
    prize: "சிறந்த கதைகளுக்கு, படக்குழுவுடன் சிறப்புக் காட்சிக்கு நேரடி அழைப்பு.",
    stamp: "இது மோசடி இல்ல",
    record: "குரலில் சொல்லுங்க",
    write: "எழுதிச் சொல்லுங்க",
    trust: ["இயல்பாகவே பெயரில்லாமல்", "3 நிமிடம் போதும்", "தமிழ் அல்லது English"],
    counter: "{n} கதைகள் பகிரப்பட்டுள்ளன",
    deadline: "கடைசி நாள்: {date}",
    imageAlt: "சதுரங்க வேட்டை படத்திலிருந்து ஒரு காட்சி",
  },
  steps: {
    labels: ["உங்க கதை", "உங்களைப் பற்றி", "அனுப்புங்க"],
    of: "படி {n} / 3",
    next: "அடுத்து",
    back: "பின்னால்",
  },
  story: {
    title: "என்ன நடந்ததுன்னு சொல்லுங்க",
    modes: { write: "எழுது", record: "பதிவு", upload: "அப்லோட்" },
    modesLabel: "எப்படிச் சொல்ல விரும்புறீங்க?",
    promptsTitle: "இதைப் பற்றிச் சொல்லலாம்",
    prompts: [
      "என்ன நடந்தது?",
      "எப்படி அணுகினாங்க?",
      "ஏன் நம்பினீங்க?",
      "எப்போ புரிஞ்சது?",
      "என்ன செஞ்சீங்க, எப்படி சரி பண்ணீங்க?",
    ],
    textLabel: "உங்க கதை",
    placeholder: "ஒரு நாள் எனக்கு ஒரு போன் வந்தது…",
    safety: "OTP, பாஸ்வேர்டு, அக்கவுண்ட் நம்பர் எதையும் எழுதாதீங்க.",
    addMore: "இன்னும் கொஞ்சம் சொல்லலாமா?",
    good: "நல்லா இருக்கு. எப்படி மீண்டீங்கன்னும் சொல்லுங்க.",
    great: "அருமையான விவரம். நன்றி.",
    count: "{n} / 5000",
    needMore: "இன்னும் சில வரிகள் எழுதுங்க (குறைந்தது 30 எழுத்துகள்), பிறகு ‘அடுத்து’ தட்டுங்க.",
    needAudio: "முதலில் உங்க கதையைப் பதிவு செய்யுங்க அல்லது voice note அப்லோட் பண்ணுங்க, பிறகு ‘அடுத்து’ தட்டுங்க.",
    draftRestored: "போன முறை எழுதியதைச் சேமித்து வைத்திருக்கோம்.",
  },
  recorder: {
    tapToStart: "பதிவு செய்ய தட்டுங்க",
    requesting: "மைக் அனுமதி கேட்கிறோம்…",
    recording: "பதிவாகிறது",
    paused: "இடைநிறுத்தப்பட்டது",
    recorded: "பதிவு முடிந்தது",
    pause: "இடைநிறுத்து",
    resume: "தொடர்",
    stop: "முடி",
    limit: "அதிகபட்சம் 3 நிமிடம்",
    autoStopped: "3 நிமிடம் ஆயிடுச்சு. பதிவை நிறுத்திச் சேமிச்சிருக்கோம். கேட்டுப் பாருங்க.",
    tooShort: "குறைந்தது 10 வினாடி பேசுங்க. மீண்டும் பதிவு செய்யுங்க.",
    useThis: "இதைப் பயன்படுத்து",
    rerecord: "மீண்டும் பதிவு",
    confirmRerecord: "இந்தப் பதிவு அழிந்துவிடும். மீண்டும் பதிவு செய்யவா?",
    confirmYes: "ஆமா, மீண்டும் பதிவு",
    confirmNo: "வேண்டாம், இதையே வை",
    deniedTitle: "மைக் அனுமதி கிடைக்கல",
    deniedAndroid:
      "Android Chrome: முகவரிக்குப் பக்கத்தில் உள்ள 🔒 ஐகானைத் தட்டி → Permissions → Microphone → Allow. பிறகு பக்கத்தை reload பண்ணுங்க.",
    deniedIos:
      "iPhone Safari: முகவரிப் பட்டியில் “aA” → Website Settings → Microphone → Allow. பிறகு பக்கத்தை reload பண்ணுங்க.",
    tryAgain: "மீண்டும் முயற்சி",
    writeInstead: "எழுதிச் சொல்லுங்க",
    uploadInstead: "Voice note அப்லோட்",
    unsupported: "இந்த browser-ல பதிவு செய்ய முடியாது. எழுதுங்க, அல்லது voice note அப்லோட் பண்ணுங்க.",
    micError: "மைக்கை இயக்க முடியல. மீண்டும் முயற்சி செய்யுங்க, அல்லது எழுதிச் சொல்லுங்க.",
    sayNow: "இப்போ சொல்லலாம்:",
    playback: "உங்க பதிவு",
    secondsLeft: "இன்னும் {s} வினாடி",
  },
  uploader: {
    title: "ஏற்கனவே voice note இருக்கா?",
    help: "WhatsApp voice note (.opus), .m4a, .mp3, .wav, .webm, .aac · 4 MB, 3 நிமிடம் வரை.",
    choose: "ஃபைலைத் தேர்ந்தெடு",
    change: "வேறு ஃபைல்",
    tooBig: "இந்த ஃபைல் 4 MB-க்கு மேல். சின்ன voice note-ஐத் தேர்ந்தெடுங்க, அல்லது இங்கேயே பதிவு செய்யுங்க.",
    tooLong: "இது 3 நிமிடத்துக்கு மேல். சின்னதா ஒன்றைத் தேர்ந்தெடுங்க, அல்லது இங்கேயே பதிவு செய்யுங்க.",
    badType: "இந்த வகை ஃபைல் ஏற்கப்படாது. .opus, .ogg, .m4a, .mp3, .wav, .webm, .aac மட்டும்.",
    noPreview: "இந்த browser-ல கேட்க முடியாது, ஆனா சரியா அனுப்பலாம்.",
    useThis: "இதைப் பயன்படுத்து",
  },
  details: {
    title: "உங்களைப் பற்றி",
    subtitle: "இங்கே எல்லாமே விருப்பம்தான்.",
    anon: "பெயர் இல்லாமல் அனுப்பு",
    anonOn: "உங்க பெயரை எங்கேயும் காட்ட மாட்டோம்.",
    name: "உங்க பெயர்",
    mobile: "மொபைல் எண்",
    mobileHelp: "பரிசு வாய்ப்பு வேணும்னா எண்ணைக் கொடுங்க. வெற்றியாளர்களை மட்டுமே அழைப்போம்.",
    mobileInvalid:
      "இந்த எண் சரியா தெரியல. 10 இலக்க மொபைல் எண் கொடுங்க, அல்லது + உடன் நாட்டுக் குறியீடு சேருங்க. இல்லைன்னா காலியா விடுங்க.",
    place: "ஊர்",
    placePlaceholder: "எ.கா. மதுரை",
    age: "வயது",
    ages: { under_25: "25-க்குக் கீழ்", "25_40": "25–40", "40_60": "40–60", "60_plus": "60+" },
  },
  send: {
    title: "கடைசியா, அனுப்புங்க",
    scamType: "எந்த வகை மோசடி? (விருப்பம்)",
    scamTypes: {
      upi: "UPI / பணப் பரிவர்த்தனை",
      bank_otp: "வங்கி / OTP அழைப்பு",
      digital_arrest: "“டிஜிட்டல் அரெஸ்ட்” / போலி போலீஸ்",
      job: "வேலை வாய்ப்பு",
      investment: "முதலீடு / டிரேடிங் ஆப்",
      loan_app: "லோன் ஆப்",
      shopping: "ஆன்லைன் ஷாப்பிங்",
      lottery: "லாட்டரி / பரிசு",
      mlm: "MLM / சீட்டு / திட்டம்",
      romance: "காதல் / நட்பு",
      fake_product: "போலி பொருள் / சேவை",
      other: "மற்றவை",
    },
    consentContact:
      "என் கதையை Aspire Ubuntu Films படிக்கலாம்; நான் எண் கொடுத்திருந்தால் என்னைத் தொடர்பு கொள்ளலாம் என்று ஒப்புக்கொள்கிறேன்.",
    consentPromo: "என் கதையை (என் பெயர் இல்லாமல்) படத்தின் விளம்பரங்களில் பயன்படுத்தலாம்.",
    required: "தேவை",
    consentNeeded: "கதையை அனுப்ப, முதல் பெட்டியை டிக் செய்யுங்க.",
    terms: "பரிசு விதிமுறைகள்",
    privacy: "தனியுரிமை",
    submit: "என் கதையை அனுப்பு",
    sending: "உங்க கதை அனுப்பப்படுகிறது…",
    uploading: "{p}% அப்லோட் ஆனது",
    verifying: "நீங்க மனிதர்தானா என்று சரிபார்க்கிறோம்…",
    retry: "மீண்டும் முயற்சி",
    errors: {
      network: "இணைப்பு துண்டிச்சுடுச்சு. ‘மீண்டும் முயற்சி’ தட்டுங்க. உங்க கதை இங்கேயே இருக்கு.",
      save_failed: "உங்க கதையைச் சேமிக்க முடியல. ‘மீண்டும் முயற்சி’ தட்டுங்க. உங்க கதை இங்கேயே இருக்கு.",
      turnstile:
        "பாதுகாப்புச் சரிபார்ப்பு முடியல. ‘மீண்டும் முயற்சி’ தட்டுங்க. தொடர்ந்தால் பக்கத்தை reload பண்ணுங்க (எழுதியது சேமிக்கப்பட்டிருக்கு).",
      rate_limited: "கடந்த ஒரு மணி நேரத்தில் இந்த இணைப்பிலிருந்து நிறையக் கதைகள் வந்திருக்கு. ஒரு மணி நேரம் கழித்து முயற்சி செய்யுங்க.",
      too_fast: "ரொம்ப வேகம்! சில வினாடிகள் கழித்து ‘மீண்டும் முயற்சி’ தட்டுங்க.",
      too_large: "பதிவு ரொம்பப் பெருசு. சின்னதா பதிவு செய்யுங்க, அல்லது எழுதிச் சொல்லுங்க.",
      invalid: "படிவத்தில் ஏதோ சரிசெய்ய வேண்டியிருக்கு. படிகளைச் சரிபார்த்து மீண்டும் அனுப்புங்க.",
    },
  },
  thanks: {
    title: "நன்றி. உங்க கதை எங்களிடம் வந்துவிட்டது.",
    idLabel: "உங்க கதை எண்",
    keepId: "இந்த எண்ணை வைத்துக்கொள்ளுங்க. அழைக்கும்போது இதைச் சொல்வோம்.",
    shareTitle: "தெரிஞ்சவங்களுக்கும் கதை இருக்கா? இதை அனுப்புங்க.",
    whatsapp: "WhatsApp",
    x: "X",
    copy: "லிங்க் காப்பி",
    copied: "காப்பி ஆச்சு!",
    shareText:
      "நீங்களும் எப்போவாவது ஏமாந்திருக்கீங்களா? சதுரங்க வேட்டை அடுத்த பாகத்துக்காக உங்க கதையைச் சொல்லுங்க. #SSS",
    another: "இன்னொரு கதை சொல்லு",
  },
  safety: {
    lead: "இப்போதுதான் பணம் இழந்தீங்களா?",
    call: "{n}-க்கு அழையுங்க",
    or: "அல்லது புகார் செய்யுங்க:",
  },
  how: {
    title: "எப்படி?",
    steps: [
      { t: "கதையைச் சொல்லுங்க", d: "குரலில் பதிவு செய்யுங்க, அல்லது எழுதுங்க. தமிழ், English, இரண்டும் கலந்தும் சரி." },
      { t: "பெயர் தேவையில்லை", d: "பெயர் விருப்பம்தான். பரிசு வாய்ப்பு வேணும்னா மட்டும் எண் கொடுங்க." },
      { t: "ஒவ்வொன்றையும் படிப்போம்", d: "குழு ஒவ்வொரு கதையையும் படிக்கும். சிறந்த கதைகளுக்கு நேரடி அழைப்பு." },
    ],
  },
  dialogues: { title: "எல்லாம் தொடங்கிய படத்திலிருந்து", alt: "சதுரங்க வேட்டை வசன அட்டை {n}" },
  faq: {
    title: "கேள்விகள்",
    items: [
      {
        q: "உண்மையிலேயே பெயர் வெளியே வராதா?",
        a: "வராது. இயல்பாகவே ‘பெயர் இல்லாமல்’ தேர்வாகி இருக்கும். நீங்க எண் கொடுத்தால், அது வெற்றியாளர்களை அழைக்க மட்டுமே.",
      },
      {
        q: "தமிழில் பேசலாமா, தமிழும் English-ம் கலந்து பேசலாமா?",
        a: "தாராளமா. வழக்கமா பேசுற மாதிரியே பேசுங்க. குரல் பதிவுகளை தானாக எழுத்தாக மாற்றுவோம்; குழு உண்மையான பதிவையும் கேட்கும்.",
      },
      {
        q: "என் கதை என்ன ஆகும்?",
        a: "Aspire Ubuntu Films-இன் ஒரு சிறிய குழுவுக்கு மட்டும் போகும். எதுவும் தானாக வெளியிடப்படாது. நீங்க அனுமதித்தால், உங்க பெயர் இல்லாமல் படத்தின் விளம்பரங்களில் பயன்படுத்தலாம்.",
      },
      {
        q: "வெற்றியாளர்களை எப்படித் தேர்வு செய்வீங்க?",
        a: "குழு மிகச் சுவாரஸ்யமான கதைகளைத் தேர்வு செய்யும். இது குலுக்கல் இல்லை. பரிசு விதிமுறைகளைப் பாருங்க.",
      },
      {
        q: "இப்போதுதான் ஏமாந்தேன். என்ன செய்யணும்?",
        a: "உடனே தேசிய சைபர் குற்ற உதவி எண் 1930-க்கு அழையுங்க, cybercrime.gov.in-ல் புகார் செய்யுங்க. சீக்கிரம் அழைத்தால், பணத்தை நிறுத்த வாய்ப்பு அதிகம்.",
      },
    ],
  },
  footer: {
    by: "Aspire Ubuntu Films × H. வினோத் வழங்கும் ஒரு முயற்சி",
    terms: "பரிசு விதிமுறைகள்",
    privacy: "தனியுரிமை",
    home: "முகப்பு",
  },
};

export const dictionaries: Record<Lang, Dict> = { en, ta: ta as Dict };

export function isLang(v: unknown): v is Lang {
  return v === "ta" || v === "en";
}

/** Replace `{key}` placeholders. */
export function fmt(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k) => (k in vars ? String(vars[k]) : `{${k}}`));
}

/** Optional prize line override from env (client confirms copy later). */
export function prizeLine(lang: Lang, d: Dict): string {
  const env = lang === "ta" ? process.env.NEXT_PUBLIC_PRIZE_LINE_TA : process.env.NEXT_PUBLIC_PRIZE_LINE_EN;
  return env && env.trim() ? env.trim() : d.hero.prize;
}

/** Formatted "Last date" or null when NEXT_PUBLIC_DEADLINE is not set / invalid. */
export function deadlineLine(lang: Lang, d: Dict): string | null {
  const raw = process.env.NEXT_PUBLIC_DEADLINE;
  if (!raw) return null;
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return null;
  const formatted = new Intl.DateTimeFormat(lang === "ta" ? "ta-IN" : "en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(date);
  return fmt(d.hero.deadline, { date: formatted });
}

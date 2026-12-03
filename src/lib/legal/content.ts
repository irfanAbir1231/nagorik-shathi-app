/**
 * Text of the public privacy policy and account deletion pages. Google Play
 * links to both. Keep them true: change this file whenever what the product
 * collects, shares or deletes changes.
 */

export interface LegalDocument {
  readonly title: string;
  readonly updated: string;
  readonly intro: string;
  readonly sections: readonly {
    readonly heading: string;
    readonly text?: readonly string[];
    readonly list?: readonly string[];
  }[];
  readonly contactHeading: string;
  readonly contactMissing: string;
}

type Localised = Record<'bn' | 'en', LegalDocument>;

export const PRIVACY: Localised = {
  en: {
    title: 'Privacy policy',
    updated: 'Last updated: 29 November 2026',
    intro:
      'This policy covers the Shebar Janala website and Android app. It says what we collect, why, who processes it, and how you can delete it.',
    sections: [
      {
        heading: 'What we collect',
        list: [
          'Account: your name, and one of: your mobile number and PIN (stored only as a hash); your email address, with a password held by Google Firebase; or, if you use Google sign-in, your Google account ID and verified email address.',
          'Profile details you choose to give, used to check which programmes you may qualify for: for example age, gender, occupation, income, marital status, education, disability, household, land or farm details, and where you live.',
          'Health information, only if you choose to share it. It is encrypted in our database.',
          'A National ID number, only if you enter one for identity checking on the website.',
          'Questions you ask the assistant and its answers, saved programmes, plans, reports and feedback.',
          'Voice recordings, only while you use the microphone, to turn speech into text.',
          'Technical records: IP address, device or browser type, and sign-in times, used for security.',
        ],
      },
      {
        heading: 'How we use it',
        list: [
          'To sign you in and keep your account secure.',
          'To show which programmes you may qualify for and to help you apply.',
          'To answer your questions and review answers that people report.',
          'To fix problems and understand how the service is used.',
        ],
        text: ['We do not sell your information and we do not show advertising.'],
      },
      {
        heading: 'Who processes it for us',
        list: [
          'Hosting and database providers, whose servers may be outside Bangladesh.',
          'AI service providers, which receive your questions and the details needed to answer them.',
          'Speech providers, which receive your voice recording to turn it into text, or the text of an answer to read it aloud. On some devices your phone or browser turns speech into text using its maker’s service, such as Google.',
          'Google, if you sign in with your Google account, or with email: Google Firebase keeps the password and sends the confirmation and reset emails.',
          'Map services, if you use the nearby places map on the website.',
        ],
        text: ['We may also disclose information when the law requires it.'],
      },
      {
        heading: 'Security',
        text: [
          'Connections to the service are encrypted. PINs are stored as hashes and health information is encrypted. No system is perfectly secure.',
        ],
      },
      {
        heading: 'Keeping and deleting',
        text: [
          'We keep your information while your account exists. You can delete your account in the app (Profile, then Delete account) or ask us to delete it.',
          'Deleting removes your account, profile, conversations, saved programmes and plans. Some records remain without a link to your account: security audit logs (which can include IP address and device type), AI processing and search records, feedback you sent, and programme administration records.',
        ],
      },
      {
        heading: 'Your choices',
        text: [
          'Profile details are optional, and you can change them. You can refuse microphone access and type instead. To see, correct or delete your information, contact us.',
        ],
      },
      {
        heading: 'Children',
        text: ['The service is intended for adults. It is not directed at children under 13.'],
      },
      {
        heading: 'Changes',
        text: ['If this policy changes, we will update this page and the date above.'],
      },
    ],
    contactHeading: 'Contact',
    contactMissing: 'A contact address will be published here.',
  },
  bn: {
    title: 'গোপনীয়তা নীতি',
    updated: 'সর্বশেষ হালনাগাদ: ২৯ নভেম্বর ২০২৬',
    intro:
      'এই নীতি সেবার জানালার ওয়েবসাইট ও অ্যান্ড্রয়েড অ্যাপের জন্য। আমরা কী তথ্য নিই, কেন নিই, কারা তা প্রক্রিয়া করে এবং কীভাবে মুছবেন, তা এখানে বলা আছে।',
    sections: [
      {
        heading: 'আমরা কী তথ্য নিই',
        list: [
          'অ্যাকাউন্ট: আপনার নাম, এবং যেকোনো একটি: মোবাইল নম্বর ও পিন (পিন শুধু হ্যাশ আকারে রাখা হয়); ইমেইল ঠিকানা, যার পাসওয়ার্ড Google Firebase-এ থাকে; অথবা Google দিয়ে সাইন ইন করলে আপনার Google অ্যাকাউন্ট আইডি ও যাচাই করা ইমেইল।',
          'আপনি নিজে যে প্রোফাইল তথ্য দেন, কোন কর্মসূচির যোগ্য হতে পারেন তা দেখতে: যেমন বয়স, লিঙ্গ, পেশা, আয়, বৈবাহিক অবস্থা, শিক্ষা, প্রতিবন্ধিতা, পরিবার, জমি বা খামার এবং ঠিকানা।',
          'স্বাস্থ্য তথ্য, শুধু আপনি দিতে চাইলে। ডেটাবেসে তা এনক্রিপ্ট করে রাখা হয়।',
          'জাতীয় পরিচয়পত্র নম্বর, শুধু ওয়েবসাইটে পরিচয় যাচাইয়ের জন্য আপনি দিলে।',
          'সহায়ককে করা প্রশ্ন ও তার উত্তর, সংরক্ষিত কর্মসূচি, পরিকল্পনা, অভিযোগ ও মতামত।',
          'কণ্ঠ রেকর্ডিং, শুধু মাইক্রোফোন ব্যবহারের সময়, কথাকে লেখায় রূপ দিতে।',
          'কারিগরি তথ্য: আইপি ঠিকানা, ডিভাইস বা ব্রাউজারের ধরন ও সাইন ইনের সময়, নিরাপত্তার জন্য।',
        ],
      },
      {
        heading: 'কীভাবে ব্যবহার করি',
        list: [
          'আপনাকে সাইন ইন করাতে ও অ্যাকাউন্ট নিরাপদ রাখতে।',
          'কোন কর্মসূচির যোগ্য হতে পারেন তা দেখাতে ও আবেদনে সাহায্য করতে।',
          'আপনার প্রশ্নের উত্তর দিতে এবং রিপোর্ট করা উত্তর পর্যালোচনা করতে।',
          'সমস্যা ঠিক করতে ও সেবার ব্যবহার বুঝতে।',
        ],
        text: ['আমরা আপনার তথ্য বিক্রি করি না এবং বিজ্ঞাপন দেখাই না।'],
      },
      {
        heading: 'আমাদের হয়ে কারা তথ্য প্রক্রিয়া করে',
        list: [
          'হোস্টিং ও ডেটাবেস সেবাদাতা, যাদের সার্ভার বাংলাদেশের বাইরে থাকতে পারে।',
          'এআই সেবাদাতা, যারা আপনার প্রশ্ন ও উত্তর দিতে প্রয়োজনীয় তথ্য পায়।',
          'কণ্ঠ সেবাদাতা, যারা কথা থেকে লেখা তৈরি করতে কণ্ঠ রেকর্ডিং, অথবা জোরে পড়ে শোনাতে উত্তরের লেখা পায়। কিছু ডিভাইসে ফোন বা ব্রাউজার তার নির্মাতার সেবা (যেমন Google) ব্যবহার করে।',
          'Google, যদি আপনি Google অ্যাকাউন্ট দিয়ে, বা ইমেইল দিয়ে সাইন ইন করেন: Google Firebase পাসওয়ার্ড রাখে এবং নিশ্চিতকরণ ও পাসওয়ার্ড বদলের ইমেইল পাঠায়।',
          'মানচিত্র সেবা, যদি ওয়েবসাইটে কাছাকাছি স্থানের মানচিত্র ব্যবহার করেন।',
        ],
        text: ['আইন অনুযায়ী প্রয়োজন হলে আমরা তথ্য প্রকাশ করতে পারি।'],
      },
      {
        heading: 'নিরাপত্তা',
        text: [
          'সেবার সঙ্গে সংযোগ এনক্রিপ্ট করা। পিন হ্যাশ আকারে এবং স্বাস্থ্য তথ্য এনক্রিপ্ট করে রাখা হয়। কোনো ব্যবস্থাই শতভাগ নিরাপদ নয়।',
        ],
      },
      {
        heading: 'তথ্য রাখা ও মোছা',
        text: [
          'অ্যাকাউন্ট যতদিন থাকে, আমরা তথ্য রাখি। অ্যাপ থেকে (প্রোফাইল, তারপর অ্যাকাউন্ট মুছুন) অ্যাকাউন্ট মুছতে পারেন, অথবা আমাদের মুছে দিতে বলতে পারেন।',
          'মুছলে আপনার অ্যাকাউন্ট, প্রোফাইল, কথোপকথন, সংরক্ষিত কর্মসূচি ও পরিকল্পনা মুছে যায়। কিছু রেকর্ড অ্যাকাউন্টের সংযোগ ছাড়া থেকে যায়: নিরাপত্তা অডিট লগ (যাতে আইপি ঠিকানা ও ডিভাইসের ধরন থাকতে পারে), এআই প্রক্রিয়াকরণ ও অনুসন্ধানের রেকর্ড, আপনার পাঠানো মতামত এবং কর্মসূচি প্রশাসনের রেকর্ড।',
        ],
      },
      {
        heading: 'আপনার পছন্দ',
        text: [
          'প্রোফাইল তথ্য ঐচ্ছিক এবং বদলানো যায়। মাইক্রোফোনের অনুমতি না দিয়ে টাইপ করতে পারেন। আপনার তথ্য দেখতে, ঠিক করতে বা মুছতে আমাদের সঙ্গে যোগাযোগ করুন।',
        ],
      },
      {
        heading: 'শিশু',
        text: ['এই সেবা প্রাপ্তবয়স্কদের জন্য। ১৩ বছরের কম বয়সী শিশুদের উদ্দেশ্যে নয়।'],
      },
      {
        heading: 'পরিবর্তন',
        text: ['নীতি বদলালে আমরা এই পাতা ও উপরের তারিখ হালনাগাদ করব।'],
      },
    ],
    contactHeading: 'যোগাযোগ',
    contactMissing: 'যোগাযোগের ঠিকানা এখানে প্রকাশ করা হবে।',
  },
};

export const DELETE_ACCOUNT: Localised = {
  en: {
    title: 'Delete your account',
    updated: 'Shebar Janala website and Android app',
    intro: 'You can delete your Shebar Janala account and its data. Deletion cannot be undone.',
    sections: [
      {
        heading: 'In the app',
        list: ['Sign in.', 'Open Profile.', 'Tap Delete account and confirm.'],
      },
      {
        heading: 'Without the app',
        text: [
          'Email the address below with the subject “Delete my account”. Write from the Google account you sign in with, or give the mobile number on the account. We will confirm it is yours before deleting.',
        ],
      },
      {
        heading: 'What is deleted',
        text: ['Your account, profile, conversations, saved programmes and plans.'],
      },
      {
        heading: 'What remains',
        text: [
          'Without a link to your account: security audit logs (which can include IP address and device type), AI processing and search records, feedback you sent, and programme administration records.',
        ],
      },
    ],
    contactHeading: 'Request deletion',
    contactMissing: 'A contact address for deletion requests will be published here.',
  },
  bn: {
    title: 'আপনার অ্যাকাউন্ট মুছুন',
    updated: 'সেবার জানালা ওয়েবসাইট ও অ্যান্ড্রয়েড অ্যাপ',
    intro: 'আপনি সেবার জানালা অ্যাকাউন্ট ও তার তথ্য মুছতে পারেন। মোছার পর আর ফেরানো যায় না।',
    sections: [
      {
        heading: 'অ্যাপ থেকে',
        list: ['সাইন ইন করুন।', 'প্রোফাইল খুলুন।', '“অ্যাকাউন্ট মুছুন” চেপে নিশ্চিত করুন।'],
      },
      {
        heading: 'অ্যাপ ছাড়া',
        text: [
          'নিচের ঠিকানায় “আমার অ্যাকাউন্ট মুছুন” বিষয় লিখে ইমেইল করুন। যে Google অ্যাকাউন্টে সাইন ইন করেন সেখান থেকে লিখুন, অথবা অ্যাকাউন্টের মোবাইল নম্বর দিন। মোছার আগে আমরা নিশ্চিত হব অ্যাকাউন্টটি আপনার।',
        ],
      },
      {
        heading: 'কী মুছে যায়',
        text: ['আপনার অ্যাকাউন্ট, প্রোফাইল, কথোপকথন, সংরক্ষিত কর্মসূচি ও পরিকল্পনা।'],
      },
      {
        heading: 'কী থেকে যায়',
        text: [
          'অ্যাকাউন্টের সংযোগ ছাড়া: নিরাপত্তা অডিট লগ (যাতে আইপি ঠিকানা ও ডিভাইসের ধরন থাকতে পারে), এআই প্রক্রিয়াকরণ ও অনুসন্ধানের রেকর্ড, আপনার পাঠানো মতামত এবং কর্মসূচি প্রশাসনের রেকর্ড।',
        ],
      },
    ],
    contactHeading: 'মুছে ফেলার অনুরোধ',
    contactMissing: 'অনুরোধ পাঠানোর ঠিকানা এখানে প্রকাশ করা হবে।',
  },
};

/* ------------------------------------------------------------------------
 * Public information pages linked from the landing-page footer.
 * They state only what is true of the product today: no address, phone number
 * or company registration is invented. The contact email comes from the
 * SUPPORT_EMAIL setting; without it the page says so.
 * ---------------------------------------------------------------------- */

export const ABOUT: Localised = {
  en: {
    title: 'About Nagorik Shathi',
    updated: 'Part of Shebar Janala, an initiative of ImpactFuse Coalition',
    intro:
      'Nagorik Shathi helps people in Bangladesh find the government support they may be entitled to, and understand how to apply, in Bangla or English.',
    sections: [
      {
        heading: 'What it does',
        list: [
          'Lets you describe your situation and shows programmes that may fit, with the reason.',
          'Shows the documents you are likely to need and the steps to apply.',
          'Lets you save programmes and keep track of your plan.',
          'Works on the website and the Android app, with one account for both.',
        ],
      },
      {
        heading: 'Who is behind it',
        text: [
          'Nagorik Shathi is the citizen-facing part of Shebar Janala, a civic technology effort by ImpactFuse Coalition. Administration is the staff area used to review and maintain the information.',
        ],
      },
      {
        heading: 'What it is not',
        text: [
          'Nagorik Shathi is not a government service and cannot approve or pay any benefit. Programme details come from public sources and can be out of date or incomplete. Always confirm with the office that runs the programme before you apply.',
        ],
      },
    ],
    contactHeading: 'Contact',
    contactMissing: 'A contact address will be published here.',
  },
  bn: {
    title: 'নাগরিক সাথী সম্পর্কে',
    updated: 'সেবার জানালার অংশ, ImpactFuse Coalition-এর একটি উদ্যোগ',
    intro:
      'নাগরিক সাথী বাংলাদেশের মানুষকে সরকারি সহায়তা খুঁজে পেতে এবং কীভাবে আবেদন করতে হবে তা বুঝতে সাহায্য করে, বাংলা বা ইংরেজিতে।',
    sections: [
      {
        heading: 'এটি কী করে',
        list: [
          'আপনার পরিস্থিতি বললে কোন কর্মসূচি মিলতে পারে তা কারণসহ দেখায়।',
          'কোন কাগজপত্র লাগতে পারে এবং আবেদনের ধাপ কী, তা জানায়।',
          'কর্মসূচি সংরক্ষণ করে আপনার পরিকল্পনা মনে রাখতে দেয়।',
          'ওয়েবসাইট ও অ্যান্ড্রয়েড অ্যাপে একই অ্যাকাউন্টে কাজ করে।',
        ],
      },
      {
        heading: 'এর পেছনে কারা',
        text: [
          'নাগরিক সাথী সেবার জানালার নাগরিক-মুখী অংশ। সেবার জানালা ImpactFuse Coalition-এর একটি নাগরিক প্রযুক্তি উদ্যোগ। প্রশাসন হলো কর্মীদের অংশ, যেখানে তথ্য যাচাই ও হালনাগাদ করা হয়।',
        ],
      },
      {
        heading: 'এটি যা নয়',
        text: [
          'নাগরিক সাথী সরকারি সেবা নয় এবং কোনো সুবিধা অনুমোদন বা প্রদান করতে পারে না। কর্মসূচির তথ্য প্রকাশ্য উৎস থেকে নেওয়া, তাই পুরোনো বা অসম্পূর্ণ হতে পারে। আবেদনের আগে কর্মসূচি পরিচালনাকারী দপ্তরে নিশ্চিত হয়ে নিন।',
        ],
      },
    ],
    contactHeading: 'যোগাযোগ',
    contactMissing: 'যোগাযোগের ঠিকানা এখানে প্রকাশ করা হবে।',
  },
};

export const CONTACT: Localised = {
  en: {
    title: 'Contact us',
    updated: 'Nagorik Shathi · Shebar Janala',
    intro: 'Write to us about the service, a mistake in a programme, or a request about your account.',
    sections: [
      {
        heading: 'What to include',
        list: [
          'What you were trying to do.',
          'The programme name, if it is about a programme.',
          'Do not send your PIN or password. We never need them.',
        ],
      },
      {
        heading: 'For urgent help',
        text: ['Nagorik Shathi is not an emergency service. In an emergency, call 999.'],
      },
    ],
    contactHeading: 'Email',
    contactMissing: 'A contact address will be published here.',
  },
  bn: {
    title: 'যোগাযোগ করুন',
    updated: 'নাগরিক সাথী · সেবার জানালা',
    intro: 'সেবা নিয়ে, কোনো কর্মসূচির ভুল তথ্য নিয়ে, বা আপনার অ্যাকাউন্ট সংক্রান্ত অনুরোধ জানাতে আমাদের লিখুন।',
    sections: [
      {
        heading: 'কী লিখবেন',
        list: [
          'আপনি কী করতে চাইছিলেন।',
          'কর্মসূচি নিয়ে হলে কর্মসূচির নাম।',
          'আপনার পিন বা পাসওয়ার্ড পাঠাবেন না। আমাদের এগুলো কখনো লাগে না।',
        ],
      },
      {
        heading: 'জরুরি সাহায্য',
        text: ['নাগরিক সাথী জরুরি সেবা নয়। জরুরি অবস্থায় ৯৯৯-এ ফোন করুন।'],
      },
    ],
    contactHeading: 'ইমেইল',
    contactMissing: 'যোগাযোগের ঠিকানা এখানে প্রকাশ করা হবে।',
  },
};

export const SUPPORT: Localised = {
  en: {
    title: 'Support',
    updated: 'Nagorik Shathi · Shebar Janala',
    intro: 'Answers to the most common problems.',
    sections: [
      {
        heading: 'I cannot sign in',
        list: [
          'Check that you are using the same mobile number or email you registered with.',
          'A PIN is 4 to 6 digits. An email account uses a password.',
          'Forgot your PIN? Use “Forgotten your PIN?” on the sign-in page. For an email account, use “Forgot your password?”.',
        ],
      },
      {
        heading: 'A programme looks wrong or out of date',
        text: [
          'Use “Report incorrect information” on the programme page. A person reviews every report. Please also confirm with the office that runs the programme.',
        ],
      },
      {
        heading: 'I do not understand an answer',
        text: ['Ask again in simpler words, or in the other language. You can switch between Bangla and English at any time.'],
      },
      {
        heading: 'I want to delete my account',
        text: ['See the “Delete your account” page, or email us from the address below.'],
      },
    ],
    contactHeading: 'Still stuck? Email us',
    contactMissing: 'A support address will be published here.',
  },
  bn: {
    title: 'সহায়তা',
    updated: 'নাগরিক সাথী · সেবার জানালা',
    intro: 'সবচেয়ে সাধারণ সমস্যার উত্তর।',
    sections: [
      {
        heading: 'সাইন ইন করতে পারছি না',
        list: [
          'নিবন্ধনের সময় যে মোবাইল নম্বর বা ইমেইল দিয়েছিলেন, সেটিই দিচ্ছেন কি না দেখুন।',
          'পিন ৪ থেকে ৬ সংখ্যার। ইমেইল অ্যাকাউন্টে পাসওয়ার্ড লাগে।',
          'পিন ভুলে গেলে সাইন ইন পাতার “পিন ভুলে গেছেন?” চাপুন। ইমেইল অ্যাকাউন্টে “পাসওয়ার্ড ভুলে গেছেন?” চাপুন।',
        ],
      },
      {
        heading: 'কোনো কর্মসূচির তথ্য ভুল বা পুরোনো মনে হচ্ছে',
        text: [
          'কর্মসূচির পাতায় “ভুল তথ্য জানান” চাপুন। প্রতিটি অভিযোগ একজন মানুষ দেখেন। কর্মসূচি পরিচালনাকারী দপ্তরেও নিশ্চিত হয়ে নিন।',
        ],
      },
      {
        heading: 'কোনো উত্তর বুঝতে পারছি না',
        text: ['সহজ কথায়, বা অন্য ভাষায় আবার জিজ্ঞেস করুন। যেকোনো সময় বাংলা ও ইংরেজি বদলাতে পারবেন।'],
      },
      {
        heading: 'আমার অ্যাকাউন্ট মুছতে চাই',
        text: ['“আপনার অ্যাকাউন্ট মুছুন” পাতা দেখুন, অথবা নিচের ঠিকানায় ইমেইল করুন।'],
      },
    ],
    contactHeading: 'তবুও সমস্যা? ইমেইল করুন',
    contactMissing: 'সহায়তার ঠিকানা এখানে প্রকাশ করা হবে।',
  },
};

export const TERMS: Localised = {
  en: {
    title: 'Terms of use',
    updated: 'Last updated: 3 December 2026',
    intro: 'By using the Nagorik Shathi website or app you agree to these terms.',
    sections: [
      {
        heading: 'What the service gives you',
        text: [
          'Nagorik Shathi gives guidance about government programmes. It is not a government service. It cannot approve, deny or pay any benefit, and an answer from it is not a decision by any authority.',
        ],
      },
      {
        heading: 'Accuracy',
        text: [
          'Programme details come from public sources and may be out of date or incomplete. Eligibility results are an estimate. Confirm with the office that runs the programme before you rely on them or apply.',
        ],
      },
      {
        heading: 'Your account',
        list: [
          'Give true information about yourself.',
          'Keep your PIN or password private. You are responsible for what is done with your account.',
          'Do not use someone else’s account or identity.',
        ],
      },
      {
        heading: 'Use of the service',
        list: [
          'Do not try to break, overload or gain access to parts of the service that are not meant for you.',
          'Do not post false reports or abusive content.',
          'We may suspend an account that breaks these terms.',
        ],
      },
      {
        heading: 'Your information',
        text: ['How we handle your information is described in the Privacy policy.'],
      },
      {
        heading: 'Changes',
        text: ['We may update these terms. The date above shows the latest version. Using the service after a change means you accept it.'],
      },
    ],
    contactHeading: 'Questions about these terms',
    contactMissing: 'A contact address will be published here.',
  },
  bn: {
    title: 'ব্যবহারের শর্তাবলি',
    updated: 'সর্বশেষ হালনাগাদ: ৩ ডিসেম্বর ২০২৬',
    intro: 'নাগরিক সাথী ওয়েবসাইট বা অ্যাপ ব্যবহার করলে আপনি এই শর্তগুলো মেনে নিচ্ছেন।',
    sections: [
      {
        heading: 'সেবা থেকে আপনি কী পান',
        text: [
          'নাগরিক সাথী সরকারি কর্মসূচি নিয়ে দিকনির্দেশনা দেয়। এটি সরকারি সেবা নয়। এটি কোনো সুবিধা অনুমোদন, বাতিল বা প্রদান করতে পারে না, এবং এর উত্তর কোনো কর্তৃপক্ষের সিদ্ধান্ত নয়।',
        ],
      },
      {
        heading: 'তথ্যের নির্ভুলতা',
        text: [
          'কর্মসূচির তথ্য প্রকাশ্য উৎস থেকে নেওয়া, তাই পুরোনো বা অসম্পূর্ণ হতে পারে। যোগ্যতার ফলাফল একটি ধারণামাত্র। এর ওপর নির্ভর করার বা আবেদনের আগে কর্মসূচি পরিচালনাকারী দপ্তরে নিশ্চিত হয়ে নিন।',
        ],
      },
      {
        heading: 'আপনার অ্যাকাউন্ট',
        list: [
          'নিজের সম্পর্কে সত্য তথ্য দিন।',
          'পিন বা পাসওয়ার্ড গোপন রাখুন। অ্যাকাউন্টে যা করা হয়, তার দায় আপনার।',
          'অন্যের অ্যাকাউন্ট বা পরিচয় ব্যবহার করবেন না।',
        ],
      },
      {
        heading: 'সেবা ব্যবহার',
        list: [
          'সেবা ভাঙার, অতিরিক্ত চাপ দেওয়ার বা আপনার জন্য নয় এমন অংশে ঢোকার চেষ্টা করবেন না।',
          'মিথ্যা অভিযোগ বা আপত্তিকর লেখা দেবেন না।',
          'এই শর্ত ভাঙলে আমরা অ্যাকাউন্ট স্থগিত করতে পারি।',
        ],
      },
      {
        heading: 'আপনার তথ্য',
        text: ['আপনার তথ্য আমরা কীভাবে সামলাই, তা গোপনীয়তা নীতিতে বলা আছে।'],
      },
      {
        heading: 'পরিবর্তন',
        text: ['আমরা এই শর্ত বদলাতে পারি। ওপরের তারিখ সর্বশেষ সংস্করণ দেখায়। পরিবর্তনের পরও সেবা ব্যবহার করলে সেটি মেনে নেওয়া হয়েছে ধরা হবে।'],
      },
    ],
    contactHeading: 'এই শর্ত নিয়ে প্রশ্ন',
    contactMissing: 'যোগাযোগের ঠিকানা এখানে প্রকাশ করা হবে।',
  },
};

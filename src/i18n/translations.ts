import type { LanguageCode } from '../types/civic';

export interface LanguageOption {
  code: LanguageCode;
  label: string;
  nativeLabel: string;
  speechLocale: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: 'en', label: 'English', nativeLabel: 'English', speechLocale: 'en-IN' },
  { code: 'mr', label: 'Marathi', nativeLabel: 'मराठी', speechLocale: 'mr-IN' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिंदी', speechLocale: 'hi-IN' },
];

export interface SampleChip {
  id: string;
  label: string;
  prompt: string;
}

export interface TranslationCopy {
  brandName: string;
  tagline: string;
  steps: {
    1: string;
    2: string;
    3: string;
    4: string;
  };
  nav: {
    newIssue: string;
    signOut: string;
    languageLabel: string;
  };
  onboarding: {
    heroEyebrow: string;
    heroTitle: string;
    heroSubtitle: string;
    coverageTitle: string;
    coverageItems: Array<{ title: string; detail: string }>;
    formTitle: string;
    formSubtitle: string;
    chooseLanguage: string;
    nameLabel: string;
    namePlaceholder: string;
    phoneLabel: string;
    phonePlaceholder: string;
    continueCta: string;
    orDivider: string;
    demoGuestCta: string;
    demoNote: string;
    errors: {
      nameRequired: string;
      nameTooShort: string;
      phoneRequired: string;
      phoneInvalid: string;
    };
  };
  step1: {
    greeting: (name: string) => string;
    subtitle: string;
    inputLabel: string;
    inputPlaceholder: string;
    micStart: string;
    micStop: string;
    micListening: (locale: string) => string;
    micUnsupported: string;
    micError: string;
    quickSamplesTitle: string;
    samples: SampleChip[];
    submitCta: string;
    analyzingCta: string;
    emptyProblemError: string;
  };
  loading: {
    title: string;
    subtitle: string;
  };
  results: {
    stage2Title: string;
    stage2Subtitle: string;
    detectedIssueLabel: string;
    authorityLabel: string;
    wardLabel: string;
    departmentLabel: string;
    serviceLabel: string;
    slaLabel: string;
    charterRefLabel: string;
    stage3Title: string;
    stage3Subtitle: string;
    roadmapTitle: string;
    checklistTitle: string;
    checklistProgress: (checked: number, total: number) => string;
    escalationTitle: string;
    escalationSubtitle: string;
    stage4Title: string;
    stage4Subtitle: string;
    officerLabel: string;
    officeLabel: string;
    phoneLabel: string;
    emailLabel: string;
    portalLabel: string;
    hoursLabel: string;
    visitPortalLink: string;
    raiseComplaintCta: string;
    proceedToRoadmapCta: string;
    proceedToRaiseCta: string;
    editIssueCta: string;
    submittedBannerTitle: string;
    viewReceiptCta: string;
  };
  modal: {
    title: string;
    subtitle: string;
    generatingTitle: string;
    generatingSubtitle: string;
    subjectLabel: string;
    bodyLabel: string;
    draftLanguageNote: string;
    actionsHeading: string;
    sendEmailCta: string;
    callOfficerCta: string;
    copyAndPortalCta: string;
    copiedFeedback: string;
    markSubmittedCta: string;
    unverifiedPhoneHint: string;
    unverifiedEmailHint: string;
    closeLabel: string;
    regenerateCta: string;
  };
  receipt: {
    title: string;
    subtitle: string;
    refIdLabel: string;
    slaDeadlineLabel: string;
    slaReminderNote: (authority: string, deadline: string) => string;
    citizenLabel: string;
    authorityLabel: string;
    officerLabel: string;
    issueLabel: string;
    copyReceiptCta: string;
    receiptCopied: string;
    newIssueCta: string;
    backToGuideCta: string;
  };
}

export const TRANSLATIONS: Record<LanguageCode, TranslationCopy> = {
  en: {
    brandName: 'SamadhanSetu',
    tagline: 'Your Personal AI Civic Guide',
    steps: {
      1: 'Got a Problem',
      2: 'SamadhanSetu Guide',
      3: 'Action Roadmap',
      4: 'Raise Complaint',
    },
    nav: {
      newIssue: 'New Issue',
      signOut: 'Sign Out',
      languageLabel: 'Language',
    },
    onboarding: {
      heroEyebrow: 'Pune & Maharashtra Citizen Charter Companion',
      heroTitle: 'Turn civic problems into official action in minutes.',
      heroSubtitle:
        'Describe your municipal or revenue issue by voice or text. SamadhanSetu identifies the exact responsible ward office, Citizen Charter SLA timeline, required documents, and drafts your formal complaint directly to the First Point of Contact.',
      coverageTitle: 'Grounded in Official Citizen Charter Rules',
      coverageItems: [
        {
          title: 'PMC Ward Offices',
          detail: 'Water supply, drainage, roads, garbage, and streetlights routed to the exact ward engineer.',
        },
        {
          title: 'Haveli Tehsil & Aaple Sarkar',
          detail: 'Income, Caste, Domicile certificates and Ration services with verified checklist and SLA.',
        },
        {
          title: 'Direct Officer Outreach',
          detail: 'Formal complaint drafts ready for official email, direct call, or portal submission.',
        },
      ],
      formTitle: 'Enter SamadhanSetu',
      formSubtitle: 'Choose your preferred language and enter your details for pre-filled official complaints.',
      chooseLanguage: 'Preferred Language',
      nameLabel: 'Full Name',
      namePlaceholder: 'e.g., Aarav Kulkarni',
      phoneLabel: 'Mobile Number',
      phonePlaceholder: 'e.g., 98230 45120',
      continueCta: 'Continue to SamadhanSetu',
      orDivider: 'or try immediately',
      demoGuestCta: 'Demo Guest Login',
      demoNote: 'Signs in as Aarav Kulkarni (+91 98230 45120) for quick testing.',
      errors: {
        nameRequired: 'Please enter your full name.',
        nameTooShort: 'Name must be at least 2 characters.',
        phoneRequired: 'Please enter your 10-digit mobile number.',
        phoneInvalid: 'Enter a valid 10-digit Indian mobile number.',
      },
    },
    step1: {
      greeting: (name: string) => `Namaskar, ${name}. What civic issue can we help resolve today?`,
      subtitle:
        'Type or speak in English, Marathi, or Hindi. Include your locality or ward (e.g., Hadapsar) for precise routing.',
      inputLabel: 'Describe your civic problem or certificate need',
      inputPlaceholder:
        'Example: Blocked stormwater drainage causing severe waterlogging near Hadapsar Gaon main road since yesterday...',
      micStart: 'Speak Issue',
      micStop: 'Stop Listening',
      micListening: (locale: string) => `Listening (${locale}) — speak clearly...`,
      micUnsupported: 'Voice input is not supported in this browser. Please type your issue below.',
      micError: 'Could not capture voice input. Please check microphone permissions or type below.',
      quickSamplesTitle: 'Quick-Test Demo Samples',
      samples: [
        {
          id: 'hadapsar-drainage',
          label: 'Blocked drainage causing waterlogging near Hadapsar',
          prompt: 'Blocked drainage causing waterlogging near Hadapsar',
        },
        {
          id: 'income-certificate',
          label: 'Need Income Certificate urgently for college scholarship',
          prompt: 'Need Income Certificate urgently for college scholarship',
        },
      ],
      submitCta: 'Get SamadhanSetu Guide',
      analyzingCta: 'Analyzing Citizen Charter...',
      emptyProblemError: 'Please describe your civic issue or choose a quick sample below.',
    },
    loading: {
      title: 'Consulting Pune & Maharashtra Citizen Charter',
      subtitle: 'Identifying responsible ward office, SLA timeline, required documents, and escalation officers...',
    },
    results: {
      stage2Title: 'SamadhanSetu Civic Diagnosis',
      stage2Subtitle: 'Verified jurisdiction, service classification, and guaranteed Citizen Charter SLA.',
      detectedIssueLabel: 'Detected Issue & Summary',
      authorityLabel: 'Responsible Authority',
      wardLabel: 'Ward / Taluka',
      departmentLabel: 'Department',
      serviceLabel: 'Specific Service',
      slaLabel: 'Citizen Charter SLA Timeline',
      charterRefLabel: 'Charter Reference',
      stage3Title: 'Your Action Roadmap',
      stage3Subtitle: 'Follow these four steps, verify your checklist, and know your escalation rights.',
      roadmapTitle: 'Step-by-Step Visual Roadmap',
      checklistTitle: 'Required Documents & Action Checklist',
      checklistProgress: (checked: number, total: number) => `${checked} of ${total} ready`,
      escalationTitle: 'Official Escalation Ladder',
      escalationSubtitle: 'If the Citizen Charter SLA deadline is missed, escalate in this exact order:',
      stage4Title: 'Raise Complaint to First Point of Contact',
      stage4Subtitle: 'Reach the designated officer directly with a formal, SLA-referenced complaint or application.',
      officerLabel: 'Officer Designation',
      officeLabel: 'Ward / Office Name',
      phoneLabel: 'Official Phone',
      emailLabel: 'Official Email',
      portalLabel: 'Direct Official Portal',
      hoursLabel: 'Office Hours',
      visitPortalLink: 'Open Official Portal',
      raiseComplaintCta: 'Raise Complaint to First Point of Contact',
      proceedToRoadmapCta: 'View Action Roadmap',
      proceedToRaiseCta: 'Go to Step 4: Raise Complaint',
      editIssueCta: 'Edit Issue',
      submittedBannerTitle: 'Complaint Marked as Submitted',
      viewReceiptCta: 'View Reference Receipt',
    },
    modal: {
      title: 'Official Complaint / Application Draft',
      subtitle: 'Auto-drafted with your contact details, problem summary, and Citizen Charter SLA citation.',
      generatingTitle: 'Drafting Formal Official Application',
      generatingSubtitle: 'Formatting your complaint with officer designation and Citizen Charter SLA reference...',
      subjectLabel: 'Official Subject Line',
      bodyLabel: 'Formatted Complaint / Application Text (Editable)',
      draftLanguageNote: 'You can review or edit any detail before sending.',
      actionsHeading: 'Choose an Instant Submission Action',
      sendEmailCta: 'Send Official Email',
      callOfficerCta: 'Call First Point of Contact',
      copyAndPortalCta: 'Copy Complaint & Open Official Portal',
      copiedFeedback: 'Complaint text copied to clipboard!',
      markSubmittedCta: 'Mark as Submitted & Generate SamadhanSetu Reference ID',
      unverifiedPhoneHint: 'Verify phone at local Ward/Setu office',
      unverifiedEmailHint: 'Verify recipient email at local Ward/Setu office',
      closeLabel: 'Close modal',
      regenerateCta: 'Regenerate Draft',
    },
    receipt: {
      title: 'SamadhanSetu Tracking Receipt',
      subtitle: 'Keep this Reference ID and SLA deadline reminder for follow-up or escalation.',
      refIdLabel: 'SamadhanSetu Reference ID',
      slaDeadlineLabel: 'Exact SLA Deadline Date',
      slaReminderNote: (authority: string, deadline: string) =>
        `If your issue is not resolved by ${deadline}, escalate directly to ${authority} citing this Reference ID and the Maharashtra Right to Public Services Act.`,
      citizenLabel: 'Applicant',
      authorityLabel: 'Responsible Office',
      officerLabel: 'First Point of Contact',
      issueLabel: 'Registered Issue',
      copyReceiptCta: 'Copy Tracking Receipt',
      receiptCopied: 'Receipt copied to clipboard!',
      newIssueCta: 'Start Another Civic Issue',
      backToGuideCta: 'Back to Guide',
    },
  },

  mr: {
    brandName: 'समाधानसेतू',
    tagline: 'तुमचा वैयक्तिक AI नागरी मार्गदर्शक',
    steps: {
      1: 'समस्या सांगा',
      2: 'समाधानसेतू मार्गदर्शन',
      3: 'कृती आराखडा',
      4: 'तक्रार नोंदवा',
    },
    nav: {
      newIssue: 'नवीन समस्या',
      signOut: 'बाहेर पडा',
      languageLabel: 'भाषा',
    },
    onboarding: {
      heroEyebrow: 'पुणे आणि महाराष्ट्र नागरिकांची सनद मार्गदर्शक',
      heroTitle: 'तुमच्या नागरी समस्यांचे काही मिनिटांत अधिकृत निराकरण सुरू करा.',
      heroSubtitle:
        'तुमची महापालिका किंवा महसूल समस्या बोलून किंवा लिहून सांगा. समाधानसेतू योग्य क्षेत्रीय कार्यालय, नागरिकांची सनद (SLA) कालमर्यादा, आवश्यक कागदपत्रे सांगते आणि थेट प्रथम संपर्क अधिकाऱ्यासाठी अधिकृत अर्ज तयार करते.',
      coverageTitle: 'अधिकृत नागरिकांच्या सनदेवर आधारित',
      coverageItems: [
        {
          title: 'पुणे मनपा क्षेत्रीय कार्यालये',
          detail: 'पाणीपुरवठा, ड्रेनेज, रस्ते, कचरा आणि पथदिवे यासाठी थेट वॉर्ड अभियंत्याशी संपर्क.',
        },
        {
          title: 'हवेली तहसील व आपले सरकार',
          detail: 'उत्पन्नाचा, जातीचा, अधिवास दाखला आणि रेशन सेवेसाठी अचूक कागदपत्रे व कालमर्यादा.',
        },
        {
          title: 'थेट अधिकाऱ्यांना तक्रार',
          detail: 'अधिकृत ईमेल, थेट कॉल किंवा पोर्टलसाठी तयार केलेला औपचारिक अर्ज.',
        },
      ],
      formTitle: 'समाधानसेतूमध्ये प्रवेश करा',
      formSubtitle: 'तुमची भाषा निवडा आणि अधिकृत तक्रार अर्जासाठी तुमची माहिती भरा.',
      chooseLanguage: 'पसंतीची भाषा निवडा',
      nameLabel: 'पूर्ण नाव',
      namePlaceholder: 'उदा., आरव कुलकर्णी',
      phoneLabel: 'मोबाईल क्रमांक',
      phonePlaceholder: 'उदा., 98230 45120',
      continueCta: 'समाधानसेतू सुरू करा',
      orDivider: 'किंवा त्वरित तपासून पहा',
      demoGuestCta: 'डेमो गेस्ट लॉगिन',
      demoNote: 'त्वरित तपासणीसाठी आरव कुलकर्णी (+91 98230 45120) म्हणून लॉगिन होते.',
      errors: {
        nameRequired: 'कृपया तुमचे पूर्ण नाव प्रविष्ट करा.',
        nameTooShort: 'नाव किमान २ अक्षरांचे असावे.',
        phoneRequired: 'कृपया १० अंकी मोबाईल क्रमांक प्रविष्ट करा.',
        phoneInvalid: 'कृपया वैध १० अंकी भारतीय मोबाईल क्रमांक प्रविष्ट करा.',
      },
    },
    step1: {
      greeting: (name: string) => `नमस्कार, ${name}! आज कोणत्या नागरी समस्येसाठी मदत हवी आहे?`,
      subtitle:
        'मराठी, हिंदी किंवा इंग्रजीमध्ये लिहा किंवा बोला. अचूक कार्यालयासाठी परिसर किंवा प्रभाग (उदा., हडपसर) नमूद करा.',
      inputLabel: 'तुमची नागरी समस्या किंवा दाखल्याची गरज लिहा',
      inputPlaceholder:
        'उदाहरण: हडपसर गावाजवळ गटार तुंबल्यामुळे रस्त्यावर पाणी साचले आहे...',
      micStart: 'बोलून सांगा',
      micStop: 'ऐकणे थांबवा',
      micListening: (locale: string) => `ऐकत आहे (${locale}) — स्पष्ट बोला...`,
      micUnsupported: 'या ब्राउझरमध्ये व्हॉइस इनपुट उपलब्ध नाही. कृपया खाली समस्या लिहा.',
      micError: 'आवाज नोंदवता आला नाही. कृपया मायक्रोफोन परवानगी तपासा किंवा खाली लिहा.',
      quickSamplesTitle: 'त्वरित चाचणीसाठी नमुना समस्या',
      samples: [
        {
          id: 'hadapsar-drainage',
          label: 'हडपसरजवळ गटार तुंबल्याने पाणी साचले आहे (Hadapsar Drainage)',
          prompt: 'हडपसरजवळ गटार तुंबल्यामुळे रस्त्यावर पाणी साचले आहे',
        },
        {
          id: 'income-certificate',
          label: 'महाविद्यालयीन शिष्यवृत्तीसाठी उत्पन्नाचा दाखला तातडीने हवा आहे',
          prompt: 'महाविद्यालयीन शिष्यवृत्तीसाठी उत्पन्नाचा दाखला तातडीने हवा आहे',
        },
      ],
      submitCta: 'समाधानसेतू मार्गदर्शन मिळवा',
      analyzingCta: 'नागरिकांची सनद तपासत आहे...',
      emptyProblemError: 'कृपया तुमची समस्या लिहा किंवा खालील नमुना निवडा.',
    },
    loading: {
      title: 'पुणे व महाराष्ट्र नागरिकांची सनद तपासत आहे',
      subtitle: 'संबंधित कार्यालय, SLA कालमर्यादा, आवश्यक कागदपत्रे आणि अपील अधिकारी शोधत आहे...',
    },
    results: {
      stage2Title: 'समाधानसेतू नागरी निदान',
      stage2Subtitle: 'संबंधित प्राधिकरण, विभाग आणि नागरिकांच्या सनदेनुसार निश्चित कालमर्यादा.',
      detectedIssueLabel: 'ओळखलेली समस्या व सारांश',
      authorityLabel: 'जबाबदार प्राधिकरण',
      wardLabel: 'प्रभाग / तालुका',
      departmentLabel: 'विभाग',
      serviceLabel: 'विशिष्ट सेवा',
      slaLabel: 'नागरिकांची सनद (SLA) कालमर्यादा',
      charterRefLabel: 'सनद संदर्भ',
      stage3Title: 'तुमचा कृती आराखडा',
      stage3Subtitle: 'हे चार टप्पे पूर्ण करा, कागदपत्रे तपासा आणि विलंब झाल्यास अपीलाचा मार्ग जाणून घ्या.',
      roadmapTitle: 'टप्प्याटप्प्याने कृती आराखडा',
      checklistTitle: 'आवश्यक कागदपत्रे आणि पुढील कृती यादी',
      checklistProgress: (checked: number, total: number) => `${total} पैकी ${checked} तयार`,
      escalationTitle: 'अधिकृत अपील साखळी (Escalation Ladder)',
      escalationSubtitle: 'SLA कालमर्यादेत काम न झाल्यास या क्रमाने वरिष्ठ अधिकाऱ्यांकडे दाद मागा:',
      stage4Title: 'प्रथम संपर्क अधिकाऱ्याकडे तक्रार नोंदवा',
      stage4Subtitle: 'अधिकृत SLA संदर्भासह संबंधित अधिकाऱ्याशी थेट संपर्क साधा.',
      officerLabel: 'अधिकारी पदनाम',
      officeLabel: 'कार्यालय / प्रभाग नाव',
      phoneLabel: 'अधिकृत दूरध्वनी',
      emailLabel: 'अधिकृत ईमेल',
      portalLabel: 'अधिकृत पोर्टल संकेतस्थळ',
      hoursLabel: 'कार्यालयीन वेळ',
      visitPortalLink: 'अधिकृत पोर्टल उघडा',
      raiseComplaintCta: 'प्रथम संपर्क अधिकाऱ्याकडे तक्रार नोंदवा',
      proceedToRoadmapCta: 'कृती आराखडा पहा',
      proceedToRaiseCta: 'टप्पा ४: तक्रार नोंदवा',
      editIssueCta: 'समस्या बदला',
      submittedBannerTitle: 'तक्रार सादर म्हणून नोंदवली आहे',
      viewReceiptCta: 'संदर्भ पावती पहा',
    },
    modal: {
      title: 'अधिकृत तक्रार / अर्ज मसुदा',
      subtitle: 'तुमचे नाव, मोबाईल क्रमांक, समस्या आणि नागरिकांची सनद (SLA) संदर्भासह तयार केलेला मसुदा.',
      generatingTitle: 'औपचारिक अर्ज तयार होत आहे',
      generatingSubtitle: 'अधिकारी पदनाम आणि SLA संदर्भासह अधिकृत मसुदा तयार करत आहे...',
      subjectLabel: 'अधिकृत विषय',
      bodyLabel: 'तक्रार / अर्जाचा मजकूर (संपादनीय)',
      draftLanguageNote: 'पाठवण्यापूर्वी तुम्ही कोणताही तपशील तपासू किंवा बदलू शकता.',
      actionsHeading: 'त्वरित सादर करण्याचा पर्याय निवडा',
      sendEmailCta: 'अधिकृत ईमेल पाठवा',
      callOfficerCta: 'प्रथम संपर्क अधिकाऱ्याला कॉल करा',
      copyAndPortalCta: 'अर्ज कॉपी करा आणि पोर्टल उघडा',
      copiedFeedback: 'अर्जाचा मजकूर कॉपी झाला आहे!',
      markSubmittedCta: 'सादर केले म्हणून नोंदवा आणि समाधानसेतू संदर्भ क्रमांक मिळवा',
      unverifiedPhoneHint: 'स्थानिक प्रभाग/सेतू कार्यालयात क्रमांक तपासा',
      unverifiedEmailHint: 'स्थानिक प्रभाग/सेतू कार्यालयात ईमेल तपासा',
      closeLabel: 'बंद करा',
      regenerateCta: 'पुन्हा तयार करा',
    },
    receipt: {
      title: 'समाधानसेतू ट्रॅकिंग पावती',
      subtitle: 'पाठपुराव्यासाठी हा संदर्भ क्रमांक आणि SLA अंतिम तारीख जपून ठेवा.',
      refIdLabel: 'समाधानसेतू संदर्भ क्रमांक',
      slaDeadlineLabel: 'अचूक SLA अंतिम तारीख',
      slaReminderNote: (authority: string, deadline: string) =>
        `${deadline} पर्यंत निराकरण न झाल्यास, या संदर्भ क्रमांकासह महाराष्ट्र लोकसेवा हक्क कायद्यांतर्गत ${authority} यांच्याकडे थेट अपील करा.`,
      citizenLabel: 'अर्जदार',
      authorityLabel: 'जबाबदार कार्यालय',
      officerLabel: 'प्रथम संपर्क अधिकारी',
      issueLabel: 'नोंदवलेली समस्या',
      copyReceiptCta: 'पावती कॉपी करा',
      receiptCopied: 'पावती कॉपी झाली आहे!',
      newIssueCta: 'नवीन समस्या नोंदवा',
      backToGuideCta: 'मार्गदर्शकाकडे परत जा',
    },
  },

  hi: {
    brandName: 'समाधानसेतु',
    tagline: 'आपका व्यक्तिगत AI नागरिक मार्गदर्शक',
    steps: {
      1: 'समस्या बताएं',
      2: 'समाधानसेतु मार्गदर्शन',
      3: 'कार्य योजना',
      4: 'शिकायत दर्ज करें',
    },
    nav: {
      newIssue: 'नई समस्या',
      signOut: 'लॉग आउट',
      languageLabel: 'भाषा',
    },
    onboarding: {
      heroEyebrow: 'पुणे और महाराष्ट्र नागरिक चार्टर मार्गदर्शक',
      heroTitle: 'अपनी नागरिक समस्याओं को मिनटों में आधिकारिक कार्रवाई में बदलें।',
      heroSubtitle:
        'अपनी नगर निगम या राजस्व समस्या बोलकर या लिखकर बताएं। समाधानसेतु सही क्षेत्रीय कार्यालय, सिटीजन चार्टर SLA समय-सीमा, जरूरी दस्तावेज बताता है और सीधे प्रथम संपर्क अधिकारी के लिए औपचारिक शिकायत तैयार करता है।',
      coverageTitle: 'आधिकारिक नागरिक चार्टर नियमों पर आधारित',
      coverageItems: [
        {
          title: 'पुणे मनपा क्षेत्रीय कार्यालय',
          detail: 'पानी, ड्रेनेज, सड़कें, कचरा और स्ट्रीटलाइट के लिए सीधे वार्ड इंजीनियर तक पहुंच।',
        },
        {
          title: 'हवेली तहसील व आपले सरकार',
          detail: 'आय, जाति, निवास प्रमाण-पत्र और राशन सेवाओं के लिए सटीक दस्तावेज सूची व SLA।',
        },
        {
          title: 'अधिकारी से सीधा संपर्क',
          detail: 'आधिकारिक ईमेल, सीधी कॉल या पोर्टल के लिए तैयार औपचारिक आवेदन।',
        },
      ],
      formTitle: 'समाधानसेतु में प्रवेश करें',
      formSubtitle: 'अपनी पसंदीदा भाषा चुनें और आधिकारिक शिकायत के लिए विवरण भरें।',
      chooseLanguage: 'पसंदीदा भाषा चुनें',
      nameLabel: 'पूरा नाम',
      namePlaceholder: 'उदा., आरव कुलकर्णी',
      phoneLabel: 'मोबाइल नंबर',
      phonePlaceholder: 'उदा., 98230 45120',
      continueCta: 'समाधानसेतु में आगे बढ़ें',
      orDivider: 'या तुरंत आजमाएं',
      demoGuestCta: 'डेमो गेस्ट लॉगिन',
      demoNote: 'त्वरित परीक्षण के लिए आरव कुलकर्णी (+91 98230 45120) के रूप में लॉगिन होगा।',
      errors: {
        nameRequired: 'कृपया अपना पूरा नाम दर्ज करें।',
        nameTooShort: 'नाम कम से कम 2 अक्षरों का होना चाहिए।',
        phoneRequired: 'कृपया अपना 10 अंकों का मोबाइल नंबर दर्ज करें।',
        phoneInvalid: 'कृपया मान्य 10 अंकों का भारतीय मोबाइल नंबर दर्ज करें।',
      },
    },
    step1: {
      greeting: (name: string) => `नमस्कार, ${name}! आज किस नागरिक समस्या में हम आपकी मदद कर सकते हैं?`,
      subtitle:
        'हिंदी, मराठी या अंग्रेजी में लिखें या बोलें। सटीक कार्यालय के लिए अपना क्षेत्र या वार्ड (जैसे हडपसर) अवश्य बताएं।',
      inputLabel: 'अपनी नागरिक समस्या या प्रमाण-पत्र की आवश्यकता लिखें',
      inputPlaceholder:
        'उदाहरण: हडपसर के पास नाली जाम होने से सड़क पर पानी भर गया है...',
      micStart: 'बोलकर बताएं',
      micStop: 'सुनना बंद करें',
      micListening: (locale: string) => `सुन रहे हैं (${locale}) — स्पष्ट बोलें...`,
      micUnsupported: 'इस ब्राउज़र में वॉइस इनपुट समर्थित नहीं है। कृपया नीचे लिखें।',
      micError: 'आवाज़ रिकॉर्ड नहीं हो सकी। कृपया माइक्रोफ़ोन अनुमति जांचें या नीचे लिखें।',
      quickSamplesTitle: 'त्वरित परीक्षण के लिए उदाहरण',
      samples: [
        {
          id: 'hadapsar-drainage',
          label: 'हडपसर के पास नाली जाम होने से जलभराव (Hadapsar Drainage)',
          prompt: 'हडपसर के पास नाली जाम होने से सड़क पर जलभराव हो गया है',
        },
        {
          id: 'income-certificate',
          label: 'कॉलेज छात्रवृत्ति के लिए आय प्रमाण-पत्र तुरंत चाहिए',
          prompt: 'कॉलेज छात्रवृत्ति के लिए आय प्रमाण-पत्र तुरंत चाहिए',
        },
      ],
      submitCta: 'समाधानसेतु मार्गदर्शन प्राप्त करें',
      analyzingCta: 'नागरिक चार्टर का विश्लेषण हो रहा है...',
      emptyProblemError: 'कृपया अपनी समस्या लिखें या नीचे दिए गए उदाहरण चुनें।',
    },
    loading: {
      title: 'पुणे और महाराष्ट्र नागरिक चार्टर की जांच हो रही है',
      subtitle: 'जिम्मेदार वार्ड कार्यालय, SLA समय-सीमा, दस्तावेज सूची और अपील अधिकारी खोजे जा रहे हैं...',
    },
    results: {
      stage2Title: 'समाधानसेतु नागरिक निदान',
      stage2Subtitle: 'संबंधित प्राधिकरण, विभाग और नागरिक चार्टर SLA समय-सीमा।',
      detectedIssueLabel: 'पहचानी गई समस्या और सारांश',
      authorityLabel: 'जिम्मेदार प्राधिकरण',
      wardLabel: 'वार्ड / तालुका',
      departmentLabel: 'विभाग',
      serviceLabel: 'विशिष्ट सेवा',
      slaLabel: 'नागरिक चार्टर SLA समय-सीमा',
      charterRefLabel: 'चार्टर संदर्भ',
      stage3Title: 'आपकी कार्य योजना',
      stage3Subtitle: 'इन चार चरणों का पालन करें, दस्तावेज जांचें और देरी होने पर अपील के अधिकार जानें।',
      roadmapTitle: 'चरण-दर-चरण कार्य योजना',
      checklistTitle: 'आवश्यक दस्तावेज और कार्य सूची',
      checklistProgress: (checked: number, total: number) => `${total} में से ${checked} तैयार`,
      escalationTitle: 'आधिकारिक अपील सीढ़ी (Escalation Ladder)',
      escalationSubtitle: 'यदि SLA समय-सीमा चूक जाए, तो इस क्रम में वरिष्ठ अधिकारियों से अपील करें:',
      stage4Title: 'प्रथम संपर्क अधिकारी को शिकायत भेजें',
      stage4Subtitle: 'आधिकारिक SLA संदर्भ के साथ नामित अधिकारी से सीधा संपर्क करें।',
      officerLabel: 'अधिकारी पदनाम',
      officeLabel: 'वार्ड / कार्यालय का नाम',
      phoneLabel: 'आधिकारिक फ़ोन',
      emailLabel: 'आधिकारिक ईमेल',
      portalLabel: 'सीधा आधिकारिक पोर्टल',
      hoursLabel: 'कार्यालय समय',
      visitPortalLink: 'आधिकारिक पोर्टल खोलें',
      raiseComplaintCta: 'प्रथम संपर्क अधिकारी को शिकायत भेजें',
      proceedToRoadmapCta: 'कार्य योजना देखें',
      proceedToRaiseCta: 'चरण 4: शिकायत दर्ज करें',
      editIssueCta: 'समस्या बदलें',
      submittedBannerTitle: 'शिकायत दर्ज के रूप में चिह्नित',
      viewReceiptCta: 'संदर्भ रसीद देखें',
    },
    modal: {
      title: 'आधिकारिक शिकायत / आवेदन प्रारूप',
      subtitle: 'आपके नाम, मोबाइल नंबर, समस्या और नागरिक चार्टर SLA संदर्भ के साथ तैयार।',
      generatingTitle: 'औपचारिक आवेदन तैयार किया जा रहा है',
      generatingSubtitle: 'अधिकारी पदनाम और SLA संदर्भ के साथ आपका आवेदन तैयार हो रहा है...',
      subjectLabel: 'आधिकारिक विषय',
      bodyLabel: 'शिकायत / आवेदन का पाठ (संपादन योग्य)',
      draftLanguageNote: 'भेजने से पहले आप किसी भी विवरण की समीक्षा या संपादन कर सकते हैं।',
      actionsHeading: 'तुरंत भेजने का विकल्प चुनें',
      sendEmailCta: 'आधिकारिक ईमेल भेजें',
      callOfficerCta: 'प्रथम संपर्क अधिकारी को कॉल करें',
      copyAndPortalCta: 'शिकायत कॉपी करें और पोर्टल खोलें',
      copiedFeedback: 'शिकायत का पाठ क्लिपबोर्ड पर कॉपी हो गया!',
      markSubmittedCta: 'दर्ज के रूप में चिह्नित करें और समाधानसेतु संदर्भ ID बनाएं',
      unverifiedPhoneHint: 'स्थानीय वार्ड/सेतु कार्यालय में नंबर सत्यापित करें',
      unverifiedEmailHint: 'स्थानीय वार्ड/सेतु कार्यालय में ईमेल सत्यापित करें',
      closeLabel: 'बंद करें',
      regenerateCta: 'पुनः तैयार करें',
    },
    receipt: {
      title: 'समाधानसेतु ट्रैकिंग रसीद',
      subtitle: 'फॉलो-अप या अपील के लिए इस संदर्भ ID और SLA अंतिम तिथि को सुरक्षित रखें।',
      refIdLabel: 'समाधानसेतु संदर्भ ID',
      slaDeadlineLabel: 'सटीक SLA अंतिम तिथि',
      slaReminderNote: (authority: string, deadline: string) =>
        `यदि ${deadline} तक समाधान नहीं होता है, तो इस संदर्भ ID के साथ महाराष्ट्र लोक सेवा अधिकार अधिनियम के तहत सीधे ${authority} से अपील करें।`,
      citizenLabel: 'आवेदक',
      authorityLabel: 'जिम्मेदार कार्यालय',
      officerLabel: 'प्रथम संपर्क अधिकारी',
      issueLabel: 'दर्ज समस्या',
      copyReceiptCta: 'रसीद कॉपी करें',
      receiptCopied: 'रसीद कॉपी हो गई!',
      newIssueCta: 'नई नागरिक समस्या दर्ज करें',
      backToGuideCta: 'मार्गदर्शक पर वापस जाएं',
    },
  },
};

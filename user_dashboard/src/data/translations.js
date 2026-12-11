export const LANGUAGES = [
  { code: 'en', label: 'English', nativeLabel: 'English', speechLang: 'en-IN' },
  { code: 'te', label: 'Telugu', nativeLabel: 'తెలుగు', speechLang: 'te-IN' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी', speechLang: 'hi-IN' },
];

export const translations = {
  en: {
    brand: 'PUSHKARA MITRA',
    tagline: 'Your Trusted Companion for Godavari Pushkaralu 2027',
    nav: {
      home: 'Home',
      assistant: 'AI Voice Assistant',
      info: 'Pilgrim Information',
      helpdesk: 'Helpdesk',
      about: 'About Us',
    },
    hero: {
      badge: 'Godavari Pushkaralu 2027 • Multilingual Pilgrim Portal',
      title: 'PUSHKARA MITRA',
      tagline: 'Your Trusted Companion for Godavari Pushkaralu 2027',
      intro:
        'Helping pilgrims effortlessly access verified festival guidance, ghat directions, medical aid, and essential facilities through Voice, Text, WhatsApp, and Phone assistance in English, తెలుగు, and हिन्दी.',
      ctaAssistant: 'Talk to AI Assistant',
      ctaInfo: 'Explore Pilgrim Information',
      quickPills: [
        { label: 'Festival Overview', target: 'festival-intro' },
        { label: 'Bathing Ghats', target: 'pilgrim-info' },
        { label: 'Medical & Water', target: 'pilgrim-info' },
        { label: 'How It Works', target: 'system-workflow' },
        { label: 'Helpdesk', target: 'helpdesk' },
      ],
      notice: 'Official festival dates & helpline numbers will be updated upon government notification.',
    },
    festivalIntro: {
      eyebrow: 'Sacred Confluence along the River Godavari',
      title: 'Welcome to Godavari Pushkaralu 2027',
      p1: 'Godavari Pushkaralu is a deeply revered spiritual festival celebrated once every twelve years along the sacred banks of the River Godavari. Millions of devotees gather for holy snanam (ritual bathing), ancestral prayers, and community harmony.',
      p2: 'Pushkara Mitra is designed with warmth, clarity, and accessibility—especially for elderly pilgrims and first-time visitors—so every devotee can receive trustworthy guidance in their own language.',
      placeholders: [
        { label: 'Official Festival Dates', value: 'To Be Announced (Official Schedule Awaited)' },
        { label: 'Primary River Belt', value: 'Godavari Basin Ghats (Verified List Pending)' },
        { label: 'Assistance Availability', value: '24×7 Multilingual Support Portal (Demo)' },
      ],
    },
    assistance: {
      eyebrow: 'Accessible for Every Pilgrim',
      title: 'How Pushkara Mitra Helps You',
      subtitle:
        'Whether you prefer speaking on a smartphone, sending a WhatsApp voice note, or calling from a basic phone, one unified companion supports you.',
      cards: [
        {
          id: 'website',
          title: 'Website Assistance',
          badge: 'Voice & Text',
          description:
            'Speak directly using your microphone or type simple questions in English, Telugu, or Hindi for instant, easy-to-read answers with audio playback.',
          action: 'Open AI Voice Assistant',
          placeholderNote: 'Live Interactive Demo Available Below',
        },
        {
          id: 'whatsapp',
          title: 'WhatsApp Assistance',
          badge: 'Messages & Voice Notes',
          description:
            'Send text messages or short voice notes in your mother tongue to receive ghat directions, facility info, and quick alerts right inside WhatsApp.',
          action: 'View Integration Flow',
          placeholderNote: 'WhatsApp Helpline: +91-XXXX-XXXXXX (Placeholder)',
        },
        {
          id: 'phone',
          title: 'Phone Assistance',
          badge: 'Toll-Free Voice Call',
          description:
            'Designed for elderly pilgrims and feature-phone users with no internet needed. Call and speak naturally to get guided voice responses.',
          action: 'View Call Workflow',
          placeholderNote: 'Toll-Free Helpline: 1800-XXX-XXXX (Placeholder)',
        },
      ],
    },
    languagesSection: {
      eyebrow: 'Speak in Your Mother Tongue',
      title: 'Multilingual Support Built for Clarity',
      subtitle:
        'Select your preferred language anytime from the top bar or click below to preview the portal in English, Telugu, or Hindi.',
    },
    voiceAssistant: {
      eyebrow: 'Interactive Frontend Demo • Inspired by Conversational Voice AI',
      title: 'AI Voice & Text Assistant',
      subtitle:
        'Tap the microphone to speak or choose a quick question below. Responses can also be read aloud for elderly pilgrims.',
      speakTab: 'Speak',
      chatTab: 'Chat',
      welcomeHeading: "Ask me anything. I'm here to help.",
      welcomeMessage:
        'Namaskaram! I am Pushkara Mitra, your festival companion for Godavari Pushkaralu 2027. You can ask about bathing ghats, medical aid, drinking water, buses, or parking in English, తెలుగు, or हिन्दी.',
      selectedLangLabel: 'Selected Language',
      listeningText: 'Listening... Please speak clearly',
      tapMicHint: 'Tap microphone to speak',
      inputPlaceholder: 'Type your question here (e.g., Where is the nearest drinking water facility?)...',
      sendBtn: 'Send',
      playAudio: 'Listen',
      stopAudio: 'Stop',
      demoBadge: 'Frontend Demo Mode — Sample Responses (Ready for AI Backend)',
      speechUnavailable:
        'Voice input (SpeechRecognition) is not supported in this browser. Text chat and sample voice demo remain fully usable below.',
      simulateVoiceBtn: 'Try Sample Voice Query',
      exampleHeading: 'Common Pilgrim Questions',
      examples: [
        'Where are the bathing ghats?',
        'Where can I find medical help?',
        'Where is the nearest drinking water facility?',
        'How can I reach the bus station?',
        'Where are the parking facilities?',
      ],
    },
    pilgrimInfo: {
      eyebrow: 'Essential Festival Services',
      title: 'Pilgrim Information Directory',
      subtitle:
        'Search verified-format facility guides designed for quick reading. Tap "View Details" on any card for elderly-friendly guidance.',
      searchPlaceholder: 'Search facilities (e.g., ghats, medical, water, toilets, parking)...',
      allCategories: 'All Facilities',
      viewDetails: 'View Details',
      askAboutThis: 'Ask AI Assistant About This',
      noResults: 'No matching facilities found. Try clearing your search or ask the AI Assistant.',
      mapTitle: 'Festival Location & Ghat Locator (Placeholder)',
      mapBadge: 'Placeholder Map — Awaiting Official 2027 GIS Data',
      mapDesc:
        'Real ghat coordinates, medical camp pins, and live crowd indicators will appear here once official Godavari Pushkaralu 2027 government location datasets are published. Sample markers shown below are illustrative placeholders only.',
    },
    workflow: {
      eyebrow: 'Unified Multilingual Architecture • About Us',
      title: 'One Assistant. Three Ways to Connect.',
      subtitle:
        'Pushkara Mitra brings Website, WhatsApp, and Phone Call channels into one verified assistance system—ensuring consistent, trustworthy answers and seamless human backup.',
      channels: [
        { title: 'WEBSITE', detail: 'Voice and Text Assistance' },
        { title: 'WHATSAPP', detail: 'Messages and Voice Notes' },
        { title: 'PHONE CALL', detail: 'Voice-Based Assistance' },
      ],
      pipeline: [
        { title: 'COMMON AI BACKEND', detail: 'Understands Telugu, Hindi & English speech or text' },
        { title: 'VERIFIED FESTIVAL INFORMATION DATABASE', detail: 'Official ghat, medical, transport & facility records' },
        { title: "ANSWER IN PILGRIM'S PREFERRED LANGUAGE", detail: 'Clear text & natural voice reply for every visitor' },
      ],
      escalationTitle: 'Human Helpdesk Safety Net',
      escalationDesc:
        'If the AI assistant cannot answer a question with confidence, it is automatically forwarded to a trained human volunteer at the Helpdesk.',
    },
    helpdesk: {
      eyebrow: 'Volunteer & Administrator Workspace • Demo Data',
      title: 'Helpdesk Operations Dashboard',
      subtitle:
        'Monitor incoming pilgrim queries across Website, WhatsApp, and Phone, respond to unresolved requests, and keep verified festival information up to date.',
      demoNotice: 'Demonstration Mode: All metrics, requests, and updates shown below are sample data for preview.',
      kpis: {
        total: 'Total Requests',
        pending: 'Pending Requests',
        resolved: 'Resolved Requests',
        unanswered: 'Unanswered Questions',
      },
      searchPlaceholder: 'Search requests by ID, question, or category...',
      viewRespond: 'View & Respond',
      updateInfoTitle: 'Update Verified Pilgrim Information',
      unresolvedTitle: 'Unresolved Questions Needing Human Assistance',
    },
    footer: {
      aboutHeading: 'About Pushkara Mitra',
      aboutText:
        'An inclusive, multilingual pilgrim assistance concept built for Godavari Pushkaralu 2027—bridging voice AI, WhatsApp, phone support, and human volunteers.',
      contactsHeading: 'Helpline & Contact Placeholders',
      linksHeading: 'Quick Navigation',
      disclaimer:
        'Notice: This is a frontend demonstration portal. Official Godavari Pushkaralu 2027 dates, ghat schedules, and government helpline numbers are shown as editable placeholders until officially announced.',
    },
  },
  te: {
    brand: 'పుష్కర మిత్ర',
    tagline: 'గోదావరి పుష్కరాలు 2027 కోసం మీ విశ్వసనీయ సహాయకుడు',
    nav: {
      home: 'హోమ్',
      assistant: 'AI వాయిస్ అసిస్టెంట్',
      info: 'యాత్రికుల సమాచారం',
      helpdesk: 'హెల్ప్‌డెస్క్',
      about: 'మా గురించి',
    },
    hero: {
      badge: 'గోదావరి పుష్కరాలు 2027 • బహుభాషా యాత్రికుల పోర్టల్',
      title: 'PUSHKARA MITRA • పుష్కర మిత్ర',
      tagline: 'గోదావరి పుష్కరాలు 2027 కోసం మీ విశ్వసనీయ సహాయకుడు',
      intro:
        'వాయిస్, టెక్స్ట్, వాట్సాప్ మరియు ఫోన్ కాల్ ద్వారా ఇంగ్లీష్, తెలుగు మరియు హిందీలో ధృవీకరించబడిన పండుగ సమాచారం, ఘాట్ల వివరాలు, వైద్య సహాయం మరియు సదుపాయాలను యాత్రికులకు సులభంగా అందిస్తుంది.',
      ctaAssistant: 'AI అసిస్టెంట్‌తో మాట్లాడండి',
      ctaInfo: 'యాత్రికుల సమాచారం చూడండి',
      quickPills: [
        { label: 'పండుగ పరిచయం', target: 'festival-intro' },
        { label: 'స్నాన ఘాట్లు', target: 'pilgrim-info' },
        { label: 'వైద్యం & నీరు', target: 'pilgrim-info' },
        { label: 'పనిచేసే విధానం', target: 'system-workflow' },
        { label: 'హెల్ప్‌డెస్క్', target: 'helpdesk' },
      ],
      notice: 'అధికారిక పండుగ తేదీలు & హెల్ప్‌లైన్ నంబర్లు ప్రభుత్వ ప్రకటన తర్వాత నవీకరించబడతాయి.',
    },
    festivalIntro: {
      eyebrow: 'పవిత్ర గోదావరి నదీ తీరంలో మహా పుణ్య సంగమం',
      title: 'గోదావరి పుష్కరాలు 2027 కు స్వాగతం',
      p1: 'గోదావరి పుష్కరాలు పన్నెండేళ్లకు ఒకసారి పవిత్ర గోదావరి నదీ తీరంలో జరుపుకునే అత్యంత పవిత్రమైన ఆధ్యాత్మిక ఉత్సవం. కోట్లాది మంది భక్తులు పుణ్యస్నానాలు, పితృదేవతల ప్రార్థనలు మరియు భక్తితో తరలివస్తారు.',
      p2: 'వృద్ధులు మరియు మొదటిసారి వచ్చే యాత్రికులు కూడా ఎలాంటి ఇబ్బంది లేకుండా తమ సొంత భాషలో స్పష్టమైన సమాచారం పొందేలా పుష్కర మిత్ర రూపొందించబడింది.',
      placeholders: [
        { label: 'అధికారిక పండుగ తేదీలు', value: 'ప్రకటించాల్సి ఉంది (అధికారిక షెడ్యూల్ కోసం వేచి ఉంది)' },
        { label: 'ప్రధాన నదీ తీర ప్రాంతం', value: 'గోదావరి తీర ఘాట్లు (ధృవీకరించిన జాబితా రావాల్సి ఉంది)' },
        { label: 'సహాయ లభ్యత', value: '24×7 బహుభాషా సహాయ పోర్టల్ (డెమో)' },
      ],
    },
    assistance: {
      eyebrow: 'ప్రతి యాత్రికుడికి సులభమైన సహాయం',
      title: 'పుష్కర మిత్ర మీకు ఎలా సహాయపడుతుంది',
      subtitle:
        'స్మార్ట్‌ఫోన్‌లో మాట్లాడినా, వాట్సాప్ వాయిస్ నోట్ పంపినా, లేదా సాధారణ ఫోన్ నుండి కాల్ చేసినా ఒకే వ్యవస్థ మీకు సహాయం చేస్తుంది.',
      cards: [
        {
          id: 'website',
          title: 'వెబ్‌సైట్ సహాయం',
          badge: 'వాయిస్ & టెక్స్ట్',
          description:
            'మైక్రోఫోన్ ద్వారా తెలుగు, హిందీ లేదా ఇంగ్లీష్‌లో మాట్లాడి లేదా టైప్ చేసి వెంటనే స్పష్టమైన సమాధానం మరియు ఆడియో వివరణ పొందండి.',
          action: 'AI వాయిస్ అసిస్టెంట్ తెరవండి',
          placeholderNote: 'లైవ్ డెమో క్రింద అందుబాటులో ఉంది',
        },
        {
          id: 'whatsapp',
          title: 'వాట్సాప్ సహాయం',
          badge: 'మెసేజ్‌లు & వాయిస్ నోట్స్',
          description:
            'మీ మాతృభాషలో టెక్స్ట్ లేదా వాయిస్ నోట్ పంపి ఘాట్ల దారులు, సదుపాయాల వివరాలు మరియు ముఖ్య సూచనలను వాట్సాప్‌లోనే పొందండి.',
          action: 'కనెక్షన్ విధానం చూడండి',
          placeholderNote: 'వాట్సాప్ నంబర్: +91-XXXX-XXXXXX (ప్లేస్‌హోల్డర్)',
        },
        {
          id: 'phone',
          title: 'ఫోన్ కాల్ సహాయం',
          badge: 'టోల్-ఫ్రీ వాయిస్ కాల్',
          description:
            'ఇంటర్నెట్ లేని సాధారణ ఫోన్‌లు వాడే వృద్ధులు మరియు భక్తుల కోసం ప్రత్యేకంగా రూపొందించబడింది. కాల్ చేసి మాట్లాడితే చాలు.',
          action: 'కాల్ విధానం చూడండి',
          placeholderNote: 'టోల్-ఫ్రీ హెల్ప్‌లైన్: 1800-XXX-XXXX (ప్లేస్‌హోల్డర్)',
        },
      ],
    },
    languagesSection: {
      eyebrow: 'మీ మాతృభాషలో మాట్లాడండి',
      title: 'స్పష్టత కోసం బహుభాషా మద్దతు',
      subtitle:
        'పైనున్న బార్ నుండి లేదా క్రింది బటన్ల ద్వారా English, తెలుగు లేదా हिन्दी భాషను ఎంచుకోండి.',
    },
    voiceAssistant: {
      eyebrow: 'ఇంటరాక్టివ్ ఫ్రంట్‌ఎండ్ డెమో • వాయిస్ AI',
      title: 'AI వాయిస్ & టెక్స్ట్ అసిస్టెంట్',
      subtitle:
        'మాట్లాడటానికి మైక్రోఫోన్ నొక్కండి లేదా క్రింది ప్రశ్నలలో ఒకదాన్ని ఎంచుకోండి. వృద్ధుల కోసం సమాధానాలను ఆడియోలో వినవచ్చు.',
      speakTab: 'మాట్లాడండి',
      chatTab: 'చాట్',
      welcomeHeading: 'ఏదైనా అడగండి. సహాయం చేయడానికి నేను ఉన్నాను.',
      welcomeMessage:
        'నమస్కారం! నేను పుష్కర మిత్ర, గోదావరి పుష్కరాలు 2027 కోసం మీ సహాయకుడిని. స్నాన ఘాట్లు, వైద్య సహాయం, తాగునీరు, బస్సులు లేదా పార్కింగ్ గురించి అడగండి.',
      selectedLangLabel: 'ఎంచుకున్న భాష',
      listeningText: 'వింటున్నాను... దయచేసి స్పష్టంగా మాట్లాడండి',
      tapMicHint: 'మాట్లాడటానికి మైక్ నొక్కండి',
      inputPlaceholder: 'మీ ప్రశ్నను ఇక్కడ టైప్ చేయండి (ఉదా: సమీపంలో తాగునీరు ఎక్కడ ఉంది?)...',
      sendBtn: 'పంపండి',
      playAudio: 'వినండి',
      stopAudio: 'ఆపండి',
      demoBadge: 'ఫ్రంట్‌ఎండ్ డెమో మోడ్ — నమూనా సమాధానాలు',
      speechUnavailable:
        'ఈ బ్రౌజర్‌లో వాయిస్ గుర్తింపు అందుబాటులో లేదు. మీరు టెక్స్ట్ చాట్ మరియు నమూనా ప్రశ్నలను ఉపయోగించవచ్చు.',
      simulateVoiceBtn: 'నమూనా వాయిస్ ప్రశ్న ప్రయత్నించండి',
      exampleHeading: 'యాత్రికులు తరచుగా అడిగే ప్రశ్నలు',
      examples: [
        'స్నాన ఘాట్లు ఎక్కడ ఉన్నాయి?',
        'వైద్య సహాయం ఎక్కడ లభిస్తుంది?',
        'సమీపంలోని తాగునీటి సదుపాయం ఎక్కడ ఉంది?',
        'బస్ స్టేషన్‌కు ఎలా చేరుకోవాలి?',
        'పార్కింగ్ సదుపాయాలు ఎక్కడ ఉన్నాయి?',
      ],
    },
    pilgrimInfo: {
      eyebrow: 'ముఖ్యమైన పండుగ సేవలు',
      title: 'యాత్రికుల సమాచార కేంద్రం',
      subtitle:
        'సదుపాయాలను శోధించండి మరియు పూర్తి వివరాల కోసం "వివరాలు చూడండి" నొక్కండి.',
      searchPlaceholder: 'సదుపాయాలను శోధించండి (ఉదా: ఘాట్లు, వైద్యం, నీరు, టాయిలెట్లు)...',
      allCategories: 'అన్ని సదుపాయాలు',
      viewDetails: 'వివరాలు చూడండి',
      askAboutThis: 'దీని గురించి AI ని అడగండి',
      noResults: 'సరిపోయే సదుపాయాలు కనుగొనబడలేదు. శోధనను మార్చి ప్రయత్నించండి.',
      mapTitle: 'పండుగ ప్రాంతం & ఘాట్ల మ్యాప్ (ప్లేస్‌హోల్డర్)',
      mapBadge: 'ప్లేస్‌హోల్డర్ మ్యాప్ — 2027 అధికారిక డేటా కోసం వేచి ఉంది',
      mapDesc:
        'అధికారిక గోదావరి పుష్కరాలు 2027 GIS డేటా విడుదలైన తర్వాత అసలైన ఘాట్లు మరియు వైద్య శిబిరాల స్థానాలు ఇక్కడ కనిపిస్తాయి.',
    },
    workflow: {
      eyebrow: 'సమైక్య బహుభాషా వ్యవస్థ • మా గురించి',
      title: 'ఒకే అసిస్టెంట్. కనెక్ట్ అవ్వడానికి మూడు మార్గాలు.',
      subtitle:
        'వెబ్‌సైట్, వాట్సాప్ మరియు ఫోన్ కాల్ ద్వారా వచ్చే ప్రశ్నలన్నీ ఒకే AI మరియు ధృవీకరించబడిన సమాచార కేంద్రానికి అనుసంధానమవుతాయి.',
      channels: [
        { title: 'వెబ్‌సైట్', detail: 'వాయిస్ మరియు టెక్స్ట్ సహాయం' },
        { title: 'వాట్సాప్', detail: 'మెసేజ్‌లు మరియు వాయిస్ నోట్స్' },
        { title: 'ఫోన్ కాల్', detail: 'వాయిస్ ఆధారిత సహాయం' },
      ],
      pipeline: [
        { title: 'COMMON AI BACKEND', detail: 'తెలుగు, హిందీ & ఇంగ్లీష్‌ను అర్థం చేసుకుంటుంది' },
        { title: 'ధృవీకరించబడిన పండుగ సమాచార డేటాబేస్', detail: 'ఘాట్లు, వైద్యం, రవాణా & వసతి వివరాలు' },
        { title: 'యాత్రికుడి భాషలో సమాధానం', detail: 'స్పష్టమైన టెక్స్ట్ & వాయిస్ సమాధానం' },
      ],
      escalationTitle: 'హ్యూమన్ హెల్ప్‌డెస్క్ భరోసా',
      escalationDesc:
        'AI అసిస్టెంట్ సమాధానం ఇవ్వలేని ప్రశ్నలు వెంటనే హెల్ప్‌డెస్క్‌లోని మానవ వాలంటీర్లకు పంపబడతాయి.',
    },
    helpdesk: {
      eyebrow: 'వాలంటీర్లు & నిర్వాహకుల డ్యాష్‌బోర్డ్ • డెమో డేటా',
      title: 'హెల్ప్‌డెస్క్ నిర్వహణ డ్యాష్‌బోర్డ్',
      subtitle:
        'వెబ్‌సైట్, వాట్సాప్ మరియు ఫోన్ ద్వారా వచ్చిన యాత్రికుల అభ్యర్థనలను పరిశీలించి తక్షణ సమాధానం ఇవ్వండి.',
      demoNotice: 'డెమో మోడ్: ఇక్కడ కనిపించే సంఖ్యలు మరియు అభ్యర్థనలు ప్రదర్శన కోసం ఉంచిన నమూనా డేటా మాత్రమే.',
      kpis: {
        total: 'మొత్తం అభ్యర్థనలు',
        pending: 'పెండింగ్ అభ్యర్థనలు',
        resolved: 'పరిష్కరించినవి',
        unanswered: 'సమాధానం లేని ప్రశ్నలు',
      },
      searchPlaceholder: 'ID, ప్రశ్న లేదా వర్గం ద్వారా వెతకండి...',
      viewRespond: 'చూడండి & స్పందించండి',
      updateInfoTitle: 'ధృవీకరించిన సమాచారాన్ని నవీకరించండి',
      unresolvedTitle: 'మానవ సహాయం అవసరమైన ప్రశ్నలు',
    },
    footer: {
      aboutHeading: 'పుష్కర మిత్ర గురించి',
      aboutText:
        'గోదావరి పుష్కరాలు 2027 కోసం రూపొందించబడిన బహుభాషా యాత్రికుల సహాయ వేదిక.',
      contactsHeading: 'సంప్రదింపు వివరాలు (ప్లేస్‌హోల్డర్స్)',
      linksHeading: 'త్వరిత లింకులు',
      disclaimer:
        'గమనిక: ఇది ఫ్రంట్‌ఎండ్ డెమో పోర్టల్. అధికారిక తేదీలు మరియు ఫోన్ నంబర్లు ప్రభుత్వ ప్రకటన తర్వాత చేర్చబడతాయి.',
    },
  },
  hi: {
    brand: 'पुष्कर मित्र',
    tagline: 'गोदावरी पुष्करालु 2027 के लिए आपका विश्वसनीय साथी',
    nav: {
      home: 'होम',
      assistant: 'AI वॉइस असिस्टेंट',
      info: 'यात्री जानकारी',
      helpdesk: 'हेल्पडेस्क',
      about: 'हमारे बारे में',
    },
    hero: {
      badge: 'गोदावरी पुष्करालु 2027 • बहुभाषी यात्री सहायता पोर्टल',
      title: 'PUSHKARA MITRA • पुष्कर मित्र',
      tagline: 'गोदावरी पुष्करालु 2027 के लिए आपका विश्वसनीय साथी',
      intro:
        'वॉइस, टेक्स्ट, व्हाट्सएप और फोन सहायता के माध्यम से अंग्रेज़ी, తెలుగు और हिन्दी में स्नान घाट, चिकित्सा सहायता, पेयजल और परिवहन की विश्वसनीय जानकारी प्राप्त करें।',
      ctaAssistant: 'AI असिस्टेंट से बात करें',
      ctaInfo: 'यात्री जानकारी देखें',
      quickPills: [
        { label: 'उत्सव परिचय', target: 'festival-intro' },
        { label: 'स्नान घाट', target: 'pilgrim-info' },
        { label: 'चिकित्सा और जल', target: 'pilgrim-info' },
        { label: 'सिस्टम कैसे काम करता है', target: 'system-workflow' },
        { label: 'हेल्पडेस्क', target: 'helpdesk' },
      ],
      notice: 'आधिकारिक तिथियां और हेल्पलाइन नंबर सरकारी घोषणा के बाद अपडेट किए जाएंगे।',
    },
    festivalIntro: {
      eyebrow: 'पावन गोदावरी तट पर आध्यात्मिक संगम',
      title: 'गोदावरी पुष्करालु 2027 में आपका स्वागत है',
      p1: 'गोदावरी पुष्करालु प्रत्येक बारह वर्ष में पवित्र गोदावरी नदी के तट पर मनाया जाने वाला एक अत्यंत पावन पर्व है, जहाँ लाखों श्रद्धालु पवित्र स्नान और प्रार्थना के लिए एकत्रित होते हैं।',
      p2: 'पुष्कर मित्र को विशेष रूप से बुज़ुर्ग यात्रियों और पहली बार आने वाले श्रद्धालुओं की सुविधा को ध्यान में रखकर सरल और स्पष्ट बनाया गया है।',
      placeholders: [
        { label: 'आधिकारिक उत्सव तिथियां', value: 'घोषणा प्रतीक्षित (आधिकारिक कार्यक्रम जल्द)' },
        { label: 'मुख्य नदी क्षेत्र', value: 'गोदावरी बेसिन घाट (सत्यापित सूची प्रतीक्षित)' },
        { label: 'सहायता उपलब्धता', value: '24×7 बहुभाषी सहायता पोर्टल (डेमो)' },
      ],
    },
    assistance: {
      eyebrow: 'हर श्रद्धालु के लिए सहज पहुँच',
      title: 'पुष्कर मित्र आपकी कैसे मदद करता है',
      subtitle:
        'चाहे आप वेबसाइट पर बोलकर पूछें, व्हाट्सएप पर वॉइस नोट भेजें या साधारण फोन से कॉल करें—एक ही प्रणाली आपकी सहायता करती है।',
      cards: [
        {
          id: 'website',
          title: 'वेबसाइट सहायता',
          badge: 'वॉइस और टेक्स्ट',
          description:
            'माइक्रोफोन पर बोलकर या टाइप करके अंग्रेज़ी, तेलुगु या हिन्दी में तुरंत सरल उत्तर और ऑडियो सुनने की सुविधा प्राप्त करें।',
          action: 'AI वॉइस असिस्टेंट खोलें',
          placeholderNote: 'नीचे लाइव इंटरैक्टिव डेमो उपलब्ध है',
        },
        {
          id: 'whatsapp',
          title: 'व्हाट्सएप सहायता',
          badge: 'मैसेज और वॉइस नोट',
          description:
            'अपनी भाषा में मैसेज या छोटा वॉइस नोट भेजकर घाटों का रास्ता और सुविधाओं की जानकारी सीधे व्हाट्सएप पर पाएं।',
          action: 'कार्यप्रणाली देखें',
          placeholderNote: 'व्हाट्सएप नंबर: +91-XXXX-XXXXXX (प्लेसहोल्डर)',
        },
        {
          id: 'phone',
          title: 'फोन कॉल सहायता',
          badge: 'टोल-फ्री वॉइस कॉल',
          description:
            'बिना इंटरनेट वाले साधारण फोन और बुज़ुर्ग यात्रियों के लिए विशेष सुविधा। कॉल करें और बोलकर जानकारी प्राप्त करें।',
          action: 'कॉल प्रक्रिया देखें',
          placeholderNote: 'टोल-फ्री हेल्पलाइन: 1800-XXX-XXXX (प्लेसहोल्डर)',
        },
      ],
    },
    languagesSection: {
      eyebrow: 'अपनी मातृभाषा में संवाद करें',
      title: 'स्पष्टता के लिए बहुभाषी समर्थन',
      subtitle:
        'ऊपर दिए गए विकल्प या नीचे के बटन से English, తెలుగు या हिन्दी में पोर्टल देखें।',
    },
    voiceAssistant: {
      eyebrow: 'इंटरैक्टिव फ्रंटएंड डेमो • वॉइस AI',
      title: 'AI वॉइस और टेक्स्ट असिस्टेंट',
      subtitle:
        'बोलने के लिए माइक्रोफोन दबाएं या नीचे दिए गए उदाहरण प्रश्नों में से चुनें। बुज़ुर्ग यात्रियों के लिए उत्तर सुनने की सुविधा भी है।',
      speakTab: 'बोलें',
      chatTab: 'चैट',
      welcomeHeading: 'कुछ भी पूछें। मैं मदद के लिए यहाँ हूँ।',
      welcomeMessage:
        'नमस्कार! मैं पुष्कर मित्र हूँ, गोदावरी पुष्करालु 2027 के लिए आपका साथी। आप स्नान घाट, चिकित्सा सहायता, पेयजल, बस या पार्किंग के बारे में पूछ सकते हैं।',
      selectedLangLabel: 'चयनित भाषा',
      listeningText: 'सुन रहा हूँ... कृपया स्पष्ट बोलें',
      tapMicHint: 'बोलने के लिए माइक दबाएं',
      inputPlaceholder: 'अपना प्रश्न यहाँ लिखें (जैसे: सबसे नज़दीकी पेयजल सुविधा कहाँ है?)...',
      sendBtn: 'भेजें',
      playAudio: 'सुनें',
      stopAudio: 'रोकें',
      demoBadge: 'फ्रंटएंड डेमो मोड — नमूना उत्तर (बैकएंड एकीकरण के लिए तैयार)',
      speechUnavailable:
        'इस ब्राउज़र में वॉइस पहचान उपलब्ध नहीं है। आप नीचे टेक्स्ट चैट और नमूना प्रश्नों का उपयोग कर सकते हैं।',
      simulateVoiceBtn: 'नमूना वॉइस प्रश्न आज़माएं',
      exampleHeading: 'यात्रियों द्वारा पूछे जाने वाले सामान्य प्रश्न',
      examples: [
        'स्नान घाट कहाँ हैं?',
        'चिकित्सा सहायता कहाँ मिल सकती है?',
        'सबसे नज़दीकी पेयजल सुविधा कहाँ है?',
        'बस स्टेशन तक कैसे पहुँचें?',
        'पार्किंग सुविधाएं कहाँ हैं?',
      ],
    },
    pilgrimInfo: {
      eyebrow: 'आवश्यक उत्सव सेवाएं',
      title: 'यात्री जानकारी निर्देशिका',
      subtitle:
        'सुविधाओं को खोजें और विस्तृत मार्गदर्शन के लिए किसी भी कार्ड पर "विवरण देखें" दबाएं।',
      searchPlaceholder: 'सुविधाएं खोजें (जैसे: घाट, चिकित्सा, पानी, शौचालय, पार्किंग)...',
      allCategories: 'सभी सुविधाएं',
      viewDetails: 'विवरण देखें',
      askAboutThis: 'AI से इसके बारे में पूछें',
      noResults: 'कोई मेल खाती सुविधा नहीं मिली। कृपया खोज बदलें या AI से पूछें।',
      mapTitle: 'उत्सव मानचित्र और घाट लोकेटर (प्लेसहोल्डर)',
      mapBadge: 'प्लेसहोल्डर मानचित्र — आधिकारिक 2027 GIS डेटा प्रतीक्षित',
      mapDesc:
        'गोदावरी पुष्करालु 2027 के आधिकारिक सरकारी स्थान डेटा प्रकाशित होने के बाद वास्तविक घाट और चिकित्सा शिविर पिन यहाँ दिखाई देंगे।',
    },
    workflow: {
      eyebrow: 'एकीकृत बहुभाषी प्रणाली • हमारे बारे में',
      title: 'एक असिस्टेंट। जुड़ने के तीन तरीके।',
      subtitle:
        'वेबसाइट, व्हाट्सएप और फोन कॉल—तीनों माध्यम एक ही AI और सत्यापित डेटाबेस से जुड़ते हैं ताकि हर यात्री को सटीक जानकारी मिले।',
      channels: [
        { title: 'वेबसाइट', detail: 'वॉइस और टेक्स्ट सहायता' },
        { title: 'व्हाट्सएप', detail: 'मैसेज और वॉइस नोट्स' },
        { title: 'फोन कॉल', detail: 'वॉइस-आधारित सहायता' },
      ],
      pipeline: [
        { title: 'COMMON AI BACKEND', detail: 'तेलुगु, हिन्दी और अंग्रेज़ी समझता है' },
        { title: 'सत्यापित उत्सव सूचना डेटाबेस', detail: 'घाट, चिकित्सा, परिवहन व सुविधा रिकॉर्ड' },
        { title: 'यात्री की पसंदीदा भाषा में उत्तर', detail: 'सरल टेक्स्ट और प्राकृतिक वॉइस उत्तर' },
      ],
      escalationTitle: 'मानव हेल्पडेस्क सुरक्षा कवच',
      escalationDesc:
        'यदि AI किसी प्रश्न का उत्तर नहीं दे पाता है, तो वह तुरंत हेल्पडेस्क के प्रशिक्षित स्वयंसेवक को भेज दिया जाता है।',
    },
    helpdesk: {
      eyebrow: 'स्वयंसेवक एवं प्रशासक कार्यक्षेत्र • डेमो डेटा',
      title: 'हेल्पडेस्क संचालन डैशबोर्ड',
      subtitle:
        'वेबसाइट, व्हाट्सएप और फोन से आने वाले यात्री अनुरोधों को देखें, उत्तर दें और सत्यापित जानकारी अपडेट करें।',
      demoNotice: 'डेमो मोड: नीचे दिखाए गए आँकड़े और अनुरोध केवल प्रदर्शन के लिए नमूना डेटा हैं।',
      kpis: {
        total: 'कुल अनुरोध',
        pending: 'लंबित अनुरोध',
        resolved: 'सुलझाए गए',
        unanswered: 'अनुत्तरित प्रश्न',
      },
      searchPlaceholder: 'ID, प्रश्न या श्रेणी से खोजें...',
      viewRespond: 'देखें और उत्तर दें',
      updateInfoTitle: 'सत्यापित यात्री जानकारी अपडेट करें',
      unresolvedTitle: 'मानव सहायता की प्रतीक्षा कर रहे प्रश्न',
    },
    footer: {
      aboutHeading: 'पुष्कर मित्र के बारे में',
      aboutText:
        'गोदावरी पुष्करालु 2027 के लिए एक समावेशी, बहुभाषी यात्री सहायता पोर्टल।',
      contactsHeading: 'हेल्पलाइन व संपर्क (प्लेसहोल्डर)',
      linksHeading: 'त्वरित लिंक',
      disclaimer:
        'सूचना: यह एक फ्रंटएंड डेमो पोर्टल है। आधिकारिक तिथियां और हेल्पलाइन नंबर सरकारी घोषणा के बाद जोड़े जाएंगे।',
    },
  },
};

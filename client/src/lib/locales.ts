export type Country = "us" | "uk" | "ca" | "au" | "nz" | "es" | "mx" | "fr" | "de" | "it" | "br" | "pt" | "nl" | "se" | "jp" | "cn" | "zh";
export type Language = "en" | "es" | "fr" | "de" | "it" | "pt" | "nl" | "sv" | "ja" | "zh";

export interface LocaleConfig {
  country: Country;
  language: Language;
  label: string;
  countryName: string;
  currency: string;
  currencySymbol: string;
  translations: Translations;
  revenueRanges: Array<{ value: string; label: string }>;
}

export interface BusinessTypeLabel {
  agency: { name: string; description: string };
  ecommerce: { name: string; description: string };
  saas: { name: string; description: string };
  local: { name: string; description: string };
  coaching: { name: string; description: string };
  other: { name: string; description: string };
}

export interface Translations {
  whereAreYouBased: string;
  selectYourCountry: string;
  whatTypeOfBusiness: string;
  selectBusinessType: string;
  whatStageIsYourBusiness: string;
  selectBusinessStage: string;
  howManyPeople: string;
  selectTeamSize: string;
  monthlyRevenueRange: string;
  selectRevenueRange: string;
  tellUsAboutBusiness: string;
  helpPersonalise: string;
  back: string;
  continueToGoals: string;
  fieldsCompleted: string;
  connectTools: string;
  businessInfo: string;
  setGoals: string;
  getInsights: string;
  stepOf: string;
  noActiveGoal: string;
  recommendedGoal: string;
  basedOnBusinesses: string;
  targetMetric: string;
  improvement: string;
  timeline: string;
  successProbability: string;
  likely: string;
  useThisGoal: string;
  customise: string;
  businessTypes: BusinessTypeLabel;
}

const EN_TRANSLATIONS: Translations = {
  whereAreYouBased: "Where are you based?",
  selectYourCountry: "Select your country...",
  whatTypeOfBusiness: "What type of business are you?",
  selectBusinessType: "Select the option that best describes your business",
  whatStageIsYourBusiness: "What stage is your business in?",
  selectBusinessStage: "Select business stage...",
  howManyPeople: "How many people are on your team?",
  selectTeamSize: "Select team size...",
  monthlyRevenueRange: "What's your monthly revenue range?",
  selectRevenueRange: "Select revenue range...",
  tellUsAboutBusiness: "Tell us about your business",
  helpPersonalise: "Help us personalise your AI insights with better context about your business",
  back: "Back",
  continueToGoals: "Continue to Goals",
  fieldsCompleted: "fields completed",
  connectTools: "Connect Tools",
  businessInfo: "Business Info",
  setGoals: "Set Goals",
  getInsights: "Get Insights",
  stepOf: "Step",
  noActiveGoal: "No active goal",
  recommendedGoal: "Recommended Goal",
  basedOnBusinesses: "Based on what similar businesses like yours are achieving",
  targetMetric: "Target Metric",
  improvement: "Improvement",
  timeline: "Timeline",
  successProbability: "Success Probability",
  likely: "likely",
  useThisGoal: "Use This Goal",
  customise: "Customise",
  businessTypes: {
    agency: { name: "Agency & Service Business", description: "Digital agency, marketing agency, consulting firm, or professional services" },
    ecommerce: { name: "E-commerce & Retail", description: "Online store, retail shop, or product-based business" },
    saas: { name: "SaaS & Subscription", description: "Software, apps, or subscription-based business" },
    local: { name: "Local & Brick-and-Mortar", description: "Restaurant, salon, fitness studio, or physical location" },
    coaching: { name: "Coaching & Education", description: "Online courses, coaching, training, or educational services" },
    other: { name: "Other", description: "Something else" },
  },
};

const ES_TRANSLATIONS: Translations = {
  whereAreYouBased: "¿Dónde estás ubicado?",
  selectYourCountry: "Selecciona tu país...",
  whatTypeOfBusiness: "¿Qué tipo de negocio tienes?",
  selectBusinessType: "Selecciona la opción que mejor describe tu negocio",
  whatStageIsYourBusiness: "¿En qué etapa está tu negocio?",
  selectBusinessStage: "Selecciona la etapa del negocio...",
  howManyPeople: "¿Cuántas personas hay en tu equipo?",
  selectTeamSize: "Selecciona el tamaño del equipo...",
  monthlyRevenueRange: "¿Cuál es tu rango de ingresos mensuales?",
  selectRevenueRange: "Selecciona el rango de ingresos...",
  tellUsAboutBusiness: "Cuéntanos sobre tu negocio",
  helpPersonalise: "Ayúdanos a personalizar tus insights de IA con mejor contexto sobre tu negocio",
  back: "Atrás",
  continueToGoals: "Continuar a Objetivos",
  fieldsCompleted: "campos completados",
  connectTools: "Conectar Herramientas",
  businessInfo: "Información Comercial",
  setGoals: "Establecer Objetivos",
  getInsights: "Obtener Insights",
  stepOf: "Paso",
  noActiveGoal: "Sin objetivo activo",
  recommendedGoal: "Objetivo Recomendado",
  basedOnBusinesses: "Basado en lo que negocios similares al tuyo están logrando",
  targetMetric: "Métrica Objetivo",
  improvement: "Mejora",
  timeline: "Cronograma",
  successProbability: "Probabilidad de Éxito",
  likely: "probable",
  useThisGoal: "Usar Este Objetivo",
  customise: "Personalizar",
  businessTypes: {
    agency: { name: "Agencia y Servicios Profesionales", description: "Agencia digital, agencia de marketing, consultoría o servicios profesionales" },
    ecommerce: { name: "E-commerce y Retail", description: "Tienda en línea, tienda física o negocio de productos" },
    saas: { name: "SaaS y Suscripción", description: "Software, aplicaciones o negocio basado en suscripción" },
    local: { name: "Local y Punto de Venta", description: "Restaurante, salón, estudio de fitness o ubicación física" },
    coaching: { name: "Coaching y Educación", description: "Cursos en línea, coaching, capacitación o servicios educativos" },
    other: { name: "Otro", description: "Algo más" },
  },
};

const FR_TRANSLATIONS: Translations = {
  whereAreYouBased: "Où êtes-vous basé ?",
  selectYourCountry: "Sélectionnez votre pays...",
  whatTypeOfBusiness: "Quel type d'entreprise avez-vous ?",
  selectBusinessType: "Sélectionnez l'option qui décrit le mieux votre entreprise",
  whatStageIsYourBusiness: "À quel stade en est votre entreprise ?",
  selectBusinessStage: "Sélectionnez le stade de l'entreprise...",
  howManyPeople: "Combien de personnes sont dans votre équipe ?",
  selectTeamSize: "Sélectionnez la taille de l'équipe...",
  monthlyRevenueRange: "Quel est votre gamme de revenus mensuels ?",
  selectRevenueRange: "Sélectionnez la gamme de revenus...",
  tellUsAboutBusiness: "Parlez-nous de votre entreprise",
  helpPersonalise: "Aidez-nous à personnaliser vos insights d'IA avec un meilleur contexte sur votre entreprise",
  back: "Retour",
  continueToGoals: "Continuer vers les Objectifs",
  fieldsCompleted: "champs complétés",
  connectTools: "Connecter les Outils",
  businessInfo: "Informations Commerciales",
  setGoals: "Définir les Objectifs",
  getInsights: "Obtenir les Insights",
  stepOf: "Étape",
  noActiveGoal: "Aucun objectif actif",
  recommendedGoal: "Objectif Recommandé",
  basedOnBusinesses: "Basé sur ce que les entreprises similaires à la vôtre réalisent",
  targetMetric: "Métrique Cible",
  improvement: "Amélioration",
  timeline: "Chronologie",
  successProbability: "Probabilité de Succès",
  likely: "probable",
  useThisGoal: "Utiliser Cet Objectif",
  customise: "Personnaliser",
  businessTypes: {
    agency: { name: "Agence et Services Professionnels", description: "Agence numérique, agence marketing, cabinet de conseil ou services professionnels" },
    ecommerce: { name: "E-commerce et Vente au Détail", description: "Boutique en ligne, magasin de détail ou entreprise de produits" },
    saas: { name: "SaaS et Abonnement", description: "Logiciel, applications ou entreprise basée sur l'abonnement" },
    local: { name: "Commerce Local et Point de Vente", description: "Restaurant, salon, studio de fitness ou lieu physique" },
    coaching: { name: "Coaching et Éducation", description: "Cours en ligne, coaching, formation ou services éducatifs" },
    other: { name: "Autre", description: "Quelque chose d'autre" },
  },
};

const DE_TRANSLATIONS: Translations = {
  whereAreYouBased: "Wo bist du ansässig?",
  selectYourCountry: "Wähle dein Land...",
  whatTypeOfBusiness: "Welche Art von Geschäft hast du?",
  selectBusinessType: "Wähle die Option, die dein Geschäft am besten beschreibt",
  whatStageIsYourBusiness: "In welchem Stadium befindet sich dein Geschäft?",
  selectBusinessStage: "Wähle Geschäftsstadium...",
  howManyPeople: "Wie viele Personen sind in deinem Team?",
  selectTeamSize: "Wähle Teamgröße...",
  monthlyRevenueRange: "Welche monatliche Einnahmespanne hast du?",
  selectRevenueRange: "Wähle Einnahmespanne...",
  tellUsAboutBusiness: "Erzähle uns von deinem Geschäft",
  helpPersonalise: "Hilf uns, deine KI-Erkenntnisse mit besserem Kontext zu deinem Geschäft zu personalisieren",
  back: "Zurück",
  continueToGoals: "Weiter zu Zielen",
  fieldsCompleted: "Felder ausgefüllt",
  connectTools: "Tools Verbinden",
  businessInfo: "Geschäftsinformationen",
  setGoals: "Ziele Setzen",
  getInsights: "Einblicke Erhalten",
  stepOf: "Schritt",
  noActiveGoal: "Kein aktives Ziel",
  recommendedGoal: "Empfohlenes Ziel",
  basedOnBusinesses: "Basierend darauf, was ähnliche Unternehmen wie deines erreichen",
  targetMetric: "Zielmetrik",
  improvement: "Verbesserung",
  timeline: "Zeitstrahl",
  successProbability: "Erfolgschance",
  likely: "wahrscheinlich",
  useThisGoal: "Dieses Ziel Verwenden",
  customise: "Anpassen",
  businessTypes: {
    agency: { name: "Agentur und Dienstleistungen", description: "Digitalagentur, Marketingagentur, Beratungsfirma oder professionelle Dienstleistungen" },
    ecommerce: { name: "E-Commerce und Einzelhandel", description: "Online-Shop, Einzelhandelsgeschäft oder produktbasiertes Geschäft" },
    saas: { name: "SaaS und Abonnement", description: "Software, Apps oder abonnementbasiertes Geschäft" },
    local: { name: "Lokales Geschäft und Geschäftsstelle", description: "Restaurant, Salon, Fitnessstudio oder physischer Standort" },
    coaching: { name: "Coaching und Bildung", description: "Online-Kurse, Coaching, Schulung oder Bildungsdienstleistungen" },
    other: { name: "Andere", description: "Etwas anderes" },
  },
};

const PT_TRANSLATIONS: Translations = {
  whereAreYouBased: "Onde você está localizado?",
  selectYourCountry: "Selecione seu país...",
  whatTypeOfBusiness: "Que tipo de negócio você tem?",
  selectBusinessType: "Selecione a opção que melhor descreve seu negócio",
  whatStageIsYourBusiness: "Em qual estágio está seu negócio?",
  selectBusinessStage: "Selecione o estágio do negócio...",
  howManyPeople: "Quantas pessoas estão na sua equipe?",
  selectTeamSize: "Selecione o tamanho da equipe...",
  monthlyRevenueRange: "Qual é sua faixa de renda mensal?",
  selectRevenueRange: "Selecione a faixa de renda...",
  tellUsAboutBusiness: "Fale-nos sobre seu negócio",
  helpPersonalise: "Ajude-nos a personalizar seus insights de IA com melhor contexto sobre seu negócio",
  back: "Voltar",
  continueToGoals: "Continuar para Objetivos",
  fieldsCompleted: "campos preenchidos",
  connectTools: "Conectar Ferramentas",
  businessInfo: "Informações Comerciais",
  setGoals: "Definir Objetivos",
  getInsights: "Obter Insights",
  stepOf: "Passo",
  noActiveGoal: "Nenhum objetivo ativo",
  recommendedGoal: "Objetivo Recomendado",
  basedOnBusinesses: "Baseado no que empresas similares à sua estão alcançando",
  targetMetric: "Métrica Alvo",
  improvement: "Melhoria",
  timeline: "Cronograma",
  successProbability: "Probabilidade de Sucesso",
  likely: "provável",
  useThisGoal: "Usar Este Objetivo",
  customise: "Personalizar",
};

const IT_TRANSLATIONS: Translations = {
  whereAreYouBased: "Dove sei ubicato?",
  selectYourCountry: "Seleziona il tuo paese...",
  whatTypeOfBusiness: "Che tipo di azienda hai?",
  selectBusinessType: "Seleziona l'opzione che descrive meglio la tua azienda",
  whatStageIsYourBusiness: "In quale fase si trova la tua azienda?",
  selectBusinessStage: "Seleziona la fase aziendale...",
  howManyPeople: "Quante persone ci sono nel tuo team?",
  selectTeamSize: "Seleziona la dimensione del team...",
  monthlyRevenueRange: "Qual è il tuo intervallo di entrate mensili?",
  selectRevenueRange: "Seleziona l'intervallo di entrate...",
  tellUsAboutBusiness: "Parlaci della tua azienda",
  helpPersonalise: "Aiutaci a personalizzare i tuoi insight IA con un migliore contesto sulla tua azienda",
  back: "Indietro",
  continueToGoals: "Continua agli Obiettivi",
  fieldsCompleted: "campi completati",
  connectTools: "Connetti Strumenti",
  businessInfo: "Informazioni Aziendali",
  setGoals: "Imposta Obiettivi",
  getInsights: "Ottieni Insight",
  stepOf: "Passo",
  noActiveGoal: "Nessun obiettivo attivo",
  recommendedGoal: "Obiettivo Consigliato",
  basedOnBusinesses: "Basato su ciò che aziende simili alla tua stanno raggiungendo",
  targetMetric: "Metrica Target",
  improvement: "Miglioramento",
  timeline: "Timeline",
  successProbability: "Probabilità di Successo",
  likely: "probabile",
  useThisGoal: "Usa Questo Obiettivo",
  customise: "Personalizza",
};

const NL_TRANSLATIONS: Translations = {
  whereAreYouBased: "Waar ben je gevestigd?",
  selectYourCountry: "Selecteer je land...",
  whatTypeOfBusiness: "Wat voor soort bedrijf heb je?",
  selectBusinessType: "Selecteer de optie die je bedrijf het beste beschrijft",
  whatStageIsYourBusiness: "In welk stadium bevindt je bedrijf zich?",
  selectBusinessStage: "Selecteer bedrijfsfase...",
  howManyPeople: "Hoeveel mensen zijn er in je team?",
  selectTeamSize: "Selecteer teamgrootte...",
  monthlyRevenueRange: "Wat is je maandelijkse inkomstenrange?",
  selectRevenueRange: "Selecteer inkomstenrange...",
  tellUsAboutBusiness: "Vertel ons over je bedrijf",
  helpPersonalise: "Help ons je AI-inzichten te personaliseren met beter context over je bedrijf",
  back: "Terug",
  continueToGoals: "Doorgaan naar Doelstellingen",
  fieldsCompleted: "velden ingevuld",
  connectTools: "Tools Verbinden",
  businessInfo: "Bedrijfsgegevens",
  setGoals: "Doelstellingen Instellen",
  getInsights: "Inzichten Verkrijgen",
  stepOf: "Stap",
  noActiveGoal: "Geen actief doel",
  recommendedGoal: "Aanbevolen Doelstelling",
  basedOnBusinesses: "Gebaseerd op wat vergelijkbare bedrijven als het jouwe bereiken",
  targetMetric: "Doelmetriek",
  improvement: "Verbetering",
  timeline: "Tijdlijn",
  successProbability: "Succeskans",
  likely: "waarschijnlijk",
  useThisGoal: "Deze Doelstelling Gebruiken",
  customise: "Aanpassen",
};

const SV_TRANSLATIONS: Translations = {
  whereAreYouBased: "Var är du baserad?",
  selectYourCountry: "Välj ditt land...",
  whatTypeOfBusiness: "Vilken typ av verksamhet har du?",
  selectBusinessType: "Välj det alternativ som bäst beskriver ditt företag",
  whatStageIsYourBusiness: "I vilket skede befinner sig ditt företag?",
  selectBusinessStage: "Välj verksamhetsskede...",
  howManyPeople: "Hur många personer är i ditt team?",
  selectTeamSize: "Välj teamstorlek...",
  monthlyRevenueRange: "Vad är din månatliga inkomstintervall?",
  selectRevenueRange: "Välj inkomstintervall...",
  tellUsAboutBusiness: "Berätta om ditt företag",
  helpPersonalise: "Hjälp oss att personalisera dina AI-insikter med bättre kontext om ditt företag",
  back: "Tillbaka",
  continueToGoals: "Fortsätt till Mål",
  fieldsCompleted: "fält ifyllda",
  connectTools: "Anslut Verktyg",
  businessInfo: "Företagsinformation",
  setGoals: "Ange Mål",
  getInsights: "Få Insikter",
  stepOf: "Steg",
  noActiveGoal: "Inget aktivt mål",
  recommendedGoal: "Rekommenderat Mål",
  basedOnBusinesses: "Baserat på vad liknande företag som ditt uppnår",
  targetMetric: "Målmetrik",
  improvement: "Förbättring",
  timeline: "Tidslinje",
  successProbability: "Framgångssannolikhet",
  likely: "troligt",
  useThisGoal: "Använd Detta Mål",
  customise: "Anpassa",
};

const JA_TRANSLATIONS: Translations = {
  whereAreYouBased: "どこに拠点を置いていますか?",
  selectYourCountry: "国を選択してください...",
  whatTypeOfBusiness: "どのような種類のビジネスをしていますか?",
  selectBusinessType: "あなたのビジネスを最もよく説明するオプションを選択してください",
  whatStageIsYourBusiness: "あなたのビジネスはどのステージにありますか?",
  selectBusinessStage: "ビジネスステージを選択してください...",
  howManyPeople: "チームには何人がいますか?",
  selectTeamSize: "チームサイズを選択してください...",
  monthlyRevenueRange: "月間収入範囲は何ですか?",
  selectRevenueRange: "収入範囲を選択してください...",
  tellUsAboutBusiness: "あなたのビジネスについて教えてください",
  helpPersonalise: "あなたのビジネスに関する情報を提供して、AIインサイトをカスタマイズするのに役立ててください",
  back: "戻る",
  continueToGoals: "目標に進む",
  fieldsCompleted: "フィールドが完成しました",
  connectTools: "ツールを接続",
  businessInfo: "ビジネス情報",
  setGoals: "目標を設定",
  getInsights: "インサイトを取得",
  stepOf: "ステップ",
  noActiveGoal: "アクティブな目標がありません",
  recommendedGoal: "推奨される目標",
  basedOnBusinesses: "あなたと同様のビジネスが達成しているものに基づいています",
  targetMetric: "ターゲットメトリック",
  improvement: "改善",
  timeline: "タイムライン",
  successProbability: "成功確率",
  likely: "可能性が高い",
  useThisGoal: "この目標を使用",
  customise: "カスタマイズ",
};

const ZH_TRANSLATIONS: Translations = {
  whereAreYouBased: "您位于哪里?",
  selectYourCountry: "选择您的国家...",
  whatTypeOfBusiness: "您从事什么类型的业务?",
  selectBusinessType: "选择最能描述您的业务的选项",
  whatStageIsYourBusiness: "您的业务处于什么阶段?",
  selectBusinessStage: "选择业务阶段...",
  howManyPeople: "您的团队中有多少人?",
  selectTeamSize: "选择团队规模...",
  monthlyRevenueRange: "您的月收入范围是多少?",
  selectRevenueRange: "选择收入范围...",
  tellUsAboutBusiness: "告诉我们您的业务",
  helpPersonalise: "帮助我们根据您的业务信息提供更个性化的人工智能见解",
  back: "返回",
  continueToGoals: "继续设定目标",
  fieldsCompleted: "字段已完成",
  connectTools: "连接工具",
  businessInfo: "业务信息",
  setGoals: "设定目标",
  getInsights: "获取见解",
  stepOf: "步骤",
  noActiveGoal: "没有活跃目标",
  recommendedGoal: "推荐目标",
  basedOnBusinesses: "基于类似业务的成就",
  targetMetric: "目标指标",
  improvement: "改进",
  timeline: "时间表",
  successProbability: "成功概率",
  likely: "可能",
  useThisGoal: "使用此目标",
  customise: "自定义",
};

export const LOCALES: Record<Country, LocaleConfig> = {
  // English-speaking
  us: {
    country: "us",
    language: "en",
    label: "United States",
    countryName: "United States",
    currency: "USD",
    currencySymbol: "$",
    translations: EN_TRANSLATIONS,
    revenueRanges: [
      { value: "under_10k", label: "Under $10k/month" },
      { value: "10-50k", label: "$10k - $50k/month" },
      { value: "50-100k", label: "$50k - $100k/month" },
      { value: "100-250k", label: "$100k - $250k/month" },
      { value: "250k_plus", label: "$250k+/month" },
    ],
  },
  uk: {
    country: "uk",
    language: "en",
    label: "United Kingdom",
    countryName: "United Kingdom",
    currency: "GBP",
    currencySymbol: "£",
    translations: EN_TRANSLATIONS,
    revenueRanges: [
      { value: "under_10k", label: "Under £10k/month" },
      { value: "10-50k", label: "£10k - £50k/month" },
      { value: "50-100k", label: "£50k - £100k/month" },
      { value: "100-250k", label: "£100k - £250k/month" },
      { value: "250k_plus", label: "£250k+/month" },
    ],
  },
  ca: {
    country: "ca",
    language: "en",
    label: "Canada",
    countryName: "Canada",
    currency: "CAD",
    currencySymbol: "C$",
    translations: EN_TRANSLATIONS,
    revenueRanges: [
      { value: "under_10k", label: "Under C$10k/month" },
      { value: "10-50k", label: "C$10k - C$50k/month" },
      { value: "50-100k", label: "C$50k - C$100k/month" },
      { value: "100-250k", label: "C$100k - C$250k/month" },
      { value: "250k_plus", label: "C$250k+/month" },
    ],
  },
  au: {
    country: "au",
    language: "en",
    label: "Australia",
    countryName: "Australia",
    currency: "AUD",
    currencySymbol: "A$",
    translations: EN_TRANSLATIONS,
    revenueRanges: [
      { value: "under_10k", label: "Under A$10k/month" },
      { value: "10-50k", label: "A$10k - A$50k/month" },
      { value: "50-100k", label: "A$50k - A$100k/month" },
      { value: "100-250k", label: "A$100k - A$250k/month" },
      { value: "250k_plus", label: "A$250k+/month" },
    ],
  },
  nz: {
    country: "nz",
    language: "en",
    label: "New Zealand",
    countryName: "New Zealand",
    currency: "NZD",
    currencySymbol: "NZ$",
    translations: EN_TRANSLATIONS,
    revenueRanges: [
      { value: "under_10k", label: "Under NZ$10k/month" },
      { value: "10-50k", label: "NZ$10k - NZ$50k/month" },
      { value: "50-100k", label: "NZ$50k - NZ$100k/month" },
      { value: "100-250k", label: "NZ$100k - NZ$250k/month" },
      { value: "250k_plus", label: "NZ$250k+/month" },
    ],
  },
  // Spanish-speaking
  es: {
    country: "es",
    language: "es",
    label: "España",
    countryName: "Spain",
    currency: "EUR",
    currencySymbol: "€",
    translations: ES_TRANSLATIONS,
    revenueRanges: [
      { value: "under_10k", label: "Menos de 10k€/mes" },
      { value: "10-50k", label: "10k€ - 50k€/mes" },
      { value: "50-100k", label: "50k€ - 100k€/mes" },
      { value: "100-250k", label: "100k€ - 250k€/mes" },
      { value: "250k_plus", label: "Más de 250k€/mes" },
    ],
  },
  mx: {
    country: "mx",
    language: "es",
    label: "México",
    countryName: "Mexico",
    currency: "MXN",
    currencySymbol: "$",
    translations: ES_TRANSLATIONS,
    revenueRanges: [
      { value: "under_10k", label: "Menos de $10k/mes" },
      { value: "10-50k", label: "$10k - $50k/mes" },
      { value: "50-100k", label: "$50k - $100k/mes" },
      { value: "100-250k", label: "$100k - $250k/mes" },
      { value: "250k_plus", label: "$250k+/mes" },
    ],
  },
  // French-speaking
  fr: {
    country: "fr",
    language: "fr",
    label: "France",
    countryName: "France",
    currency: "EUR",
    currencySymbol: "€",
    translations: FR_TRANSLATIONS,
    revenueRanges: [
      { value: "under_10k", label: "Moins de 10k€/mois" },
      { value: "10-50k", label: "10k€ - 50k€/mois" },
      { value: "50-100k", label: "50k€ - 100k€/mois" },
      { value: "100-250k", label: "100k€ - 250k€/mois" },
      { value: "250k_plus", label: "Plus de 250k€/mois" },
    ],
  },
  // German-speaking
  de: {
    country: "de",
    language: "de",
    label: "Deutschland",
    countryName: "Germany",
    currency: "EUR",
    currencySymbol: "€",
    translations: DE_TRANSLATIONS,
    revenueRanges: [
      { value: "under_10k", label: "Unter 10k€/Monat" },
      { value: "10-50k", label: "10k€ - 50k€/Monat" },
      { value: "50-100k", label: "50k€ - 100k€/Monat" },
      { value: "100-250k", label: "100k€ - 250k€/Monat" },
      { value: "250k_plus", label: "Über 250k€/Monat" },
    ],
  },
  // Italian-speaking
  it: {
    country: "it",
    language: "it",
    label: "Italia",
    countryName: "Italy",
    currency: "EUR",
    currencySymbol: "€",
    translations: IT_TRANSLATIONS,
    revenueRanges: [
      { value: "under_10k", label: "Meno di 10k€/mese" },
      { value: "10-50k", label: "10k€ - 50k€/mese" },
      { value: "50-100k", label: "50k€ - 100k€/mese" },
      { value: "100-250k", label: "100k€ - 250k€/mese" },
      { value: "250k_plus", label: "Più di 250k€/mese" },
    ],
  },
  // Portuguese-speaking
  br: {
    country: "br",
    language: "pt",
    label: "Brasil",
    countryName: "Brazil",
    currency: "BRL",
    currencySymbol: "R$",
    translations: PT_TRANSLATIONS,
    revenueRanges: [
      { value: "under_10k", label: "Menos de R$10k/mês" },
      { value: "10-50k", label: "R$10k - R$50k/mês" },
      { value: "50-100k", label: "R$50k - R$100k/mês" },
      { value: "100-250k", label: "R$100k - R$250k/mês" },
      { value: "250k_plus", label: "Mais de R$250k/mês" },
    ],
  },
  pt: {
    country: "pt",
    language: "pt",
    label: "Portugal",
    countryName: "Portugal",
    currency: "EUR",
    currencySymbol: "€",
    translations: PT_TRANSLATIONS,
    revenueRanges: [
      { value: "under_10k", label: "Menos de 10k€/mês" },
      { value: "10-50k", label: "10k€ - 50k€/mês" },
      { value: "50-100k", label: "50k€ - 100k€/mês" },
      { value: "100-250k", label: "100k€ - 250k€/mês" },
      { value: "250k_plus", label: "Mais de 250k€/mês" },
    ],
  },
  // Dutch-speaking
  nl: {
    country: "nl",
    language: "nl",
    label: "Nederland",
    countryName: "Netherlands",
    currency: "EUR",
    currencySymbol: "€",
    translations: NL_TRANSLATIONS,
    revenueRanges: [
      { value: "under_10k", label: "Minder dan 10k€/maand" },
      { value: "10-50k", label: "10k€ - 50k€/maand" },
      { value: "50-100k", label: "50k€ - 100k€/maand" },
      { value: "100-250k", label: "100k€ - 250k€/maand" },
      { value: "250k_plus", label: "Meer dan 250k€/maand" },
    ],
  },
  // Swedish-speaking
  se: {
    country: "se",
    language: "sv",
    label: "Sverige",
    countryName: "Sweden",
    currency: "SEK",
    currencySymbol: "kr",
    translations: SV_TRANSLATIONS,
    revenueRanges: [
      { value: "under_10k", label: "Under 10kkr/månad" },
      { value: "10-50k", label: "10kkr - 50kkr/månad" },
      { value: "50-100k", label: "50kkr - 100kkr/månad" },
      { value: "100-250k", label: "100kkr - 250kkr/månad" },
      { value: "250k_plus", label: "Över 250kkr/månad" },
    ],
  },
  // Japanese
  jp: {
    country: "jp",
    language: "ja",
    label: "日本",
    countryName: "Japan",
    currency: "JPY",
    currencySymbol: "¥",
    translations: JA_TRANSLATIONS,
    revenueRanges: [
      { value: "under_10k", label: "10万円未満/月" },
      { value: "10-50k", label: "10万円 - 50万円/月" },
      { value: "50-100k", label: "50万円 - 100万円/月" },
      { value: "100-250k", label: "100万円 - 250万円/月" },
      { value: "250k_plus", label: "250万円以上/月" },
    ],
  },
  // Chinese
  cn: {
    country: "cn",
    language: "zh",
    label: "中国",
    countryName: "China",
    currency: "CNY",
    currencySymbol: "¥",
    translations: ZH_TRANSLATIONS,
    revenueRanges: [
      { value: "under_10k", label: "低于10000元/月" },
      { value: "10-50k", label: "10000元 - 50000元/月" },
      { value: "50-100k", label: "50000元 - 100000元/月" },
      { value: "100-250k", label: "100000元 - 250000元/月" },
      { value: "250k_plus", label: "250000元以上/月" },
    ],
  },
  zh: {
    country: "zh",
    language: "zh",
    label: "台灣",
    countryName: "Taiwan",
    currency: "TWD",
    currencySymbol: "NT$",
    translations: ZH_TRANSLATIONS,
    revenueRanges: [
      { value: "under_10k", label: "低於10000元/月" },
      { value: "10-50k", label: "10000元 - 50000元/月" },
      { value: "50-100k", label: "50000元 - 100000元/月" },
      { value: "100-250k", label: "100000元 - 250000元/月" },
      { value: "250k_plus", label: "250000元以上/月" },
    ],
  },
};

export const COUNTRIES = [
  { value: "uk", label: "United Kingdom", language: "en" },
  { value: "us", label: "United States", language: "en" },
  { value: "ca", label: "Canada", language: "en" },
];

export const getLocale = (country?: string): LocaleConfig => {
  return LOCALES[(country as Country) || "us"] || LOCALES.us;
};

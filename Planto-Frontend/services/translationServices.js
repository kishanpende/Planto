// A simple translation service for the plant scanner app

// Available languages
const availableLanguages = [
  { code: "en", name: "English", nativeName: "English" },
  { code: "hi", name: "Hindi", nativeName: "हिन्दी" },
  { code: "es", name: "Spanish", nativeName: "Español" },
  { code: "fr", name: "French", nativeName: "Français" },
  { code: "de", name: "German", nativeName: "Deutsch" },
  { code: "ja", name: "Japanese", nativeName: "日本語" },
  { code: "zh", name: "Chinese", nativeName: "中文" },
  { code: "ar", name: "Arabic", nativeName: "العربية" },
  { code: "ru", name: "Russian", nativeName: "Русский" },
]

// Translation dictionary
const translations = {
  // Common UI elements
  "Identify Plants": {
    hi: "पौधों की पहचान करें",
    es: "Identificar Plantas",
    fr: "Identifier les Plantes",
    de: "Pflanzen identifizieren",
    ja: "植物を識別する",
    zh: "识别植物",
    ar: "تحديد النباتات",
    ru: "Определить растения",
  },
  "Take a photo or upload an image to identify plants and get detailed Ayurvedic information": {
    hi: "पौधों की पहचान करने और विस्तृत आयुर्वेदिक जानकारी प्राप्त करने के लिए फोटो लें या छवि अपलोड करें",
    es: "Toma una foto o sube una imagen para identificar plantas y obtener información ayurvédica detallada",
    fr: "Prenez une photo ou téléchargez une image pour identifier les plantes et obtenir des informations ayurvédiques détaillées",
    de: "Machen Sie ein Foto oder laden Sie ein Bild hoch, um Pflanzen zu identifizieren und detaillierte ayurvedische Informationen zu erhalten",
    ja: "写真を撮るか画像をアップロードして植物を識別し、詳細なアーユルヴェーダ情報を取得します",
    zh: "拍照或上传图像以识别植物并获取详细的阿育吠陀信息",
    ar: "التقط صورة أو قم بتحميل صورة للتعرف على النباتات والحصول على معلومات أيورفيدا مفصلة",
    ru: "Сделайте фото или загрузите изображение, чтобы идентифицировать растения и получить подробную информацию об аюрведе",
  },
  openCamera: {
    hi: "कैमरा खोलें",
    es: "Abrir Cámara",
    fr: "Ouvrir l'appareil photo",
    de: "Kamera öffnen",
    ja: "カメラを開く",
    zh: "打开相机",
    ar: "فتح الكاميرا",
    ru: "Открыть камеру",
  },
  "Take a photo to identify a plant": {
    hi: "पौधे की पहचान करने के लिए फोटो लें",
    es: "Toma una foto para identificar una planta",
    fr: "Prenez une photo pour identifier une plante",
    de: "Machen Sie ein Foto, um eine Pflanze zu identifizieren",
    ja: "植物を識別するために写真を撮ります",
    zh: "拍照以识别植物",
    ar: "التقط صورة للتعرف على النبات",
    ru: "Сделайте фото, чтобы идентифицировать растение",
  },
  uploadPhoto: {
    hi: "फोटो अपलोड करें",
    es: "Subir Foto",
    fr: "Télécharger une photo",
    de: "Foto hochladen",
    ja: "写真をアップロード",
    zh: "上传照片",
    ar: "تحميل صورة",
    ru: "Загрузить фото",
  },
  "Select a plant image from your gallery": {
    hi: "अपनी गैलरी से एक पौधे की छवि चुनें",
    es: "Selecciona una imagen de planta de tu galería",
    fr: "Sélectionnez une image de plante dans votre galerie",
    de: "Wählen Sie ein Pflanzenbild aus Ihrer Galerie",
    ja: "ギャラリーから植物の画像を選択してください",
    zh: "从您的图库中选择植物图像",
    ar: "حدد صورة نبات من معرض الصور الخاص بك",
    ru: "Выберите изображение растения из вашей галереи",
  },
  "Select Language": {
    hi: "भाषा चुनें",
    es: "Seleccionar Idioma",
    fr: "Sélectionner la langue",
    de: "Sprache auswählen",
    ja: "言語を選択",
    zh: "选择语言",
    ar: "اختر اللغة",
    ru: "Выбрать язык",
  },

  // Camera UI
  Camera: {
    hi: "कैमरा",
    es: "Cámara",
    fr: "Caméra",
    de: "Kamera",
    ja: "カメラ",
    zh: "相机",
    ar: "الكاميرا",
    ru: "Камера",
  },
  positionPlant: {
    hi: "पौधे को फ्रेम के अंदर रखें",
    es: "Coloca la planta dentro del marco",
    fr: "Placez la plante à l'intérieur du cadre",
    de: "Positionieren Sie die Pflanze innerhalb des Rahmens",
    ja: "フレーム内に植物を配置してください",
    zh: "将植物放在框架内",
    ar: "ضع النبات داخل الإطار",
    ru: "Поместите растение внутри рамки",
  },
  noCamera: {
    hi: "कैमरा अनुमति नहीं मिली",
    es: "Permiso de cámara no concedido",
    fr: "Permission de caméra non accordée",
    de: "Kameraerlaubnis nicht erteilt",
    ja: "カメラの許可が与えられていません",
    zh: "未授予相机权限",
    ar: "لم يتم منح إذن الكاميرا",
    ru: "Разрешение на использование камеры не предоставлено",
  },

  // Processing and results
  processingImage: {
    hi: "छवि संसाधित हो रही है",
    es: "Procesando imagen",
    fr: "Traitement de l'image",
    de: "Bild wird verarbeitet",
    ja: "画像処理中",
    zh: "处理图像",
    ar: "معالجة الصورة",
    ru: "Обработка изображения",
  },
  identifyingPlant: {
    hi: "पौधे की पहचान की जा रही है...",
    es: "Identificando planta...",
    fr: "Identification de la plante...",
    de: "Pflanze wird identifiziert...",
    ja: "植物を識別しています...",
    zh: "正在识别植物...",
    ar: "جاري التعرف على النبات...",
    ru: "Идентификация растения...",
  },
  plantIdentified: {
    hi: "पौधा पहचाना गया",
    es: "Planta identificada",
    fr: "Plante identifiée",
    de: "Pflanze identifiziert",
    ja: "植物が識別されました",
    zh: "植物已识别",
    ar: "تم التعرف على النبات",
    ru: "Растение идентифицировано",
  },
  tryDifferentAngle: {
    hi: "कृपया एक अलग कोण से प्रयास करें",
    es: "Intenta desde un ángulo diferente",
    fr: "Essayez sous un angle différent",
    de: "Versuchen Sie einen anderen Winkel",
    ja: "別の角度から試してください",
    zh: "请尝试不同的角度",
    ar: "يرجى المحاولة من زاوية مختلفة",
    ru: "Попробуйте с другого ракурса",
  },

  // Plant info
  ayurvedicProperties: {
    hi: "आयुर्वेदिक गुण",
    es: "Propiedades Ayurvédicas",
    fr: "Propriétés Ayurvédiques",
    de: "Ayurvedische Eigenschaften",
    ja: "アーユルヴェーダの特性",
    zh: "阿育吠陀特性",
    ar: "خصائص الأيورفيدا",
    ru: "Аюрведические свойства",
  },
  traditionalUses: {
    hi: "पारंपरिक उपयोग",
    es: "Usos Tradicionales",
    fr: "Utilisations Traditionnelles",
    de: "Traditionelle Verwendungen",
    ja: "伝統的な用途",
    zh: "传统用途",
    ar: "الاستخدامات التقليدية",
    ru: "Традиционное использование",
  },
  healthBenefits: {
    hi: "स्वास्थ्य लाभ",
    es: "Beneficios para la Salud",
    fr: "Bienfaits pour la Santé",
    de: "Gesundheitliche Vorteile",
    ja: "健康上の利点",
    zh: "健康益处",
    ar: "الفوائد الصحية",
    ru: "Польза для здоровья",
  },
  precautions: {
    hi: "सावधानियां",
    es: "Precauciones",
    fr: "Précautions",
    de: "Vorsichtsmaßnahmen",
    ja: "注意事項",
    zh: "注意事项",
    ar: "احتياطات",
    ru: "Меры предосторожности",
  },
  notAvailable: {
    hi: "उपलब्ध नहीं",
    es: "No disponible",
    fr: "Non disponible",
    de: "Nicht verfügbar",
    ja: "利用不可",
    zh: "不可用",
    ar: "غير متوفر",
    ru: "Недоступно",
  },

  // Actions
  tryAgain: {
    hi: "पुनः प्रयास करें",
    es: "Intentar de nuevo",
    fr: "Réessayer",
    de: "Erneut versuchen",
    ja: "再試行",
    zh: "重试",
    ar: "حاول مرة أخرى",
    ru: "Попробовать снова",
  },
  newScan: {
    hi: "नया स्कैन",
    es: "Nuevo escaneo",
    fr: "Nouveau scan",
    de: "Neuer Scan",
    ja: "新しいスキャン",
    zh: "新扫描",
    ar: "مسح جديد",
    ru: "Новое сканирование",
  },
  Save: {
    hi: "सहेजें",
    es: "Guardar",
    fr: "Enregistrer",
    de: "Speichern",
    ja: "保存",
    zh: "保存",
    ar: "حفظ",
    ru: "Сохранить",
  },
  Back: {
    hi: "वापस",
    es: "Atrás",
    fr: "Retour",
    de: "Zurück",
    ja: "戻る",
    zh: "返回",
    ar: "رجوع",
    ru: "Назад",
  },
  Close: {
    hi: "बंद करें",
    es: "Cerrar",
    fr: "Fermer",
    de: "Schließen",
    ja: "閉じる",
    zh: "关闭",
    ar: "إغلاق",
    ru: "Закрыть",
  },

  // Chat related
  askAboutPlant: {
    hi: "इस पौधे के बारे में कुछ पूछें...",
    es: "Pregunta algo sobre esta planta...",
    fr: "Demandez quelque chose sur cette plante...",
    de: "Fragen Sie etwas über diese Pflanze...",
    ja: "この植物について質問してください...",
    zh: "询问关于这种植物的问题...",
    ar: "اسأل شيئًا عن هذا النبات...",
    ru: "Спросите что-нибудь об этом растении...",
  },
  loading: {
    hi: "लोड हो रहा है...",
    es: "Cargando...",
    fr: "Chargement...",
    de: "Wird geladen...",
    ja: "読み込み中...",
    zh: "加载中...",
    ar: "جار التحميل...",
    ru: "Загрузка...",
  },
  "Read aloud": {
    hi: "जोर से पढ़ें",
    es: "Leer en voz alta",
    fr: "Lire à haute voix",
    de: "Vorlesen",
    ja: "音読する",
    zh: "朗读",
    ar: "قراءة بصوت عال",
    ru: "Прочитать вслух",
  },
  "Stop speaking": {
    hi: "बोलना बंद करें",
    es: "Dejar de hablar",
    fr: "Arrêter de parler",
    de: "Sprechen beenden",
    ja: "話すのをやめる",
    zh: "停止说话",
    ar: "توقف عن الكلام",
    ru: "Остановить речь",
  },
}

// Get available languages
export const getAvailableLanguages = () => {
  return availableLanguages
}

// Get translation for a key
export const getTranslation = (key, language = "en") => {
  // If language is English, return the original text
  if (language === "en") {
    return key
  }

  // Check if the key exists in translations
  if (translations[key] && translations[key][language]) {
    return translations[key][language]
  }

  // Return the original text if no translation is found
  return key
}

export default {
  getAvailableLanguages,
  getTranslation,
}

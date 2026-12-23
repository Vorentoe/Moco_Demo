/**
 * How to use 311, in the languages the county publishes. Wording is the county's own, shortened, read
 * Dec 23, 2026 on its MC311 translation pages. Typing errors were corrected in the Amharic and Arabic text.
 * Have a native speaker check each one before launch.
 */
export interface Mc311Language {
  lang: string;
  label: string;
  rtl?: true;
  text: string[];
}

export const MC311_LANGUAGES: Mc311Language[] = [
  {
    lang: 'es',
    label: 'Español',
    text: [
      'Puede contactar a MC311 llamando al 311 en el condado o al 240-777-0311 desde cualquier otro lugar, de lunes a viernes, de 7:00 am a 7:00 pm.',
      'El Centro de Servicio al Cliente de MC311 ofrece un servicio de interpretación con más de 150 idiomas disponibles. Luego de llamar al 311, marque 2 para español.',
      'En caso de emergencia, por favor llame al 911.',
    ],
  },
  {
    lang: 'zh-Hant',
    label: '中文',
    text: [
      '週一至週五上午 7 點至晚間 7 點皆可撥打 311 (本縣內) 或 240-777-0311 (本縣外任何地區) 與 MC311 聯繫。',
      'MC311 客服中心提供的口譯服務涵蓋超過 150 種語言。撥打 311 後，請等待下一位客服代表為您申請以您偏好的語言進行通話。',
      '凡屬於緊急事件，請撥打 911。',
    ],
  },
  {
    lang: 'fr',
    label: 'Français',
    text: [
      'Vous pouvez joindre le MC311 en appelant le 311 à l’intérieur du comté ou le 240-777-0311 en dehors, du lundi au vendredi de 7h00 à 19h00.',
      'Le Centre de service client du MC311 propose des services d’interprétariat en plus de 150 langues. Après avoir composé le 311, restez en ligne et demandez au prochain représentant du service client de poursuivre l’appel dans la langue de votre choix.',
      'En cas d’urgence, composez le 911.',
    ],
  },
  {
    lang: 'ko',
    label: '한국어',
    text: [
      '월요일부터 금요일까지, 오전 7시부터 오후 7시까지, 카운티 내에서는 311번, 기타 지역에서는 240-777-0311번으로 전화하시면 MC311에 연결하실 수 있습니다.',
      'MC311 고객 서비스 센터는 150개 이상의 언어에 대해 통역 서비스를 제공합니다. 311로 전화하신 후, 계속 기다리신 후, 응대 가능한 고객 서비스 담당자가 응답하면 통화 시 사용하고자 하는 언어를 요청하십시오.',
      '긴급상황의 경우 911로 전화하십시오.',
    ],
  },
  {
    lang: 'vi',
    label: 'Tiếng Việt',
    text: [
      'Quý vị có thể liên lạc với Trung tâm MC311 bằng cách gọi 311 khi ở trong Hạt hoặc gọi 240-777-0311 từ bất kỳ nơi nào, từ 7:00 sáng đến 7:00 tối, thứ Hai đến thứ Sáu.',
      'Trung tâm Dịch vụ Khách hàng MC311 cung cấp dịch vụ thông dịch ngôn ngữ với hơn 150 ngôn ngữ. Sau khi gọi 311, hãy giữ máy để yêu cầu Đại diện dịch vụ khách hàng tiếp theo thực hiện cuộc gọi bằng ngôn ngữ mà quý vị chọn.',
      'Trong trường hợp khẩn cấp, vui lòng gọi 911.',
    ],
  },
  {
    lang: 'am',
    label: 'አማርኛ',
    text: [
      'በካውንቲው ውስጥ ከሰኞ እስከ አርብ ከ7 ኤኤም እስከ 7 ፒኤም ወደ 311 በመደወል፡ ከማንኛውም ሌላ ቦታ ደግሞ ወደ 240-777-0311 በመደወል MC311 ን ማግኘት ይችላሉ።',
      'የኤምሲ311 (MC311) የደንበኛ አገልግሎት ማእከል ከ 150 በላይ በሆኑ ቋንቋዎች የቋንቋ ትርጉም አገልግሎት ይሰጣል። ወደ 311 ሲደውሉ፡ የሚቀጥለውን የደንበኛ አገልግሎት ተወካይ በመረጡት ቋንቋ እንዲደውሉለት ለመጠየቅ መስመር ላይ ይቆዩ።',
      'ለአስቸኳይ ጉዳዮች፡ እባክዎ ወደ 911 ይደውሉ።',
    ],
  },
  {
    lang: 'ar',
    label: 'العربية',
    rtl: true,
    // The invisible marks around the phone number keep it from showing back to front.
    text: [
      'يمكنك الوصول إلى MC311 عن طريق الاتصال بالرقم 311 في المقاطعة، أو بالرقم \u2066240-777-0311\u2069 من أي مكان، من الاثنين إلى الجمعة من الساعة 07:00 صباحا حتى الساعة 07:00 مساء.',
      'يقدم مركز خدمة العملاء MC311 خدمة الترجمة الفورية وهنالك أكثر من 150 لغة متاحة. بعد الاتصال بالرقم 311، ابق على الخط للطلب من ممثل خدمة العملاء المتاح التالي إجراء المكالمة باللغة التي تختارها.',
      'للحالات الطارئة، يرجى الاتصال بالرقم 911.',
    ],
  },
];

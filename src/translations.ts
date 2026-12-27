export type Locale = 'fr' | 'en' | 'ar';
export const LANGUAGE_NAMES: Record<Locale, string> = { fr: 'Français', ar: 'العربية', en: 'English' };

/** key: [French, English, Arabic] */
const TEXT: Record<string, [string, string, string]> = {
  'nav.home': ['Accueil', 'Home', 'الرئيسية'],
  'nav.offers': ['Offres', 'Offers', 'العروض'],
  'nav.packages': ['Circuits', 'Packages', 'البرامج السياحية'],
  'nav.destinations': ['Destinations', 'Destinations', 'الوجهات'],
  'nav.about': ["L'agence", 'About', 'الوكالة'],
  'nav.support': ['Contact', 'Contact', 'اتصل بنا'],
  'nav.gallery': ['Photos', 'Photos', 'الصور'],
  'nav.blog': ['Conseils', 'Advice', 'نصائح'],
  'nav.main': ['Menu principal', 'Main menu', 'القائمة الرئيسية'],
  'nav.menu': ['Ouvrir ou fermer le menu', 'Open or close the menu', 'فتح القائمة أو إغلاقها'],
  'nav.theme': ['Changer le thème clair ou sombre', 'Switch light or dark theme', 'تغيير المظهر الفاتح أو الداكن'],
  'common.viewAll': ['Tout voir', 'View all', 'عرض الكل'],
  'board.destination': ['Destination', 'Destination', 'الوجهة'],
  'board.departure': ['Départ', 'Departure', 'الانطلاق'],
  'board.length': ['Durée', 'Length', 'المدة'],
  'board.price': ['Dès', 'From', 'ابتداءً من'],
  'board.flexible': ['Date au choix', 'Flexible dates', 'التاريخ حسب اختيارك'],
  'board.ask': ['Prix sur demande', 'Price on request', 'السعر عند الطلب'],
  'about.mission': ['Notre travail', 'What we do', 'عملنا'],
  'about.vision': ['Notre différence', 'What sets us apart', 'ما يميزنا'],
  'stat.toursCompleted': ['Voyages organisés', 'Trips organised', 'رحلة منظمة'],
  'stat.happyClients': ['Voyageurs', 'Travellers', 'مسافر'],
  'stat.countriesCovered': ['Pays', 'Countries', 'بلد'],
  'stat.yearsExperience': ["Années d'expérience", 'Years of experience', 'سنوات الخبرة'],
  'offers.all': ['Toutes', 'All', 'الكل'],
  'offers.flights': ['Vol inclus', 'Flight included', 'تشمل تذكرة الطائرة'],
  'page.offers.empty': [
    "Aucun départ n'est publié en ce moment. Contactez l'agence pour un voyage sur mesure.",
    'No departures are published right now. Contact the agency for a tailor-made trip.',
    'لا توجد رحلات منشورة حاليًا. اتصل بالوكالة لتنظيم رحلة على مقاسك.',
  ],
  'destination.related': ['Offres pour cette destination', 'Offers for this destination', 'عروض هذه الوجهة'],
  'contact.call': ['Téléphone', 'Phone', 'الهاتف'],
  'contact.write': ['Écrire un message', 'Send a message', 'أرسل رسالة'],
  'contact.email': ['Email', 'Email', 'البريد الإلكتروني'],
  'contact.office': ['Adresse', 'Address', 'العنوان'],
  'footer.rights': ['Tous droits réservés.', 'All rights reserved.', 'جميع الحقوق محفوظة.'],
  'detail.from': ['Dès', 'From', 'ابتداءً من'],
  'detail.perPerson': ['par personne', 'per person', 'للشخص الواحد'],
  'detail.departureDate': ['Départ', 'Departure', 'الذهاب'],
  'detail.returnDate': ['Retour', 'Return', 'العودة'],
  'detail.duration': ['Durée', 'Length', 'المدة'],
  'detail.flight': ['Vol', 'Flight', 'الرحلة الجوية'],
  'detail.airline': ['Compagnie', 'Airline', 'شركة الطيران'],
  'detail.baggage': ['Bagages', 'Baggage', 'الأمتعة'],
  'detail.hotel': ['Hôtel', 'Hotel', 'الفندق'],
  'detail.amenities': ["À l'hôtel", 'At the hotel', 'خدمات الفندق'],
  'detail.overview': ['Le voyage', 'The trip', 'عن الرحلة'],
  'detail.highlights': ['Points forts', 'Highlights', 'أبرز ما في الرحلة'],
  'detail.activities': ['Activités', 'Activities', 'الأنشطة'],
  'detail.included': ['Inclus', 'Included', 'السعر يشمل'],
  'detail.excluded': ['Non inclus', 'Not included', 'السعر لا يشمل'],
  'detail.pricing': ['Tarifs', 'Prices', 'الأسعار'],
  'detail.adult': ['Adulte', 'Adult', 'بالغ'],
  'detail.child': ['Enfant', 'Child', 'طفل'],
  'detail.singleSupplement': ['Supplément chambre individuelle', 'Single room supplement', 'إضافة الغرفة الفردية'],
  'detail.taxes': ['Taxes', 'Taxes', 'الرسوم'],
  'detail.requirements': ['Documents nécessaires', 'Documents you need', 'الوثائق المطلوبة'],
  'detail.conditions': ['Annulation et paiement', 'Cancellation and payment', 'الإلغاء والدفع'],
  'detail.passport': ['Passeport', 'Passport', 'جواز السفر'],
  'detail.visa': ['Visa', 'Visa', 'التأشيرة'],
  'detail.documents': ['Documents', 'Documents', 'الوثائق'],
  'detail.cancellation': ['Annulation', 'Cancellation', 'الإلغاء'],
  'detail.refund': ['Remboursement', 'Refund', 'استرجاع المبلغ'],
  'detail.booking': ['Réservation', 'Booking', 'الحجز'],
  'detail.photo': ['Photo', 'Photo', 'صورة'],
  'detail.share': ['Partager', 'Share', 'مشاركة'],
  'detail.copied': ['Lien copié', 'Link copied', 'تم نسخ الرابط'],
  'detail.book': ['Demander une réservation', 'Request a booking', 'اطلب الحجز'],
  'detail.notFound': ["Cette offre n'est plus disponible", 'This offer is no longer available', 'هذا العرض لم يعد متاحًا'],
  'detail.notFoundText': [
    'Elle est terminée ou a été retirée. Consultez les offres en cours.',
    'It has ended or was removed. See the current offers.',
    'انتهى العرض أو تم حذفه. اطلع على العروض الحالية.',
  ],
  'notFound.title': ['Page introuvable', 'Page not found', 'الصفحة غير موجودة'],
  'notFound.text': [
    "Le lien est incorrect ou la page n'existe plus.",
    'The link is wrong or the page no longer exists.',
    'الرابط غير صحيح أو الصفحة لم تعد موجودة.',
  ],
  'site.unavailable': ["Ce site n'est pas disponible", 'This website is not available', 'هذا الموقع غير متاح'],
  'site.unavailableText': [
    "Aucun site n'est actif à cette adresse.",
    'There is no active website at this address.',
    'لا يوجد موقع نشط على هذا العنوان.',
  ],
  'site.error': ["Le site n'a pas pu se charger", 'The website could not load', 'تعذر تحميل الموقع'],
  'site.errorText': [
    'Vérifiez votre connexion, puis réessayez.',
    'Check your connection, then try again.',
    'تحقق من اتصالك بالإنترنت ثم أعد المحاولة.',
  ],
  'site.retry': ['Réessayer', 'Try again', 'إعادة المحاولة'],
  'request.offer': ['Offre', 'Offer', 'العرض'],
  'request.name': ['Nom complet', 'Full name', 'الاسم الكامل'],
  'request.phone': ['Téléphone', 'Phone', 'الهاتف'],
  'request.phoneHint': ['Par exemple 0550 12 34 56', 'For example 0550 12 34 56', 'مثال: 0550 12 34 56'],
  'request.email': ['Email (facultatif)', 'Email (optional)', 'البريد الإلكتروني (اختياري)'],
  'request.adults': ['Adultes', 'Adults', 'البالغون'],
  'request.children': ['Enfants', 'Children', 'الأطفال'],
  'request.date': ['Date souhaitée', 'Preferred date', 'التاريخ المرغوب'],
  'request.message': ['Message', 'Message', 'الرسالة'],
  'request.askTitle': ['Demander un devis', 'Ask for a quote', 'اطلب عرض سعر'],
  'request.send': ['Envoyer la demande', 'Send request', 'إرسال الطلب'],
  'request.sending': ['Envoi en cours…', 'Sending…', 'جارٍ الإرسال…'],
  'request.sent': ['Demande envoyée', 'Request sent', 'تم إرسال الطلب'],
  'request.sentText': [
    "L'agence a reçu votre demande et vous rappellera. Rien n'est à payer pour l'instant.",
    'The agency has your request and will call you back. There is nothing to pay yet.',
    'استلمت الوكالة طلبك وستتصل بك. لا يوجد أي مبلغ للدفع الآن.',
  ],
  'request.whatsapp': ['Continuer sur WhatsApp', 'Continue on WhatsApp', 'المتابعة عبر واتساب'],
  'request.failed': [
    "La demande n'est pas partie. Vérifiez votre connexion et réessayez.",
    'The request was not sent. Check your connection and try again.',
    'لم يتم إرسال الطلب. تحقق من اتصالك ثم أعد المحاولة.',
  ],
  'request.failedWhatsapp': [
    "La demande n'est pas partie. Réessayez, ou envoyez-la sur WhatsApp.",
    'The request was not sent. Try again, or send it on WhatsApp.',
    'لم يتم إرسال الطلب. أعد المحاولة أو أرسله عبر واتساب.',
  ],
};

const pick = (i: 0 | 1 | 2) =>
  Object.fromEntries(Object.entries(TEXT).map(([k, v]) => [k, v[i]])) as Record<string, string>;

export const translations: Record<Locale, Record<string, string>> = {
  fr: pick(0), en: pick(1), ar: pick(2),
};

type Forms = Partial<Record<Intl.LDMLPluralRule, string>> & { other: string };
const UNITS: Record<Locale, { days: Forms; nights: Forms }> = {
  fr: { days: { one: '# jour', other: '# jours' }, nights: { one: '# nuit', other: '# nuits' } },
  en: { days: { one: '# day', other: '# days' }, nights: { one: '# night', other: '# nights' } },
  ar: {
    days: { one: 'يوم واحد', two: 'يومان', few: '# أيام', many: '# يومًا', other: '# يوم' },
    nights: { one: 'ليلة واحدة', two: 'ليلتان', few: '# ليالٍ', many: '# ليلة', other: '# ليلة' },
  },
};

/** "7 jours", "7 days", "7 أيام". */
export function duration(n: number, unit: 'days' | 'nights', locale: Locale): string {
  const forms = UNITS[locale][unit];
  return (forms[new Intl.PluralRules(locale).select(n)] ?? forms.other).replace('#', String(n));
}

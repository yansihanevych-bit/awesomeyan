import type { L } from "./types";

export type LegalKey = "privacy" | "terms" | "cookies";
export interface LegalDoc {
  title: string;
  updated: string;
  sections: { h: string; p: string[] }[];
}

/** Privacy & Terms are carried over from the current /policies page. Cookies Policy is new — review before launch. */
export const legal: L<Record<LegalKey, LegalDoc>> = {
  en: {
    privacy: {
      title: "Privacy Policy",
      updated: "Last updated: January 2026",
      sections: [
        { h: "1. Introduction", p: ["We at makeitpro.io (“Company,” “we,” or “us”) respect your privacy and are committed to protecting your personal data. This privacy policy explains how we collect, use, disclose, and safeguard your information when you visit our website and use our services."] },
        { h: "2. Information We Collect", p: ["Personal Data: Name, email, phone, company, project details.", "Automatically Collected: IP address, browser type, pages visited.", "Cookies: We use cookies to enhance your experience."] },
        { h: "3. Use of Your Information", p: ["To provide and maintain our services", "To respond to your inquiries", "To send promotional communications", "To improve and optimize our website", "To analyze usage patterns", "To comply with legal obligations"] },
        { h: "4. Disclosure of Your Information", p: ["We do not sell your personal information. We may share information with service providers and law enforcement if required by law."] },
        { h: "5. Data Retention", p: ["We retain your data only as long as necessary. You may request deletion by contacting us."] },
        { h: "6. Security", p: ["We implement measures to protect your data against unauthorized access, but no transmission over the Internet is 100% secure."] },
        { h: "7. Your Rights", p: ["You may have rights to access, correct, or delete your data, and opt-out of marketing communications."] },
        { h: "8. Contact Us", p: ["For questions, contact us at contact@yan-si.io."] },
      ],
    },
    terms: {
      title: "Terms & Conditions",
      updated: "Last updated: January 2026",
      sections: [
        { h: "1. Agreement to Terms", p: ["By using this website and our services, you accept and agree to be bound by these terms."] },
        { h: "2. Use License", p: ["Permission is granted to temporarily download one copy of materials for personal, non-commercial viewing only."] },
        { h: "3. Disclaimer", p: ["The materials on this website are provided 'as is' without warranties, express or implied."] },
        { h: "4. Limitations", p: ["We are not liable for damages arising from use or inability to use our services."] },
        { h: "5. Accuracy of Materials", p: ["We may make changes to materials on our website at any time without notice."] },
        { h: "6. Links", p: ["We are not responsible for the contents of linked sites."] },
        { h: "7. Modifications", p: ["We may revise these terms at any time without notice."] },
        { h: "8. Governing Law", p: ["These terms are governed by the laws of Ukraine."] },
        { h: "9. Intellectual Property Rights", p: ["All intellectual property rights are reserved."] },
        { h: "10. Contact Information", p: ["For questions, contact us at contact@yan-si.io."] },
      ],
    },
    cookies: {
      title: "Cookies Policy",
      updated: "Last updated: December 2026",
      sections: [
        { h: "1. What cookies are", p: ["Cookies are small text files stored in your browser. They help the website remember your preferences and understand how it is used."] },
        { h: "2. Cookies we use", p: ["Strictly necessary: language preference and your cookie choice. These cannot be switched off.", "Analytics: Google Analytics 4 / Google Tag Manager, loaded only after you accept.", "Marketing: advertising pixels (Google Ads, Meta), loaded only after you accept."] },
        { h: "3. UTM parameters", p: ["When you arrive from an ad, campaign tags (utm_source, utm_medium, utm_campaign, etc.) are stored in your browser session and attached to the form you send, so we know which campaign brought you."] },
        { h: "4. Managing cookies", p: ["You can change your choice at any time by clearing cookies in your browser; the banner will appear again. You can also block cookies in the browser settings."] },
        { h: "5. Contact", p: ["For questions, contact us at contact@yan-si.io."] },
      ],
    },
  },
  uk: {
    privacy: {
      title: "Політика конфіденційності",
      updated: "Востаннє оновлено: січень 2026",
      sections: [
        { h: "1. Вступ", p: ["Ми, makeitpro.io («Компанія», «ми»), поважаємо вашу приватність і прагнемо захищати ваші персональні дані. Ця політика конфіденційності пояснює, як ми збираємо, використовуємо, розкриваємо та захищаємо вашу інформацію під час відвідування нашого сайту та використання наших послуг."] },
        { h: "2. Яку інформацію ми збираємо", p: ["Персональні дані: Ім'я, email, телефон, компанія, деталі проєкту.", "Збирається автоматично: IP-адреса, тип браузера, відвідані сторінки.", "Файли cookie: Ми використовуємо файли cookie для покращення вашого досвіду використання сайту."] },
        { h: "3. Використання вашої інформації", p: ["Для надання та підтримки наших послуг", "Для відповіді на ваші запити", "Для надсилання рекламних повідомлень", "Для покращення та оптимізації нашого сайту", "Для аналізу патернів використання", "Для дотримання юридичних зобов'язань"] },
        { h: "4. Розкриття вашої інформації", p: ["Ми не продаємо вашу персональну інформацію. Ми можемо передавати інформацію постачальникам послуг та правоохоронним органам, якщо цього вимагає закон."] },
        { h: "5. Зберігання даних", p: ["Ми зберігаємо ваші дані лише стільки, скільки це необхідно. Ви можете подати запит на видалення, звернувшись до нас."] },
        { h: "6. Безпека", p: ["Ми впроваджуємо заходи для захисту ваших даних від несанкціонованого доступу, однак жодна передача даних через Інтернет не може бути захищена на 100%."] },
        { h: "7. Ваші права", p: ["Ви можете мати право на доступ до своїх даних, їх виправлення чи видалення, а також на відмову від маркетингових розсилок."] },
        { h: "8. Зв'язатися з нами", p: ["З питаннями звертайтесь на contact@yan-si.io."] },
      ],
    },
    terms: {
      title: "Умови надання послуг",
      updated: "Востаннє оновлено: січень 2026",
      sections: [
        { h: "1. Прийняття умов", p: ["Використовуючи цей сайт і наші послуги, ви погоджуєтесь дотримуватися цих умов."] },
        { h: "2. Ліцензія на використання", p: ["Надається дозвіл тимчасово завантажити одну копію матеріалів виключно для особистого некомерційного перегляду."] },
        { h: "3. Відмова від відповідальності", p: ["Матеріали на цьому сайті надаються «як є» без будь-яких гарантій, явних чи неявних."] },
        { h: "4. Обмеження відповідальності", p: ["Ми не несемо відповідальності за збитки, що виникають внаслідок використання або неможливості використання наших послуг."] },
        { h: "5. Точність матеріалів", p: ["Ми можемо вносити зміни до матеріалів на нашому сайті в будь-який час без попередження."] },
        { h: "6. Посилання", p: ["Ми не несемо відповідальності за вміст сайтів, на які веде посилання з нашого сайту."] },
        { h: "7. Зміни умов", p: ["Ми можемо переглядати ці умови в будь-який час без попередження."] },
        { h: "8. Застосовне право", p: ["Ці умови регулюються законодавством України."] },
        { h: "9. Права інтелектуальної власності", p: ["Усі права інтелектуальної власності захищені."] },
        { h: "10. Контактна інформація", p: ["З питаннями звертайтесь на contact@yan-si.io."] },
      ],
    },
    cookies: {
      title: "Політика cookies",
      updated: "Востаннє оновлено: грудень 2026",
      sections: [
        { h: "1. Що таке cookies", p: ["Cookies — це невеликі текстові файли, які зберігаються у вашому браузері. Вони допомагають сайту запам'ятовувати ваші налаштування та розуміти, як ним користуються."] },
        { h: "2. Які cookies ми використовуємо", p: ["Строго необхідні: мова сайту та ваш вибір щодо cookies. Їх не можна вимкнути.", "Аналітичні: Google Analytics 4 / Google Tag Manager — завантажуються лише після вашої згоди.", "Маркетингові: рекламні пікселі (Google Ads, Meta) — завантажуються лише після вашої згоди."] },
        { h: "3. UTM-мітки", p: ["Коли ви переходите з реклами, мітки кампанії (utm_source, utm_medium, utm_campaign тощо) зберігаються в сесії браузера й додаються до форми, яку ви надсилаєте, щоб ми знали, яка кампанія вас привела."] },
        { h: "4. Керування cookies", p: ["Ви можете змінити свій вибір у будь-який момент, очистивши cookies у браузері — банер з'явиться знову. Також cookies можна заблокувати в налаштуваннях браузера."] },
        { h: "5. Контакти", p: ["З питаннями звертайтесь на contact@yan-si.io."] },
      ],
    },
  },
};

/** URL of each legal page (new standalone pages; /policies keeps all three for the old URL) */
export const legalPaths: Record<LegalKey, string> = {
  privacy: "privacy-policy",
  terms: "terms-and-conditions",
  cookies: "cookies-policy",
};

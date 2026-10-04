/**
 * PWA module — registers the service worker for offline support.
 *
 * ისტორია: ადრე ყოველ ჩატვირთვაზე ყველა არსებული service worker-ს
 * აუქმებდა და შემდეგ თავიდან არეგისტრირებდა — ასე offline ქეში ყოველ
 * ვიზიტზე ინგრეოდა. ახლა მხოლოდ რეგისტრაცია (განახლებას ბრაუზერი
 * თვითონ ამუშავებს, sw.js-ის შეცვლისას).
 */

export function registerSW() {
  if (!('serviceWorker' in navigator)) return;
  // secure context = https, localhost ან 127.0.0.1
  if (!window.isSecureContext) return;

  // init() JSON-ს ელოდება, ამიტომ 'load' შეიძლება უკვე გავლილი იყოს —
  // ორივე შემთხვევას ვამუშავებთ, თორემ რეგისტრაცია საერთოდ არ ხდება.
  const register = () => {
    navigator.serviceWorker.register('sw.js').catch(() => {
      /* რეგისტრაცია ჩავარდა — აპი მაინც მუშაობს, უბრალოდ offline არ იქნება */
    });
  };

  if (document.readyState === 'complete') register();
  else window.addEventListener('load', register, { once: true });
}

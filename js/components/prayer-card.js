/**
 * PrayerCard component — renders a prayer from data
 *
 * ტექსტი მონაცემებიდან ყოველთვის გაუქმებული (escaped) მოდის; HTML-ად
 * მხოლოდ ნებადართული inline ტეგები ბრუნდება (ამინ-ხაზგასმა, დახრილი
 * შრიფტი, <br>). ასე მონაცემში შემთხვევით მოხვედრილი ტეგი ვერაფერს
 * გააფუჭებს — არც განლაგებას, არც უსაფრთხოებას.
 */
const ALLOWED_INLINE = /&lt;(\/)?(span|br|strong)(\s+class="(?:amen|red|italic)")?\s*\/?&gt;/g;

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function safeLine(text) {
  return escapeHtml(text).replace(ALLOWED_INLINE, (match, close, tag, attr) =>
    `<${close || ''}${tag}${attr || ''}>`
  );
}

function renderSection(section) {
  switch (section.type) {
    case 'text':
      return `
        <div class="prayer-text">
          ${section.lines.map(line => `<p>${safeLine(line)}</p>`).join('')}
        </div>
      `;

    case 'ornament':
      return `<div class="ornament-sep">❧ &nbsp; ❧ &nbsp; ❧</div>`;

    case 'liturgy':
      return `
        <div class="prayer-text">
          ${section.lines.map(([left, right]) => `
            <div class="liturgy-line">
              <span>${safeLine(left)}</span>
              <span class="liturgy-response">${safeLine(right)}</span>
            </div>
          `).join('')}
        </div>
      `;

    case 'note':
      return `<div class="italic-note">${safeLine(section.text)}</div>`;

    case 'signature':
      return `<div class="signature">${safeLine(section.text)}</div>`;

    default:
      return '';
  }
}

export function renderPrayer(prayer) {
  const sectionsHTML = prayer.sections.map(renderSection).join('');

  return `
    <div class="card-crown">
      <div class="card-crown-ornament">✛ &nbsp; ✛ &nbsp; ✛</div>
      <div class="card-title">${escapeHtml(prayer.title)}</div>
      ${prayer.subtitle ? `<div class="card-subtitle">${escapeHtml(prayer.subtitle)}</div>` : ''}
    </div>
    <div class="card-body">
      <div class="prayer-section">
        ${sectionsHTML}
      </div>
    </div>
  `;
}

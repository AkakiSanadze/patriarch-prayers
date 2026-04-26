/**
 * PrayerCard component — renders a prayer from data
 */

function renderSection(section) {
  switch (section.type) {
    case 'text':
      return `
        <div class="prayer-text">
          ${section.lines.map(line => `<p>${line}</p>`).join('')}
        </div>
      `;

    case 'ornament':
      return `<div class="ornament-sep">❧ &nbsp; ❧ &nbsp; ❧</div>`;

    case 'liturgy':
      return `
        <div class="prayer-text">
          ${section.lines.map(([left, right]) => `
            <div class="liturgy-line">
              <span>${left}</span>
              <span class="liturgy-response">${right}</span>
            </div>
          `).join('')}
        </div>
      `;

    case 'note':
      return `<div class="italic-note">${section.text}</div>`;

    case 'signature':
      return `<div class="signature">${section.text}</div>`;

    default:
      return '';
  }
}

export function renderPrayer(prayer) {
  const sectionsHTML = prayer.sections.map(renderSection).join('');

  return `
    <div class="card-crown">
      <div class="card-crown-ornament">✛ &nbsp; ✛ &nbsp; ✛</div>
      <div class="card-title">${prayer.title}</div>
      ${prayer.subtitle ? `<div class="card-subtitle">${prayer.subtitle}</div>` : ''}
    </div>
    <div class="card-body">
      <div class="prayer-section">
        ${sectionsHTML}
      </div>
    </div>
  `;
}
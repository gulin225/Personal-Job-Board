export function getCompanyLogoUrl(company: string): string {
  if (!company) return 'https://ui-avatars.com/api/?name=Engineering&background=1e293b&color=38bdf8&bold=true';
  
  const name = company.trim();
  const slug = name.toLowerCase().replace(/[^a-z0-9]/g, '');

  const simpleIconsMap: Record<string, string> = {
    nvidia: 'nvidia',
    amd: 'amd',
    intel: 'intel',
    qualcomm: 'qualcomm',
    apple: 'apple',
    tesla: 'tesla',
    spacex: 'spacex',
    microsoft: 'microsoft',
    google: 'google',
    palantir: 'palantir',
    linear: 'linear',
    honeywell: 'honeywell',
    siemens: 'siemens',
    amazon: 'amazon',
    ibm: 'ibm',
    cisco: 'cisco',
    hp: 'hp',
    dell: 'dell',
  };

  if (simpleIconsMap[slug]) {
    return `https://cdn.simpleicons.org/${simpleIconsMap[slug]}`;
  }

  return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=1e293b&color=38bdf8&bold=true&length=2`;
}

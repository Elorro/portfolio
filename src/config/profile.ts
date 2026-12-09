export type Profile = {
  email: string;
  github: string;
  linkedin: string;
  cv: { es?: string; en?: string };
};

export function getProfile(source = process.env.CONTENT_SOURCE ?? 'real'): Profile {
  return {
    email: 'luisalfredoaraque@gmail.com',
    github: 'https://github.com/Elorro',
    linkedin: 'https://www.linkedin.com/in/luis-alfredo-araque-ovalle',
    cv: source === 'fixtures' ? {} : { es: '/cv-es.pdf', en: '/cv-en.pdf' },
  };
}

export const profile = getProfile();

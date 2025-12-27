// On n'importe RIEN de 'next/server' car ce n'est pas un projet Next.js
// Request et Response sont disponibles globalement dans l'environnement Edge

export default function middleware(req: Request) {
  // Ton utilisateur spécifique
  const USER_NAME = 'admin2@glowrate.app';
  
  // 👇 CHANGE LE TEXTE CI-DESSOUS PAR TON MOT DE PASSE
  const PASSWORD = 'BiggestMarketerLSB'; 

  const basicAuth = req.headers.get('authorization');

  // Si pas d'auth ou auth invalide, on renvoie une 401
  if (!basicAuth) {
    return new Response('Accès réservé.', {
      status: 401,
      headers: {
        'WWW-Authenticate': 'Basic realm="Secure Area"',
      },
    });
  }

  const authValue = basicAuth.split(' ')[1];
  // atob est standard, pas besoin d'import
  const [user, pwd] = atob(authValue).split(':');

  if (user === USER_NAME && pwd === PASSWORD) {
    // Dans un middleware Edge standard (hors Next.js), 
    // pour "laisser passer", on renvoie simplement fetch(req)
    // ou on utilise la librairie @vercel/edge si installée, 
    // mais fetch(req) est la méthode "vanilla" la plus simple.
    return fetch(req);
  }

  // Si mot de passe incorrect
  return new Response('Accès réservé.', {
    status: 401,
    headers: {
      'WWW-Authenticate': 'Basic realm="Secure Area"',
    },
  });
}

// La config reste la même, Vercel la comprend
export const config = {
  matcher: ['/((?!assets/|favicon.ico).*)'], // J'ai adapté le matcher pour Vite (dossier assets)
};

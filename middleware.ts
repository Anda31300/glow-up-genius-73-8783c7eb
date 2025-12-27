import { NextRequest, NextResponse } from 'next/server';

export function middleware(req: NextRequest) {
  // 1. C'est ici que tu configures tes identifiants toi-même
  const USER_NAME = 'admin2@glowrate.app';
  
  // 👇 REMPLACE LE TEXTE ENTRE GUILLEMETS PAR LE MOT DE PASSE QUE TU VEUX
  const PASSWORD = 'BiggestMarketerLSB'; 

  const basicAuth = req.headers.get('authorization');

  if (basicAuth) {
    const authValue = basicAuth.split(' ')[1];
    // Décodage de l'utilisateur et du mot de passe
    const [user, pwd] = atob(authValue).split(':');

    // Vérification stricte
    if (user === USER_NAME && pwd === PASSWORD) {
      return NextResponse.next();
    }
  }

  // Si les identifiants sont faux ou absents, on bloque l'accès
  return new NextResponse('Accès réservé à l\'administrateur.', {
    status: 401,
    headers: {
      'WWW-Authenticate': 'Basic realm="Secure Area"',
    },
  });
}

// Optionnel : Cette configuration applique la protection à tout le site
// sauf aux fichiers statiques (images, etc.) pour ne pas casser le design
export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};

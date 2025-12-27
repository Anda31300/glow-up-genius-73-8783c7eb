import { NextRequest, NextResponse } from 'next/server';

export function middleware(req: NextRequest) {
  // Ton utilisateur spécifique
  const USER_NAME = 'admin2@glowrate.app';
  
  // 👇 CHANGE LE TEXTE CI-DESSOUS PAR TON MOT DE PASSE
  const PASSWORD = 'ton_mot_de_passe_ici'; 

  const basicAuth = req.headers.get('authorization');

  if (basicAuth) {
    const authValue = basicAuth.split(' ')[1];
    const [user, pwd] = atob(authValue).split(':');

    if (user === USER_NAME && pwd === PASSWORD) {
      return NextResponse.next();
    }
  }

  return new NextResponse('Accès réservé.', {
    status: 401,
    headers: {
      'WWW-Authenticate': 'Basic realm="Secure Area"',
    },
  });
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};

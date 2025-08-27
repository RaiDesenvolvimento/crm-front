import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const PUBLIC = [
  /^\/login$/,
  /^\/_next\//,
  /^\/assets\//,
  /^\/favicon\.ico$/,
  /^\/api\//, 
]

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl

  if (PUBLIC.some((re) => re.test(pathname))) return NextResponse.next()

  const token = req.cookies.get('token')?.value
  if (!token) {
    const url = req.nextUrl.clone()
    url.pathname = '/login'
    url.searchParams.set('next', pathname)
    return NextResponse.redirect(url)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!_next|assets|favicon.ico).*)'],
}

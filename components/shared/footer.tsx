'use client';

import Link from 'next/link';
import { Star, Github, Twitter, Mail } from 'lucide-react';

export function Footer() {
  return (
    <footer className="relative mt-32 border-t border-white/10 px-6 py-12">
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="relative flex h-9 w-9 items-center justify-center">
                <div className="absolute inset-0 rounded-full bg-gradient-to-br from-space-cosmic via-space-nebula to-space-purple opacity-60 blur-sm" />
                <Star className="relative h-5 w-5 text-white" fill="currentColor" />
              </div>
              <span className="font-display text-sm font-semibold text-white">
                Starlight <span className="text-gradient-gold">Time Machine</span>
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-sm text-white/50">
              Every photon reaching Earth today began its journey hundreds or thousands of years ago.
              Discover the history hidden inside the night sky.
            </p>
          </div>
          <div>
            <p className="mb-3 text-xs font-medium uppercase tracking-wider text-white/40">Explore</p>
            <ul className="space-y-2 text-sm">
              <li><Link href="/galaxy" className="text-white/60 hover:text-white">3D Galaxy</Link></li>
              <li><Link href="/timeline" className="text-white/60 hover:text-white">Earth Timeline</Link></li>
              <li><Link href="/compare" className="text-white/60 hover:text-white">Compare Stars</Link></li>
              <li><Link href="/favorites" className="text-white/60 hover:text-white">Favorites</Link></li>
            </ul>
          </div>
          <div>
            <p className="mb-3 text-xs font-medium uppercase tracking-wider text-white/40">About</p>
            <ul className="space-y-2 text-sm">
              <li><Link href="/about" className="text-white/60 hover:text-white">The Project</Link></li>
              <li><Link href="/about#gallery" className="text-white/60 hover:text-white">NASA Gallery</Link></li>
              <li><Link href="/about#story" className="text-white/60 hover:text-white">AI Cosmic Guide</Link></li>
              <li><Link href="/about#visibility" className="text-white/60 hover:text-white">Sky Visibility</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 sm:flex-row">
          <p className="text-xs text-white/40">
            Star data from SIMBAD, NASA, and ESA. Built with light from across the galaxy.
          </p>
          <div className="flex gap-3">
            <a href="#" className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-white/50 transition-colors hover:text-white"><Github className="h-4 w-4" /></a>
            <a href="#" className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-white/50 transition-colors hover:text-white"><Twitter className="h-4 w-4" /></a>
            <a href="#" className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-white/50 transition-colors hover:text-white"><Mail className="h-4 w-4" /></a>
          </div>
        </div>
      </div>
    </footer>
  );
}

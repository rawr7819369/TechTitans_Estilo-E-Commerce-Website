import Link from 'next/link';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Facebook, Instagram, Twitter } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-secondary text-secondary-foreground">
      <div className="container mx-auto px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div>
            <h2 className="font-headline text-2xl font-bold text-primary">
              ESTILO
            </h2>
            <p className="mt-4 max-w-xs text-sm text-muted-foreground">
              Modern, minimal, and lifestyle-ready Filipino clothing.
            </p>
            <div className="mt-6 flex gap-4">
              <Link href="#" className="hover:opacity-75">
                <span className="sr-only">Facebook</span>
                <Facebook />
              </Link>
              <Link href="#" className="hover:opacity-75">
                <span className="sr-only">Instagram</span>
                <Instagram />
              </Link>
              <Link href="#" className="hover:opacity-75">
                <span className="sr-only">Twitter</span>
                <Twitter />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 lg:col-span-2 lg:grid-cols-4">
            <div>
              <p className="font-semibold">Shop</p>
              <ul className="mt-4 space-y-2 text-sm">
                <li><Link href="/products?category=Women" className="hover:text-primary">Women</Link></li>
                <li><Link href="/products?category=Men" className="hover:text-primary">Men</Link></li>
                <li><Link href="/products?category=Kids" className="hover:text-primary">Kids</Link></li>
                <li><Link href="/products" className="hover:text-primary">All</Link></li>
              </ul>
            </div>
            <div>
              <p className="font-semibold">About</p>
              <ul className="mt-4 space-y-2 text-sm">
                <li><Link href="/about" className="hover:text-primary">Our Story</Link></li>
                <li><Link href="/contact" className="hover:text-primary">Contact Us</Link></li>
                <li><Link href="/faq" className="hover:text-primary">FAQs</Link></li>
              </ul>
            </div>
            <div>
              <p className="font-semibold">Legal</p>
              <ul className="mt-4 space-y-2 text-sm">
                <li><Link href="#" className="hover:text-primary">Terms of Service</Link></li>
                <li><Link href="#" className="hover:text-primary">Privacy Policy</Link></li>
                <li><Link href="#" className="hover:text-primary">Shipping Policy</Link></li>
              </ul>
            </div>
            <div>
              <p className="font-semibold">Newsletter</p>
              <p className="mt-4 text-sm text-muted-foreground">
                Subscribe for the latest styles and sales.
              </p>
              <form className="mt-2 flex gap-2">
                <Input
                  type="email"
                  placeholder="Your Email"
                  className="w-full bg-background/20 border-border/50 text-foreground placeholder:text-muted-foreground/60"
                />
                <Button type="submit" variant="primary" className="shrink-0">
                  Join
                </Button>
              </form>
            </div>
          </div>
        </div>
        <div className="mt-12 border-t border-border/20 pt-8 text-center text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} ESTILO. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}

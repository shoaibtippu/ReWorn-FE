import Link from 'next/link';
import {
  Shirt,
  PersonStanding,
  Baby,
  ShoppingBag,
  Footprints,
  Gem,
  Layers,
  Briefcase,
} from 'lucide-react';

const CATEGORIES = [
  { name: 'Women',       icon: Shirt,           href: '/products?search=Women'       },
  { name: 'Men',         icon: PersonStanding,   href: '/products?search=Men'         },
  { name: 'Kids',        icon: Baby,             href: '/products?search=Kids'        },
  { name: 'Bags',        icon: ShoppingBag,      href: '/products?search=Bags'        },
  { name: 'Shoes',       icon: Footprints,       href: '/products?search=Shoes'       },
  { name: 'Accessories', icon: Gem,              href: '/products?search=Accessories' },
  { name: 'Outerwear',   icon: Layers,           href: '/products?search=Outerwear'   },
  { name: 'Formal',      icon: Briefcase,        href: '/products?search=Formal'      },
];

export default function HomePage() {
  return (
    <main>
      {/* Hero */}
      <section className="bg-forest text-white py-24 px-4 text-center">
        <h1 className="font-display text-5xl md:text-6xl font-bold leading-tight mb-4">
          Wear it again.<br />
          <span className="text-tan">Make it yours.</span>
        </h1>
        <p className="text-white/70 text-lg mb-10 max-w-xl mx-auto">
          Pakistan&apos;s premium peer-to-peer thrift marketplace. Buy and sell preloved fashion
          — sustainably, authentically, affordably.
        </p>
        <div className="flex justify-center gap-4 flex-wrap">
          <Link
            href="/products"
            className="bg-tan text-charcoal px-8 py-3 rounded-xl font-medium text-sm hover:bg-tan/90 transition-colors"
          >
            Browse listings
          </Link>
          <Link
            href="/signup"
            className="border border-white/40 text-white px-8 py-3 rounded-xl font-medium text-sm hover:bg-white/10 transition-colors"
          >
            Start selling
          </Link>
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <h2 className="font-display text-2xl font-semibold text-charcoal mb-8">Shop by category</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-3">
          {CATEGORIES.map(({ name, icon: Icon, href }) => (
            <Link
              key={name}
              href={href}
              className="flex flex-col items-center gap-3 bg-white rounded-2xl py-6 px-2 hover:shadow-md hover:scale-[1.02] transition-all group"
            >
              <div className="w-12 h-12 rounded-full bg-forest/8 flex items-center justify-center group-hover:bg-forest/15 transition-colors">
                <Icon size={22} className="text-forest" strokeWidth={1.5} />
              </div>
              <p className="text-xs font-medium text-charcoal/70 group-hover:text-forest transition-colors text-center leading-tight">
                {name}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-white py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="font-display text-2xl font-semibold text-charcoal mb-10">How RE:WORN works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { step: '01', title: 'List your item', desc: 'Upload photos, set your price, and describe your preloved piece in minutes.' },
              { step: '02', title: 'Connect with buyers', desc: 'Chat securely, negotiate offers, and agree on a price that works for everyone.' },
              { step: '03', title: 'Complete the sale', desc: 'Meet safely or arrange delivery. Your wardrobe finds its next home.' },
            ].map(({ step, title, desc }) => (
              <div key={step} className="text-left">
                <span className="font-display text-5xl font-bold text-tan">{step}</span>
                <h3 className="font-semibold text-charcoal mt-3 mb-2">{title}</h3>
                <p className="text-sm text-charcoal/60 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

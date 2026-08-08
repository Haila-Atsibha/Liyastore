"use client";

import Link from "next/link";
import { 
  ArrowRight, 
  Check, 
  Star, 
  ShoppingBag, 
  Truck, 
  ShieldCheck, 
  Clock, 
  Sparkles,
  Smartphone,
  Laptop,
  Shirt,
  Footprints,
  ShoppingBagIcon,
  Home as HomeIcon,
  MessageSquare,
  BadgeAlert
} from "lucide-react";

const promises = [
  { icon: Truck, title: "Fast Doorstep Delivery", text: "Quick and reliable shipping for all your orders." },
  { icon: ShieldCheck, title: "Secure Payments", text: "Encrypted transactions and multiple payment options." },
  { icon: Star, title: "Premium 24/7 Support", text: "Our friendly team is always here to assist you." },
];

const categories = [
  { name: "Electronics", icon: Laptop, count: "120+ Products", bg: "bg-blue-50 text-blue-600" },
  { name: "Phones & Accessories", icon: Smartphone, count: "80+ Products", bg: "bg-emerald-50 text-emerald-600" },
  { name: "Fashion", icon: Shirt, count: "250+ Products", bg: "bg-purple-50 text-purple-600" },
  { name: "Shoes", icon: Footprints, count: "90+ Products", bg: "bg-amber-50 text-amber-600" },
  { name: "Bags", icon: ShoppingBagIcon, count: "60+ Products", bg: "bg-rose-50 text-rose-600" },
  { name: "Home & Kitchen", icon: HomeIcon, count: "150+ Products", bg: "bg-teal-50 text-teal-600" },
];

const featuredProducts = [
  {
    name: "iPhone 15 Pro Max",
    price: 1199.99,
    category: "Phones & Accessories",
    rating: 5,
    reviews: 142,
    badge: "Hot",
    image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=400&q=80"
  },
  {
    name: "Wireless Noise-Cancelling Headphones",
    price: 299.99,
    category: "Electronics",
    rating: 5,
    reviews: 88,
    badge: "Popular",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=400&q=80"
  },
  {
    name: "Classic Leather Jacket",
    price: 149.50,
    category: "Fashion",
    rating: 4.8,
    reviews: 64,
    badge: "Best Seller",
    image: "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=400&q=80"
  },
  {
    name: "Retro Running Sneakers",
    price: 89.99,
    category: "Shoes",
    rating: 4.7,
    reviews: 52,
    badge: "New",
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=400&q=80"
  }
];

const reviews = [
  {
    name: "Daniel S.",
    role: "Verified Buyer",
    rating: 5,
    comment: "Ordered an iPhone and headphones. Super fast shipping, pristine packaging, and amazing prices. Liya's Store is my new go-to!",
  },
  {
    name: "Lisa J.",
    role: "Tech Enthusiast",
    rating: 5,
    comment: "The noise-cancelling headphones are a lifesaver for my daily commute. Exceptional sound quality and the transaction was seamless.",
  },
  {
    name: "Robert T.",
    role: "Regular Customer",
    rating: 4,
    comment: "Great quality leather jacket and shoes. Fits perfectly and very comfortable. Customer service was very helpful when I needed to update my delivery details.",
  }
];

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-50/50 text-slate-900">
      {/* Background Orbs */}
      <div className="pointer-events-none absolute -left-32 top-20 h-96 w-96 rounded-full bg-blue-400/10 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 top-0 h-96 w-96 rounded-full bg-indigo-500/10 blur-3xl" />

      {/* Header */}
      <header className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-5 lg:px-8">
        <Link href="/" className="flex items-center gap-3.5" aria-label="Liya's Store home">
          <div className="grid h-10 w-10 place-items-center rounded-2xl bg-blue-600 font-bold text-white shadow-lg shadow-blue-500/20 text-xl">S</div>
          <span className="text-xl font-bold tracking-tight text-slate-900">
            Liya&apos;s <span className="text-blue-600">Store</span>
          </span>
        </Link>
        <nav className="flex items-center gap-4 text-sm font-semibold">
          <Link href="/login" className="rounded-full px-4 py-2 text-slate-600 transition hover:bg-slate-100 hover:text-blue-600">Sign in</Link>
          <Link href="/register" className="rounded-full bg-blue-600 px-6 py-2.5 text-white shadow-md shadow-blue-600/10 transition hover:-translate-y-0.5 hover:bg-blue-700">Create account</Link>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 mx-auto grid max-w-7xl items-center gap-12 px-6 pb-20 pt-10 lg:grid-cols-[1.1fr_.9fr] lg:px-8 lg:pb-28 lg:pt-16">
        <div className="max-w-2xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50/70 px-4 py-1.5 text-xs font-bold tracking-wide text-blue-700 shadow-sm">
            <Sparkles className="h-3.5 w-3.5" /> WE ALMOST SELL EVERYTHING
          </div>
          <h1 className="font-sans text-5xl font-extrabold leading-[1.05] tracking-tight text-slate-900 sm:text-6xl lg:text-7xl">
            Everything you need, <br />
            <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">in one single place.</span>
          </h1>
          <p className="mt-6 max-w-lg text-base leading-8 text-slate-600 sm:text-lg">
            Discover a premium, hassle-free shopping experience. Browse top-tier electronics, fashion, home essentials, groceries, and so much more.
          </p>
          <div className="mt-8 flex flex-col gap-3.5 sm:flex-row">
            <Link href="/register" className="group inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full bg-blue-600 px-8 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:-translate-y-0.5 hover:bg-blue-700">
              Start shopping now <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </Link>
            <Link href="/login" className="inline-flex min-h-12 items-center justify-center rounded-full border border-slate-200 bg-white px-8 text-sm font-bold text-slate-700 shadow-sm transition hover:border-blue-600 hover:text-blue-600">
              Access my account
            </Link>
          </div>
          <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium text-slate-600">
            {["Curated selection", "Secure online checkout", "Fast doorstep shipping"].map((item) => (
              <span key={item} className="flex items-center gap-2">
                <Check className="h-4.5 w-4.5 text-blue-600" />
                {item}
              </span>
            ))}
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-lg">
          <div className="absolute -inset-4 rounded-[2.5rem] bg-slate-100 rotate-2" />
          <div className="relative overflow-hidden rounded-[2rem] bg-slate-200 shadow-2xl shadow-slate-300">
            <img 
              src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=85" 
              alt="Premium items on Liya's Store" 
              className="h-[400px] w-full object-cover sm:h-[500px]" 
            />
            <div className="absolute inset-x-5 bottom-5 rounded-2xl bg-white/95 p-5 shadow-lg backdrop-blur-md sm:inset-x-6 sm:bottom-6 sm:p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[.16em] text-blue-600">Featured Pick</p>
                  <h2 className="mt-1.5 text-lg font-bold text-slate-900">Audio Comfort Elite</h2>
                  <p className="mt-1 text-sm text-slate-500">Unmatched sound and premium isolation.</p>
                </div>
                <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-700">New</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Categories */}
      <section className="border-t border-slate-200 bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">Popular Categories</h2>
            <p className="mx-auto mt-4 max-w-xl text-base text-slate-500">
              Browse our most-visited categories and discover handpicked quality merchandise.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-6">
            {categories.map(({ name, icon: Icon, count, bg }) => (
              <Link 
                key={name} 
                href="/login" 
                className="group flex flex-col items-center rounded-2xl border border-slate-100 bg-slate-50/50 p-6 text-center shadow-sm transition hover:-translate-y-1 hover:border-blue-200 hover:bg-white hover:shadow-md"
              >
                <div className={`grid h-12 w-12 place-items-center rounded-xl ${bg} transition group-hover:scale-110`}>
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-4 font-bold text-slate-900 text-sm group-hover:text-blue-600">{name}</h3>
                <p className="mt-1 text-xs text-slate-400 font-medium">{count}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row sm:items-end">
            <div className="text-center sm:text-left">
              <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">Featured Products</h2>
              <p className="mt-3 text-base text-slate-500">Trending items our customers absolutely love.</p>
            </div>
            <Link href="/login" className="group flex items-center gap-1.5 text-sm font-bold text-blue-600 hover:text-blue-700">
              View all products <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </Link>
          </div>

          <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {featuredProducts.map((p) => (
              <div 
                key={p.name} 
                className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white p-3 shadow-sm transition hover:shadow-lg"
              >
                <div className="relative aspect-square overflow-hidden rounded-xl bg-slate-100">
                  <img 
                    src={p.image} 
                    alt={p.name} 
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105" 
                  />
                  {p.badge && (
                    <span className="absolute left-3 top-3 rounded-full bg-slate-900/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-sm">
                      {p.badge}
                    </span>
                  )}
                </div>
                <div className="flex flex-1 flex-col pt-4">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{p.category}</p>
                  <h3 className="mt-1.5 text-base font-bold text-slate-900 line-clamp-1 group-hover:text-blue-600">{p.name}</h3>
                  <div className="mt-2 flex items-center gap-1">
                    <div className="flex text-amber-400">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="h-3.5 w-3.5 fill-current" />
                      ))}
                    </div>
                    <span className="text-xs text-slate-400 font-medium">({p.reviews})</span>
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-lg font-extrabold text-slate-900">${p.price}</span>
                    <Link href="/login" className="rounded-full bg-slate-100 p-2 text-slate-600 transition hover:bg-blue-600 hover:text-white" aria-label="Add to cart">
                      <ShoppingBag className="h-4.5 w-4.5" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Flash Deals / Banner */}
      <section className="mx-auto max-w-7xl px-6 pb-8 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-slate-900 px-6 py-12 shadow-xl sm:px-12 sm:py-16 lg:px-16">
          <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-blue-500/20 blur-3xl" />
          <div className="relative z-10 mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/10 px-3.5 py-1 text-xs font-bold text-blue-400">
              <Clock className="h-3.5 w-3.5" /> LIMITED TIME OFFER
            </span>
            <h2 className="mt-6 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Flash Deal: 20% Off Everything
            </h2>
            <p className="mt-4 text-base leading-7 text-slate-300">
              Create an account today and use promo code <strong className="text-white">WELCOME20</strong> at checkout to claim 20% off your entire first order.
            </p>
            <div className="mt-8 flex justify-center">
              <Link href="/register" className="rounded-full bg-white px-8 py-3 text-sm font-bold text-slate-900 shadow-sm transition hover:bg-slate-100 hover:text-blue-600">
                Claim discount code
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Promises section */}
      <section className="border-y border-slate-200 bg-white py-12">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="grid gap-8 sm:grid-cols-3">
            {promises.map(({ icon: Icon, title, text }) => (
              <article key={title} className="flex gap-4">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-blue-50 text-blue-600">
                  <Icon className="h-5.5 w-5.5" />
                </span>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">{title}</h3>
                  <p className="mt-1 text-sm text-slate-500 leading-relaxed">{text}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Reviews */}
      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">What Our Customers Say</h2>
            <p className="mt-4 text-base text-slate-500">Read verified reviews from customers shopping across our store catalog.</p>
          </div>

          <div className="mt-12 grid gap-8 sm:grid-cols-3">
            {reviews.map((r, i) => (
              <div key={i} className="flex flex-col justify-between rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                <div>
                  <div className="flex text-amber-400">
                    {[...Array(r.rating)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <p className="mt-4 text-sm leading-7 text-slate-600 italic">&ldquo;{r.comment}&rdquo;</p>
                </div>
                <div className="mt-6 flex items-center gap-3">
                  <div className="grid h-9 w-9 place-items-center rounded-full bg-slate-100 text-xs font-bold text-slate-600">
                    {r.name.charAt(0)}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">{r.name}</h4>
                    <p className="text-xs text-slate-400 font-medium">{r.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="border-t border-slate-200 bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="rounded-3xl bg-slate-900 px-6 py-12 shadow-xl sm:px-12 sm:py-16 lg:px-16 lg:flex lg:items-center lg:justify-between lg:gap-8">
            <div className="lg:max-w-md">
              <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">Stay updated with fresh deals</h2>
              <p className="mt-3 text-sm text-slate-300">
                Subscribe to our weekly newsletter to receive exclusive coupons, flash deal notices, and new arrivals catalogs.
              </p>
            </div>
            <form className="mt-8 flex flex-col gap-3 sm:flex-row lg:mt-0 lg:max-w-md lg:flex-1" onSubmit={(e) => e.preventDefault()}>
              <input 
                type="email" 
                required 
                placeholder="Enter your email address" 
                className="w-full rounded-full border-0 bg-white/10 px-5 py-3 text-sm text-white placeholder-slate-400 shadow-sm ring-1 ring-inset ring-white/10 focus:bg-white/20 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button 
                type="submit" 
                className="w-full shrink-0 rounded-full bg-blue-600 px-6 py-3 text-sm font-bold text-white shadow-md hover:bg-blue-700 sm:w-auto"
              >
                Subscribe
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-slate-50 py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 text-sm text-slate-500 sm:flex-row lg:px-8">
          <p>© {new Date().getFullYear()} Liya&apos;s Store. All rights reserved.</p>
          <div className="flex gap-4 font-semibold">
            <Link href="/login" className="hover:text-blue-600">Shop Catalog</Link>
            <span className="text-slate-300">|</span>
            <Link href="/login" className="hover:text-blue-600">Order Tracking</Link>
          </div>
        </div>
      </footer>
    </main>
  );
}

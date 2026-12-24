import { useState, useEffect, useRef } from 'react'
import { TemplateBar } from './shared.jsx'
import * as S from '../blocks/store.jsx'
import * as M from '../blocks/marketing.jsx'
import { BackToTop } from '../blocks/global.jsx'
import { Band } from '../blocks/common.jsx'
import { Breadcrumb } from '../ui/nav.jsx'
import { TrustBadges } from '../blocks/marketing.jsx'

export default function Storefront() {
  const [view, setView] = useState('home') // home | shop | product | cart | checkout
  const [count, setCount] = useState(2)
  const views = useRef()
  // On a phone the view tabs scroll sideways: keep the current one fully in sight.
  useEffect(() => {
    const box = views.current, tab = box?.querySelector('[aria-current]')
    if (tab) box.scrollLeft = tab.offsetLeft - (box.clientWidth - tab.offsetWidth) / 2
  }, [view])
  const go = (v) => { setView(v); window.scrollTo({ top: 0 }) }
  return (
    <div className="bg-white">
      <TemplateBar current="storefront" />
      <S.StoreHeader sticky className="top-10" cartCount={count} onCart={() => go('cart')} />
      <nav aria-label="Template views" className="border-b border-slate-100 bg-slate-50"><div ref={views} className="container-page scroll-none relative flex gap-1 overflow-x-auto py-2 text-sm">{[['home', 'Home'], ['shop', 'Shop'], ['product', 'Product page'], ['cart', 'Cart'], ['checkout', 'Checkout']].map(([k, l]) => <button key={k} type="button" aria-current={view === k ? 'page' : undefined} onClick={() => go(k)} className={`whitespace-nowrap rounded-md px-3 py-1.5 font-medium ${view === k ? 'bg-white text-brand-700 shadow-xs ring-1 ring-slate-200' : 'text-slate-600 hover:bg-white'}`}>{l}</button>)}</div></nav>
      <main>
        {view === 'home' && <>
          <S.StoreHero onShop={() => go('shop')} /><S.ServiceStrip /><S.ProductCategories /><S.FeaturedProducts onShop={() => go('shop')} onAdd={() => setCount((c) => c + 1)} />
          <M.Testimonials /><S.RelatedProducts /><M.Newsletter />
        </>}
        {view === 'shop' && <><Band className="!py-6 border-b border-slate-100"><Breadcrumb items={[{ label: 'Home' }, { label: 'Shop' }]} /></Band><S.ProductGrid /></>}
        {view === 'product' && <><S.ProductDetails onAdd={(p) => setCount((c) => c + (p.qty || 1))} /><S.StoreReviews /><S.RelatedProducts /></>}
        {view === 'cart' && <S.ShoppingCart onCheckout={() => go('checkout')} />}
        {view === 'checkout' && <S.Checkout />}
        <TrustBadges />
      </main>
      <S.StoreFooter />
      <BackToTop />
    </div>
  )
}

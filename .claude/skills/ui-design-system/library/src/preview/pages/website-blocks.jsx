import { BlockFrame, Stage, Row, PageSkeleton } from '../kit.jsx'
import { Button, Avatar } from '../../ui/base.jsx'
import { Breadcrumb } from '../../ui/nav.jsx'
import { DropdownMenu } from '../../ui/overlays.jsx'
import { ChevronDown, Home, Settings, User, LogOut, CreditCard, LifeBuoy, FileText, Palette, Code2 } from 'lucide-react'
import { AnnouncementBar, SiteHeader, MobileNavDrawer, SiteFooter, BackToTop, CookieBanner, mainNav } from '../../blocks/global.jsx'
import * as M from '../../blocks/marketing.jsx'
import * as Au from '../../blocks/auth.jsx'
import * as X from '../../blocks/misc.jsx'
import { useState } from 'react'

const F = ({ children, label }) => <BlockFrame label={label}>{children}</BlockFrame>

function MobileDrawerDemo() {
  const [o, setO] = useState(false)
  return <Stage><Row><Button onClick={() => setO(true)}>Open mobile navigation</Button><p className="muted">Slides in from the left with accordion sub-menus. Esc closes.</p></Row><MobileNavDrawer open={o} onClose={() => setO(false)} links={['Product', 'Solutions', 'Pricing', 'Resources', 'Company']} /></Stage>
}
function BackToTopDemo() {
  return <Stage><div className="flex items-center gap-4"><BackToTop force /><p className="muted">On real pages this fades in after scrolling 400px and sits at the bottom corner.</p></div></Stage>
}

const mk = (id, title, description, node, keywords) => ({ id, title, description, keywords, render: () => node })

export const sections = [
  mk('announcement', 'Announcement Bar', 'Dismissible promo or release banner above the header.', <F><AnnouncementBar /></F>, 'banner promo'),
  mk('header', 'Header & Navbar', 'Simple top bar with logo, flat links and actions. Collapses to a mobile menu below 768px.', <F><SiteHeader nav={[{ label: 'Features' }, { label: 'Pricing' }, { label: 'Customers' }, { label: 'Docs' }, { label: 'About' }]} cta="Start free" /></F>, 'navbar top plain links'),
  { id: 'mega-menu', title: 'Mega Menu', description: 'Hover or click “Product” to reveal a rich multi-column panel.', keywords: 'navigation panel', render: () => <F><SiteHeader nav={mainNav} navLabel="Mega menu example" /><PageSkeleton /></F> },
  {
    id: 'dropdown-nav', title: 'Dropdown Navigation', description: 'Compact account and resources dropdowns with keyboard support.', keywords: 'menu account',
    render: () => <Stage><Row className="gap-4"><DropdownMenu trigger={<Button variant="outline" rightIcon={ChevronDown}>Resources</Button>} items={[{ label: 'Documentation', icon: FileText }, { label: 'Design kit', icon: Palette }, { label: 'API reference', icon: Code2 }, { separator: true }, { label: 'Help center', icon: LifeBuoy }]} /><DropdownMenu align="end" trigger={<Button variant="ghost" className="gap-2 px-2"><Avatar name="Amelia Hart" size="sm" />Amelia<ChevronDown size={14} /></Button>} items={[{ label: 'Profile', icon: User }, { label: 'Billing', icon: CreditCard }, { label: 'Settings', icon: Settings }, { separator: true }, { label: 'Sign out', icon: LogOut, destructive: true }]} /></Row></Stage>,
  },
  { id: 'mobile-nav', title: 'Mobile Navigation Drawer', description: 'Full-height off-canvas menu for small screens.', keywords: 'hamburger off-canvas', render: MobileDrawerDemo },
  { id: 'breadcrumb-nav', title: 'Breadcrumb Navigation', description: 'Page header with breadcrumb and title.', keywords: 'path', render: () => <F><div className="bg-slate-50 px-6 py-8"><Breadcrumb label="Breadcrumb example" items={[{ label: 'Home', icon: Home }, { label: 'Products' }, { label: 'Analytics' }]} /><h1 className="h1 mt-3">Analytics</h1><p className="lead mt-1">Understand how customers use your product.</p></div></F> },
  mk('footer', 'Footer', 'Multi-column footer (dark) and a minimal variant (light).', <div className="space-y-6"><F label="Full"><SiteFooter /></F><F label="Minimal"><SiteFooter minimal dark={false} /></F></div>, 'bottom links'),
  { id: 'back-to-top', title: 'Back to Top Button', description: 'Appears after scrolling and smoothly returns to the top.', keywords: 'scroll', render: BackToTopDemo },
  { id: 'cookie', title: 'Cookie Consent Banner', description: 'Accept, reject or customize with granular preferences.', keywords: 'gdpr privacy', render: () => <Stage tone="muted"><div className="flex justify-center"><CookieBanner inline /></div></Stage> },

  mk('hero', 'Hero Section', 'Split hero with social proof and a centered variant with an email capture.', <div className="space-y-6"><F label="Split"><M.Hero /></F><F label="Centered"><M.Hero variant="centered" /></F></div>, 'landing banner'),
  mk('featured', 'Featured Section', 'Highlight a single capability with media.', <F><M.FeaturedSection /></F>),
  mk('features', 'Features Section', 'Icon grid and alternating list layouts.', <div className="space-y-6"><F label="Grid"><M.Features /></F><F label="Split list"><M.Features variant="list" /></F></div>),
  mk('services', 'Services Section', 'Service cards with pricing hints.', <F><M.Services /></F>),
  mk('products-sec', 'Products Section', 'Product teaser cards for marketing pages.', <F><M.ProductsSection /></F>),
  mk('categories', 'Categories Section', 'Browse by category tiles.', <F><M.Categories /></F>),
  mk('popular', 'Popular Items / Tools', 'Ranked list of most-used tools.', <F><M.PopularTools /></F>),
  mk('how', 'How It Works', 'Numbered three-step process.', <F><M.HowItWorks /></F>),
  mk('benefits', 'Benefits Section', 'Outcome-led benefits with progress and stat cards.', <F><M.Benefits /></F>),
  mk('why', 'Why Choose Us', 'Dark trust-building grid.', <F><M.WhyChooseUs /></F>),
  mk('stats', 'Statistics / Achievements', 'Key numbers on a brand band.', <div className="space-y-6"><F label="Brand"><M.Stats /></F><F label="Dark"><M.Stats tone="dark" /></F></div>, 'numbers metrics'),
  mk('testimonials', 'Testimonials', 'Rotating quote with selector dots.', <F><M.Testimonials /></F>),
  mk('reviews', 'Customer Reviews', 'Rating summary, distribution and review list.', <F><M.CustomerReviews /></F>),
  mk('trusted', 'Trusted By / Partners', 'Logo strip of customers.', <F><M.TrustedBy /></F>, 'logos clients'),
  mk('pricing', 'Pricing Section', 'Monthly/yearly toggle with a highlighted plan.', <F><M.Pricing /></F>, 'plans'),
  mk('pricing-compare', 'Pricing Comparison', 'Feature matrix across plans.', <F><M.PricingComparison /></F>),
  mk('faq', 'FAQ Section', 'Accordion with keyboard navigation.', <F><M.FAQ /></F>),
  mk('blog', 'Blog / Latest Articles', 'Article cards with category and author.', <F><M.BlogLatest /></F>),
  mk('cta', 'Call to Action', 'Gradient CTA panel.', <F><M.CTA /></F>),
  mk('newsletter', 'Newsletter Subscription', 'Email capture with validation, loading and success states.', <F><M.Newsletter /></F>),
  mk('trust-badges', 'Trust Badges', 'Security, privacy and guarantee badges.', <F><M.TrustBadges /></F>),
  mk('gallery', 'Image Gallery', 'Masonry-style grid with a lightbox dialog.', <F><M.Gallery /></F>, 'lightbox photos'),
  mk('video', 'Video Section', 'Poster with play overlay.', <F><M.VideoSection /></F>),

  mk('login', 'Login', 'Validation, show/hide password, error and success states.', <F><Au.Login /></F>, 'sign in auth'),
  mk('signup', 'Signup / Registration', 'Password strength meter and terms consent.', <F><Au.Signup /></F>, 'register'),
  mk('forgot', 'Forgot Password', 'Request a reset link.', <F><Au.ForgotPassword /></F>),
  mk('reset', 'Reset Password', 'Set a new password with confirmation.', <F><Au.ResetPassword /></F>),
  mk('verify-email', 'Email Verification', 'Resend with cooldown timer.', <F><Au.EmailVerification /></F>),
  mk('2fa', 'Two-Factor Authentication', 'OTP entry (code 123456).', <F><Au.TwoFactor /></F>, 'otp mfa'),

  mk('contact', 'Contact Form & Information', 'Validated contact form with details and a map placeholder.', <F><X.ContactSection /></F>),
  mk('about', 'About Us', 'Story, stats and values.', <F><X.AboutUs /></F>),
  mk('team', 'Team Members', 'Team grid with staggered entrance.', <F><X.TeamMembers /></F>),
  mk('plans', 'Pricing Plans', 'Plan cards as used on checkout and upgrade screens.', <F><M.Pricing /></F>),
  mk('subscription', 'Subscription Management', 'Plan, usage, payment method and billing history.', <F><div className="bg-slate-50 p-4 sm:p-6"><X.SubscriptionManagement /></div></F>, 'billing'),
  mk('profile', 'User Profile', 'Cover, avatar, stats and tabs.', <F><div className="bg-slate-50 p-4 sm:p-6"><X.UserProfile /></div></F>),
  mk('account', 'Account Settings', 'Profile form, notification switches and danger zone.', <F><div className="bg-slate-50 p-4 sm:p-6"><X.AccountSettings /></div></F>),
  mk('help', 'Help Center', 'Search-first help hub with categories and FAQs.', <F><X.HelpCenter /></F>, 'support docs'),
  mk('article', 'Blog Article', 'Long-form reading layout.', <F><X.BlogArticle /></F>),
  mk('search-results', 'Search Results', 'Filter tabs and highlighted matches.', <F><X.SearchResults /></F>),
  mk('empty-page', 'Empty State', 'Full-page empty state.', <F><X.EmptyStatePage /></F>),
  mk('error-page', 'Error Page', 'Generic recoverable error.', <F><X.ErrorPage /></F>),
  mk('404', '404 Page', 'Not found.', <F><X.NotFound /></F>),
  mk('500', '500 Error Page', 'Server error with retry.', <F><X.ServerError /></F>),
  mk('maintenance', 'Maintenance Page', 'Live countdown and notify action.', <F><X.Maintenance /></F>),
]

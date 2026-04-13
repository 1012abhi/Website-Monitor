import React from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Eye, Bell, Zap, BarChart3, CircleCheck, Shield } from 'lucide-react';

const Landing = () => {
  const iconWrap = 'mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-sky-500/15 text-sky-400';

  const features = [
    {
      icon: (
        <div className={iconWrap}>
          <Eye className="h-8 w-8" />
        </div>
      ),
      title: 'Real-time Monitoring',
      description:
        'Get instant visibility into your website performance and availability 24/7.',
    },
    {
      icon: (
        <div className={iconWrap}>
          <Bell className="h-8 w-8" />
        </div>
      ),
      title: 'Instant Alerts',
      description: 'Receive immediate notifications via email when your websites go down.',
    },
    {
      icon: (
        <div className={iconWrap}>
          <Zap className="h-8 w-8" />
        </div>
      ),
      title: 'Response Time Tracking',
      description:
        'Track response times and identify performance bottlenecks before they impact users.',
    },
    {
      icon: (
        <div className={iconWrap}>
          <BarChart3 className="h-8 w-8" />
        </div>
      ),
      title: 'Detailed Analytics',
      description: 'Visualize uptime statistics and performance metrics with interactive charts.',
    },
    {
      icon: (
        <div className={iconWrap}>
          <CircleCheck className="h-8 w-8" />
        </div>
      ),
      title: 'Downtime History',
      description: 'Access comprehensive logs of past incidents to identify patterns.',
    },
    {
      icon: (
        <div className={iconWrap}>
          <Shield className="h-8 w-8" />
        </div>
      ),
      title: 'SSL Monitoring',
      description:
        'Get notified before your SSL certificates expire to maintain secure connections.',
    },
  ];

  const pricingPlans = [
    {
      title: 'Free',
      price: '$0',
      period: 'forever',
      features: [
        'Monitor up to 3 websites',
        '5-minute check interval',
        'Email notifications',
        '24 hours of history',
      ],
      buttonText: 'Get Started',
    },
    {
      title: 'Pro',
      price: '$15',
      period: 'per month',
      features: [
        'Monitor up to 20 websites',
        '1-minute check interval',
        'Email & SMS notifications',
        '30 days of history',
        'Custom status pages',
      ],
      buttonText: 'Try Pro',
      highlighted: true,
    },
    {
      title: 'Enterprise',
      price: 'Custom',
      period: 'pricing',
      features: [
        'Unlimited websites',
        '30-second check intervals',
        'Priority support',
        'API access',
        'Custom integrations',
        '1 year of history',
      ],
      buttonText: 'Contact Us',
    },
  ];

  const footerLink = 'text-sm text-zinc-500 transition hover:text-zinc-300';

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <section className="bg-gradient-to-r from-sky-900 to-sky-600 px-4 pb-16 pt-12 sm:pb-20 sm:pt-16 md:pt-20">
        <div className="mx-auto max-w-6xl">
          <div className="grid items-center gap-10 md:grid-cols-12 md:gap-8">
            <div className="text-center md:col-span-7 md:text-left">
              <h1 className="mb-4 text-3xl font-bold text-white sm:text-4xl md:text-5xl">
                Know when your website is down before your customers do
              </h1>
              <p className="mb-8 text-base text-white/80 sm:text-lg md:text-xl">
                Reliable website monitoring with instant alerts when your site goes down. Get detailed
                uptime analytics to ensure maximum availability.
              </p>
              <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:justify-start sm:gap-4">
                <RouterLink
                  to="/register"
                  className="rounded-xl bg-pink-400 px-8 py-3 text-center text-base font-semibold text-zinc-950 shadow-lg transition hover:bg-pink-300"
                >
                  Start Monitoring Free
                </RouterLink>
                <RouterLink
                  to="/login"
                  className="rounded-xl border-2 border-white px-8 py-3 text-center text-base font-semibold text-white transition hover:bg-white/10"
                >
                  Login
                </RouterLink>
              </div>
            </div>
            <div className="hidden md:col-span-5 md:block">
              <img
                src="hero-dashboard.svg"
                alt="Dashboard Preview"
                className="mx-auto w-full max-w-md rounded-xl shadow-2xl lg:max-w-lg"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 md:py-24">
        <div className="mb-12 text-center md:mb-16">
          <h2 className="mb-4 text-3xl font-bold sm:text-4xl md:text-5xl">
            Everything you need to ensure uptime
          </h2>
          <p className="mx-auto max-w-2xl text-lg text-zinc-400">
            Our monitoring platform gives you complete visibility into your website&apos;s performance
            and availability.
          </p>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => (
            <div
              key={index}
              className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-8 transition hover:-translate-y-1 hover:shadow-xl"
            >
              {feature.icon}
              <h3 className="mb-3 text-center text-xl font-semibold text-zinc-100">{feature.title}</h3>
              <p className="text-center text-zinc-400">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-zinc-900/60 py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-4">
          <div className="mb-12 text-center md:mb-16">
            <h2 className="mb-4 text-3xl font-bold sm:text-4xl md:text-5xl">Simple, transparent pricing</h2>
            <p className="mx-auto max-w-2xl text-lg text-zinc-400">
              Whether you&apos;re monitoring a single website or an entire network, we have a plan
              that fits your needs.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {pricingPlans.map((plan, index) => (
              <div
                key={index}
                className={`relative flex flex-col rounded-2xl border p-8 ${
                  plan.highlighted
                    ? 'border-sky-500 bg-zinc-900 shadow-lg shadow-sky-900/20'
                    : 'border-zinc-800 bg-zinc-950/80'
                }`}
              >
                {plan.highlighted && (
                  <div className="absolute right-0 top-6 origin-center translate-x-6 rotate-45 bg-sky-500 px-10 py-1 text-xs font-semibold text-white">
                    Popular
                  </div>
                )}
                <h3 className="text-xl font-bold text-zinc-100">{plan.title}</h3>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-4xl font-bold text-zinc-50">{plan.price}</span>
                  <span className="text-zinc-500">/{plan.period}</span>
                </div>
                <hr className="my-6 border-zinc-800" />
                <ul className="mb-8 flex-1 space-y-3">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-zinc-300">
                      <CircleCheck className="mt-0.5 h-5 w-5 shrink-0 text-sky-400" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <RouterLink
                  to="/register"
                  className={`block w-full rounded-xl py-3 text-center text-base font-semibold transition ${
                    plan.highlighted
                      ? 'bg-sky-500 text-zinc-950 hover:bg-sky-400'
                      : 'border border-sky-500/50 text-sky-400 hover:bg-sky-500/10'
                  }`}
                >
                  {plan.buttonText}
                </RouterLink>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-gradient-to-r from-sky-900 to-sky-600 px-4 py-16 md:py-24">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="mb-4 text-3xl font-bold text-white sm:text-4xl md:text-5xl">
            Start monitoring your websites today
          </h2>
          <p className="mb-8 text-lg text-white/80">
            Set up in minutes. No credit card required for free accounts.
          </p>
          <RouterLink
            to="/register"
            className="inline-block rounded-xl bg-pink-400 px-8 py-3 text-base font-semibold text-zinc-950 shadow-lg transition hover:bg-pink-300"
          >
            Get Started Free
          </RouterLink>
        </div>
      </section>

      <footer className="border-t border-zinc-800 bg-zinc-900/40 py-12">
        <div className="mx-auto max-w-6xl px-4">
          <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-5">
            <div className="md:col-span-1">
              <h3 className="mb-3 font-semibold text-zinc-200">Uptime Monitor</h3>
              <p className="text-sm text-zinc-500">
                We help you keep your websites online and performing at their best.
              </p>
            </div>
            <div>
              <h4 className="mb-3 text-sm font-semibold text-zinc-300">Product</h4>
              <ul className="space-y-2">
                <li>
                  <RouterLink to="/features" className={footerLink}>
                    Features
                  </RouterLink>
                </li>
                <li>
                  <RouterLink to="/pricing" className={footerLink}>
                    Pricing
                  </RouterLink>
                </li>
                <li>
                  <RouterLink to="/customers" className={footerLink}>
                    Customers
                  </RouterLink>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="mb-3 text-sm font-semibold text-zinc-300">Resources</h4>
              <ul className="space-y-2">
                <li>
                  <RouterLink to="/docs" className={footerLink}>
                    Documentation
                  </RouterLink>
                </li>
                <li>
                  <RouterLink to="/blog" className={footerLink}>
                    Blog
                  </RouterLink>
                </li>
                <li>
                  <RouterLink to="/support" className={footerLink}>
                    Support
                  </RouterLink>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="mb-3 text-sm font-semibold text-zinc-300">Company</h4>
              <ul className="space-y-2">
                <li>
                  <RouterLink to="/about" className={footerLink}>
                    About Us
                  </RouterLink>
                </li>
                <li>
                  <RouterLink to="/careers" className={footerLink}>
                    Careers
                  </RouterLink>
                </li>
                <li>
                  <RouterLink to="/contact" className={footerLink}>
                    Contact
                  </RouterLink>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="mb-3 text-sm font-semibold text-zinc-300">Legal</h4>
              <ul className="space-y-2">
                <li>
                  <RouterLink to="/privacy" className={footerLink}>
                    Privacy
                  </RouterLink>
                </li>
                <li>
                  <RouterLink to="/terms" className={footerLink}>
                    Terms
                  </RouterLink>
                </li>
                <li>
                  <RouterLink to="/security" className={footerLink}>
                    Security
                  </RouterLink>
                </li>
              </ul>
            </div>
          </div>
          <div className="mt-10 border-t border-zinc-800 pt-8 text-center text-sm text-zinc-500">
            © {new Date().getFullYear()} Uptime Monitor. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;

import Link from 'next/link';
import { Heart, CalendarCheck, ShieldAlert, MessageCircle, Stethoscope, QrCode } from 'lucide-react';
import { PublicNav } from '@/components/layout/public-nav';
import { Footer } from '@/components/layout/footer';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

const FEATURES = [
  {
    icon: CalendarCheck,
    title: 'Book appointments in seconds',
    desc: 'Find a hospital, pick a doctor, and request a visit. Confirmations land in your inbox automatically.',
  },
  {
    icon: Heart,
    title: 'Track every week of pregnancy',
    desc: 'See your due date, current week, and trimester at a glance, calculated from your last menstrual date.',
  },
  {
    icon: ShieldAlert,
    title: 'Emergency SOS, one tap away',
    desc: 'Send your location and a message straight to your linked hospital the moment something feels wrong.',
  },
  {
    icon: MessageCircle,
    title: 'Message your care team',
    desc: 'Ask questions and get answers directly from the midwives and doctors looking after you.',
  },
  {
    icon: Stethoscope,
    title: 'Records in one place',
    desc: 'Hospitals upload scans, lab results, and notes. Export everything as a PDF whenever you need it.',
  },
  {
    icon: QrCode,
    title: 'Instant patient ID',
    desc: 'A personal QR code means hospital staff can pull up your profile in seconds during a visit.',
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      <PublicNav />

      <section className="relative overflow-hidden px-6 pb-20 pt-16 md:pt-24">
        <div className="pointer-events-none absolute -top-24 right-[-10%] h-96 w-96 rounded-full bg-primary-100 blur-3xl" />
        <div className="pointer-events-none absolute top-40 left-[-10%] h-72 w-72 rounded-full bg-secondary-100 blur-3xl" />

        <div className="relative mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-2">
          <div>
            <span className="badge bg-primary-100 text-primary-700">For every stage of pregnancy</span>
            <h1 className="mt-5 text-4xl font-extrabold leading-tight text-slate-900 md:text-5xl">
              Maternal care that stays <span className="text-primary">connected</span>,
              week after week.
            </h1>
            <p className="mt-5 max-w-lg text-lg text-slate-600">
              MamaLink links pregnant mothers with hospitals, midwives, and doctors —
              so appointments, records, reminders, and emergencies are never more than a tap away.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/register"><Button size="lg">Create a mother account</Button></Link>
              <Link href="/hospitals"><Button size="lg" variant="outline">Browse hospitals</Button></Link>
            </div>
            <div className="mt-10 flex gap-8 text-sm text-slate-500">
              <div><p className="text-2xl font-extrabold text-slate-900">24/7</p>Emergency support</div>
              <div><p className="text-2xl font-extrabold text-slate-900">100%</p>Secure records</div>
              <div><p className="text-2xl font-extrabold text-slate-900">40</p>Weeks, fully tracked</div>
            </div>
          </div>

          <Card className="p-6">
            <p className="text-sm font-semibold text-slate-400">Pregnancy progress</p>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-4xl font-extrabold text-primary">Week 27</span>
              <span className="text-sm text-slate-400">of 40</span>
            </div>
            <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-pink-100">
              <div className="h-full w-[67%] rounded-full bg-gradient-to-r from-primary to-secondary" />
            </div>
            <p className="mt-2 text-xs text-slate-400">Third trimester · Due in 13 weeks</p>

            <div className="mt-6 space-y-3">
              <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
                <span className="text-sm font-medium text-slate-700">Next appointment</span>
                <span className="badge bg-secondary-100 text-secondary-600">Thu, 10:00 AM</span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
                <span className="text-sm font-medium text-slate-700">Care reminder</span>
                <span className="text-sm text-slate-500">Iron supplement, daily</span>
              </div>
            </div>
          </Card>
        </div>
      </section>

      <section className="bg-white px-6 py-20">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-extrabold text-slate-900">Everything a maternal care journey needs</h2>
            <p className="mt-3 text-slate-600">One platform for mothers, hospitals, and administrators to stay in sync.</p>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <Card key={f.title} className="hover:shadow-md transition">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-50 text-primary">
                  <f.icon size={22} />
                </span>
                <h3 className="mt-4 font-bold text-slate-900">{f.title}</h3>
                <p className="mt-1.5 text-sm text-slate-600">{f.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="px-6 py-20">
        <div className="mx-auto max-w-4xl rounded-3xl bg-gradient-to-br from-primary to-secondary p-10 text-center text-white">
          <h2 className="text-3xl font-extrabold">Ready to start your journey with MamaLink?</h2>
          <p className="mt-3 text-white/90">Mothers, hospitals, and midwives — everyone has a home here.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/register"><Button size="lg" variant="outline" className="!bg-white !text-primary">I'm a mother</Button></Link>
            <Link href="/register?role=HOSPITAL"><Button size="lg" className="!bg-slate-900 !text-white hover:!bg-slate-800">Register a hospital</Button></Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

import { PublicNav } from '@/components/layout/public-nav';
import { Footer } from '@/components/layout/footer';
import { Card } from '@/components/ui/card';
import { HeartHandshake, ShieldCheck, Users } from 'lucide-react';

const VALUES = [
  { icon: HeartHandshake, title: 'Mother-first design', desc: 'Every feature starts from what keeps a pregnant mother informed, calm, and cared for.' },
  { icon: ShieldCheck, title: 'Secure by default', desc: 'Medical records, messages, and profiles are protected with encrypted passwords and scoped access.' },
  { icon: Users, title: 'Built for teams', desc: 'Hospitals, midwives, and admins each get tools shaped around their day-to-day work.' },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen">
      <PublicNav />
      <section className="px-6 py-16">
        <div className="mx-auto max-w-3xl text-center">
          <span className="badge bg-secondary-100 text-secondary-600">Our mission</span>
          <h1 className="mt-4 text-4xl font-extrabold text-slate-900">Closing the gap between mothers and the care they need</h1>
          <p className="mt-4 text-slate-600">
            MamaLink was built to remove the friction between pregnant mothers and the hospitals, midwives,
            and doctors who care for them. From booking an appointment to reaching help in an emergency,
            we believe maternal care should feel connected at every step.
          </p>
        </div>
        <div className="mx-auto mt-14 grid max-w-5xl gap-6 md:grid-cols-3">
          {VALUES.map((v) => (
            <Card key={v.title}>
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-50 text-primary">
                <v.icon size={22} />
              </span>
              <h3 className="mt-4 font-bold text-slate-900">{v.title}</h3>
              <p className="mt-1.5 text-sm text-slate-600">{v.desc}</p>
            </Card>
          ))}
        </div>
      </section>
      <Footer />
    </div>
  );
}

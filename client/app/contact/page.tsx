'use client';

import { useState } from 'react';
import { PublicNav } from '@/components/layout/public-nav';
import { Footer } from '@/components/layout/footer';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Mail, Phone, MapPin } from 'lucide-react';

export default function ContactPage() {
  const [sent, setSent] = useState(false);

  return (
    <div className="min-h-screen">
      <PublicNav />
      <section className="px-6 py-16">
        <div className="mx-auto grid max-w-5xl gap-10 md:grid-cols-2">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900">Get in touch</h1>
            <p className="mt-3 text-slate-600">
              Questions about MamaLink, partnering as a hospital, or need help with your account?
              Reach out and our team will respond within one business day.
            </p>
            <div className="mt-8 space-y-4 text-sm text-slate-600">
              <div className="flex items-center gap-3"><Mail size={18} className="text-primary" /> support@mamalink.app</div>
              <div className="flex items-center gap-3"><Phone size={18} className="text-primary" /> +250 700 000 000</div>
              <div className="flex items-center gap-3"><MapPin size={18} className="text-primary" /> Kigali, Rwanda</div>
            </div>
          </div>
          <Card>
            {sent ? (
              <p className="text-center text-sm font-medium text-emerald-600">
                Thanks for reaching out — we'll be in touch soon.
              </p>
            ) : (
              <form
                className="space-y-4"
                onSubmit={(e) => {
                  e.preventDefault();
                  setSent(true);
                }}
              >
                <div>
                  <Label>Full name</Label>
                  <Input required placeholder="Jane Doe" />
                </div>
                <div>
                  <Label>Email</Label>
                  <Input required type="email" placeholder="jane@example.com" />
                </div>
                <div>
                  <Label>Message</Label>
                  <Textarea required placeholder="How can we help?" />
                </div>
                <Button type="submit" className="w-full">Send message</Button>
              </form>
            )}
          </Card>
        </div>
      </section>
      <Footer />
    </div>
  );
}

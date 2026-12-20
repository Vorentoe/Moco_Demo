import { useState } from 'react';
import { Bell, CheckCircle2, Mail } from 'lucide-react';

interface AlertsSignupBandProps {
  onOpenDepartment: (id: string) => void;
}

export function AlertsSignupBand({ onOpenDepartment }: AlertsSignupBandProps) {
  const [contact, setContact] = useState('');
  const [zip, setZip] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contact.trim()) return;
    try {
      window.localStorage.setItem(
        'moco_alert_pref_v1',
        JSON.stringify({ contact: contact.trim(), zip: zip.trim(), savedAt: new Date().toISOString() }),
      );
    } catch {
      // Ignore storage quota errors
    }
    setSubmitted(true);
  };

  return (
    <section
      id="alerts"
      className="py-12 lg:py-14 surface-subtle border-b border-hairline scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="surface-card border border-hairline rounded-xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-2.5">
            <p className="text-xs font-medium text-muted-ink inline-flex items-center gap-1.5">
              <Bell className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Alert Montgomery · Subscribe for Updates</span>
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-primary-ink tracking-tight">
              Get emergency alerts &amp; county updates
            </h2>
            <p className="text-sm sm:text-base text-secondary-ink leading-relaxed max-w-[56ch]">
              Sign up for severe weather, traffic closures, holiday trash shifts, and press
              releases tailored to your ZIP code.
            </p>
            <button
              type="button"
              onClick={() => onOpenDepartment('oemhs')}
              className="text-sm font-semibold accent-text underline underline-offset-4 cursor-pointer"
            >
              Learn how Alert Montgomery (OEMHS) works
            </button>
          </div>

          <div className="lg:col-span-6">
            {submitted ? (
              <div
                role="status"
                aria-live="polite"
                className="surface-canvas border border-hairline rounded-xl p-5 flex items-start gap-3"
              >
                <CheckCircle2 className="w-5 h-5 accent-text shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-primary-ink">
                    Alert preference saved locally on this device
                  </p>
                  <p className="text-xs text-secondary-ink leading-relaxed">
                    Prototype notice: no messages are sent from this demo. On the live county
                    system, Alert Montgomery sends free text, email, or voice alerts to{' '}
                    <strong>{contact}</strong>
                    {zip ? ` for ZIP ${zip}` : ''}.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="text-xs font-semibold accent-text underline underline-offset-4 pt-1 cursor-pointer"
                  >
                    Update contact
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                  <div className="sm:col-span-8">
                    <label htmlFor="alert-contact" className="sr-only">
                      Email address or mobile number
                    </label>
                    <div className="relative">
                      <Mail
                        className="w-4 h-4 text-muted-ink absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        id="alert-contact"
                        type="text"
                        required
                        value={contact}
                        onChange={(e) => setContact(e.target.value)}
                        placeholder="Email or mobile number"
                        className="w-full min-h-[46px] pl-10 pr-4 py-2 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink"
                      />
                    </div>
                  </div>
                  <div className="sm:col-span-4">
                    <label htmlFor="alert-zip" className="sr-only">
                      ZIP code (optional)
                    </label>
                    <input
                      id="alert-zip"
                      type="text"
                      inputMode="numeric"
                      maxLength={5}
                      value={zip}
                      onChange={(e) => setZip(e.target.value.replace(/[^0-9]/g, ''))}
                      placeholder="ZIP (e.g. 20850)"
                      className="w-full min-h-[46px] px-3.5 py-2 rounded-lg surface-canvas border border-hairline text-sm text-primary-ink tabular-nums"
                    />
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs text-muted-ink">
                    Demo form saved locally · Real sign-up runs on Alert Montgomery
                  </p>
                  <button
                    type="submit"
                    className="btn-civic-primary min-h-[44px] px-5 py-2 rounded-lg text-sm font-semibold whitespace-nowrap cursor-pointer"
                  >
                    Save alert preference
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

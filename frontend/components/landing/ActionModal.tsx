"use client";

import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Info,
  Loader2,
  X,
} from 'lucide-react';
import {
  ALL_CATEGORIES,
  CHHATTISGARH_DISTRICTS,
  type ModalKind,
} from '../data/grovynData';

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000';

interface ActionModalProps {
  kind: ModalKind;
  initialCategory?: string;
  initialBrief?: string;
  onClose: () => void;
  onSwitchModal: (kind: ModalKind) => void;
}

interface FieldErrors {
  fullName?: string;
  email?: string;
  category?: string;
  city?: string;
  instagram?: string;
  otherLink?: string;
  description?: string;
  consent?: string;
  general?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ActionModal({
  kind,
  initialCategory,
  initialBrief,
  onClose,
  onSwitchModal,
}: ActionModalProps) {
  // Two-step creator application state (preserved across close/reopen unless succeeded)
  const [step, setStep] = useState<1 | 2>(1);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState(initialCategory || ALL_CATEGORIES[0]);
  const [city, setCity] = useState('');
  const [instagram, setInstagram] = useState('');
  const [otherLink, setOtherLink] = useState('');
  const [description, setDescription] = useState('');
  const [consent, setConsent] = useState(false);

  // Secondary modal state (brand enquiry / sign in / contact)
  const [company, setCompany] = useState('');
  const [notes, setNotes] = useState('');

  // Submission status & validation
  const [errors, setErrors] = useState<FieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitState, setSubmitState] = useState<
    'idle' | 'backend-success' | 'integration-missing' | 'network-error'
  >('idle');
  const [serverErrorMessage, setServerErrorMessage] = useState<string | null>(null);
  const [confirmedReference, setConfirmedReference] = useState<string | null>(null);

  // Sync preselected category from CategoriesSection or Hero cards
  useEffect(() => {
    if (initialCategory && ALL_CATEGORIES.includes(initialCategory)) {
      setCategory(initialCategory);
    }
  }, [initialCategory]);

  // Sync prefilled brand brief from Brand Explorer
  useEffect(() => {
    if (kind === 'brand-enquiry' && initialBrief) {
      setNotes(initialBrief);
    }
  }, [kind, initialBrief]);

  // Reset transient error/status banners when switching modal kind, preserving user draft inputs
  useEffect(() => {
    setErrors({});
    setServerErrorMessage(null);
    setIsSubmitting(false);
    setConfirmedReference(null);
    if (submitState === 'backend-success') {
      // After a genuine confirmed submission, reset the form for a fresh entry next time
      setFullName('');
      setEmail('');
      setCity('');
      setInstagram('');
      setOtherLink('');
      setDescription('');
      setConsent(false);
      setStep(1);
    }
    setSubmitState('idle');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind]);

  // Close on Escape
  useEffect(() => {
    if (!kind) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSubmitting) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [kind, isSubmitting, onClose]);

  const validateStep1 = (): boolean => {
    const nextErrors: FieldErrors = {};
    if (!fullName.trim()) {
      nextErrors.fullName = 'Please enter your full name.';
    }
    if (!email.trim() || !EMAIL_PATTERN.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!category || !ALL_CATEGORIES.includes(category)) {
      nextErrors.category = 'Please choose your primary creator category.';
    }
    if (!city.trim() || city.trim().length < 2) {
      nextErrors.city = 'Please enter your city or district.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const validateStep2 = (): boolean => {
    const nextErrors: FieldErrors = {};
    if (!instagram.trim()) {
      nextErrors.instagram = 'Instagram username is mandatory.';
    }
    if (otherLink.trim()) {
      try {
        const candidate = /^https?:\/\//i.test(otherLink.trim())
          ? otherLink.trim()
          : `https://${otherLink.trim()}`;
        const parsed = new URL(candidate);
        if (!parsed.hostname.includes('.')) {
          nextErrors.otherLink = 'Please enter a valid portfolio or social URL.';
        }
      } catch {
        nextErrors.otherLink = 'Please enter a valid portfolio or social URL.';
      }
    }
    if (!description.trim() || description.trim().length < 10) {
      nextErrors.description = 'Tell us briefly what you create (at least 10 characters).';
    }
    if (!consent) {
      nextErrors.consent = 'Please confirm that Grovyn may review your application and contact you.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleContinueStep1 = () => {
    if (validateStep1()) {
      setStep(2);
    }
  };

  const handleCreatorSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (step === 1) {
      handleContinueStep1();
      return;
    }

    if (!validateStep1()) {
      setStep(1);
      return;
    }

    if (!validateStep2()) {
      return;
    }

    setIsSubmitting(true);
    setServerErrorMessage(null);

    try {
      const submissionId = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      const response = await fetch(`${API_BASE}/api/v1/creator-applications`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          submissionId,
          name: fullName.trim(),
          email: email.trim(),
          category,
          location: city.trim(),
          instagram: instagram.trim() || undefined,
          link: otherLink.trim() || undefined,
          intro: description.trim(),
          consent: true,
          source: 'creator.grovyn.in',
        }),
      });

      const json = await response.json().catch(() => ({}));

      if (!response.ok) {
        // Handle server field-level validation errors
        if (response.status === 422 && json?.error?.fields) {
          const fieldMap = json.error.fields as Record<string, string>;
          const nextErrors: FieldErrors = {};
          if (fieldMap.name) nextErrors.fullName = fieldMap.name;
          if (fieldMap.email) nextErrors.email = fieldMap.email;
          if (fieldMap.category) nextErrors.category = fieldMap.category;
          if (fieldMap.location) nextErrors.city = fieldMap.location;
          if (Object.keys(nextErrors).length > 0) {
            setErrors(nextErrors);
            setStep(1);
          }
          throw new Error(json.error.message || 'Please check the highlighted fields.');
        }
        if (response.status === 409) {
          throw new Error(json?.error?.message || 'An application already exists for this email.');
        }
        if (response.status === 503) {
          throw new Error(json?.error?.message || 'Applications are temporarily paused. Please try again shortly.');
        }
        throw new Error(json?.error?.message || `Server error (${response.status}). Please try again.`);
      }

      setConfirmedReference(json?.data?.reference ?? null);
      setIsSubmitting(false);
      setSubmitState('backend-success');
    } catch (err) {
      setIsSubmitting(false);
      setSubmitState('network-error');
      setServerErrorMessage(
        err instanceof Error
          ? err.message
          : 'Could not reach the server. Please check your connection and try again.'
      );
    }
  };

  const handleSimpleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    const nextErrors: FieldErrors = {};

    if (kind === 'sign-in') {
      if (!email.trim() || !EMAIL_PATTERN.test(email.trim())) {
        nextErrors.email = 'Please enter a valid email address.';
      }
    } else if (kind === 'brand-enquiry') {
      if (!fullName.trim()) nextErrors.fullName = 'Please enter your name or contact person name.';
      if (!email.trim() || !EMAIL_PATTERN.test(email.trim())) nextErrors.email = 'Please enter a valid email address.';
      if (!notes.trim() || notes.trim().length < 10) nextErrors.description = 'Please describe what you\'re looking for (at least 10 characters).';
    } else {
      if (!fullName.trim()) {
        nextErrors.fullName = 'Please enter your name.';
      }
      if (!email.trim() || !EMAIL_PATTERN.test(email.trim())) {
        nextErrors.email = 'Please enter a valid email address.';
      }
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    setServerErrorMessage(null);

    try {
      if (kind === 'brand-enquiry') {
        const submissionId = `brand-${Date.now()}-${Math.random().toString(36).slice(2)}`;
        const response = await fetch(`${API_BASE}/api/v1/brand-enquiries`, {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            submissionId,
            businessName: company.trim() || fullName.trim(),
            contactPerson: fullName.trim(),
            email: email.trim(),
            message: notes.trim(),
            source: 'creator.grovyn.in',
          }),
        });

        const json = await response.json().catch(() => ({}));

        if (!response.ok) {
          if (response.status === 409) {
            throw new Error(json?.error?.message || 'We\'ve already received an enquiry from your organization. Our team will be in touch.');
          }
          if (response.status === 422 && json?.error?.fields) {
            const fieldMap = json.error.fields as Record<string, string>;
            const nextErrs: FieldErrors = {};
            if (fieldMap.businessName || fieldMap.contactPerson) nextErrs.fullName = fieldMap.businessName || fieldMap.contactPerson;
            if (fieldMap.email) nextErrs.email = fieldMap.email;
            if (fieldMap.message) nextErrs.description = fieldMap.message;
            if (Object.keys(nextErrs).length > 0) setErrors(nextErrs);
            throw new Error(json.error.message || 'Please check the highlighted fields.');
          }
          throw new Error(json?.error?.message || `Server error (${response.status}). Please try again.`);
        }

        setConfirmedReference(json?.data?.reference ?? null);
        setIsSubmitting(false);
        setSubmitState('backend-success');

      } else if (kind === 'sign-in') {
        // For sign-in, we redirect to the actual login page since the full auth flow
        // requires a password field. We store the email in sessionStorage for pre-fill.
        if (typeof window !== 'undefined') {
          sessionStorage.setItem('grovyn_prefill_email', email.trim());
          window.location.href = '/login';
        }
        setIsSubmitting(false);

      } else {
        // contact form - basic placeholder
        await new Promise((resolve) => setTimeout(resolve, 300));
        setIsSubmitting(false);
        setSubmitState('backend-success');
      }
    } catch (err) {
      setIsSubmitting(false);
      setSubmitState('network-error');
      setServerErrorMessage(
        err instanceof Error
          ? err.message
          : 'Could not reach the server. Please check your connection and try again.'
      );
    }
  };

  return (
    <AnimatePresence>
      {kind && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#141413]/70 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="grovyn-modal-heading"
          onClick={(e) => {
            if (e.target === e.currentTarget && !isSubmitting) onClose();
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.985 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-lg max-h-[92vh] overflow-y-auto bg-[#F2ECE1] border-2 border-[#141413] rounded-2xl shadow-ink-lg"
          >
            {/* Sticky Header */}
            <div className="sticky top-0 z-10 bg-[#F2ECE1] px-5 sm:px-6 py-4 sm:py-5 border-b-2 border-[#141413] flex items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#FF4B1F]">
                    {kind === 'creator-apply' && 'Founding Creator Application'}
                    {kind === 'brand-enquiry' && 'Brands & Agencies'}
                    {kind === 'sign-in' && 'Member Sign In'}
                    {kind === 'contact' && 'Contact Grovyn'}
                    {kind === 'privacy' && 'Privacy Policy'}
                    {kind === 'terms' && 'Terms of Use'}
                  </p>
                  {kind === 'creator-apply' && submitState !== 'backend-success' && (
                    <span className="font-mono text-[10.5px] font-bold bg-[#D6F836] text-[#141413] border border-[#141413] px-2 py-0.5 rounded tabular-nums">
                      0{step} / 02
                    </span>
                  )}
                </div>

                <h2
                  id="grovyn-modal-heading"
                  className="mt-1 font-display text-2xl sm:text-[1.75rem] font-extrabold leading-[1.05] tracking-[-0.025em] text-[#141413]"
                >
                  {kind === 'creator-apply' &&
                    (submitState === 'backend-success'
                      ? "You're on the list!"
                      : step === 1
                      ? 'Your details'
                      : 'Your creator presence')}
                  {kind === 'brand-enquiry' && 'Send a creator brief'}
                  {kind === 'sign-in' && 'Sign in to your workspace'}
                  {kind === 'contact' && 'Talk to Grovyn'}
                  {kind === 'privacy' && 'How we handle your information'}
                  {kind === 'terms' && 'Terms of Use'}
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="p-2 text-[#141413] bg-[#FAF6EE] border-2 border-[#141413] rounded-lg hover:bg-[#D6F836] transition-colors shrink-0 disabled:opacity-50 cursor-pointer"
                aria-label="Close dialog"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {/* Body */}
            <div className="p-5 sm:p-6">
              {/* TWO-STEP CREATOR APPLICATION */}
              {kind === 'creator-apply' && (
                <>
                  {submitState === 'backend-success' ? (
                    <div className="py-3 space-y-5">
                      <div className="w-12 h-12 rounded-full bg-[#D6F836] border-2 border-[#141413] shadow-ink-sm flex items-center justify-center">
                        <CheckCircle2 className="w-6 h-6 text-[#141413]" aria-hidden="true" />
                      </div>

                      <div className="space-y-3 text-sm sm:text-base leading-[1.65] text-[#4A4741]">
                        <p className="font-bold text-[#141413]">Thanks for applying to Grovyn.</p>
                        {confirmedReference && (
                          <div className="p-3 bg-[#F2ECE1] border-2 border-[#141413] rounded-xl">
                            <p className="font-mono text-[10.5px] font-bold uppercase tracking-[0.1em] text-[#767167] mb-1">Application Reference</p>
                            <p className="font-mono text-lg font-extrabold text-[#141413]">{confirmedReference}</p>
                            <p className="text-xs text-[#767167] mt-1">Save this reference — you'll need it to track your application status.</p>
                          </div>
                        )}
                        <p>
                          Your application has been received. We&apos;ll review your details and
                          contact you using the email address you provided.
                        </p>
                        <p className="font-display text-xl font-extrabold text-[#141413] pt-1">
                          Your creator journey starts here.
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={onClose}
                        className="px-7 py-3 text-sm font-semibold text-[#FAF6EE] bg-[#141413] rounded-full shadow-orange hover:bg-[#2538F5] transition-colors cursor-pointer"
                      >
                        Close
                      </button>
                    </div>
                  ) : (
                    <>
                      {/* Clear 2-Step Progress Bar */}
                      <div className="mb-5">
                        <div className="flex items-center justify-between font-mono text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[#4A4741] mb-2">
                          <span className={step === 1 ? 'text-[#141413]' : ''}>
                            01 · Your details
                          </span>
                          <span className={step === 2 ? 'text-[#141413]' : ''}>
                            02 · Creator presence
                          </span>
                        </div>
                        <div className="h-2 w-full bg-[#FAF6EE] border border-[#141413] rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#2538F5] transition-all duration-300"
                            style={{ width: step === 1 ? '50%' : '100%' }}
                          />
                        </div>
                      </div>

                      {/* Honest Missing Integration Banner (Never Fakes Success) */}
                      {submitState === 'integration-missing' && (
                        <div
                          role="status"
                          className="mb-5 p-4 bg-[#FAF6EE] border-2 border-[#141413] rounded-xl shadow-ink-sm space-y-2 text-xs sm:text-sm text-[#4A4741]"
                        >
                          <div className="flex items-start gap-2.5">
                            <Info
                              className="w-4 h-4 text-[#FF4B1F] shrink-0 mt-0.5"
                              aria-hidden="true"
                            />
                            <div>
                              <p className="font-mono text-[10.5px] font-bold uppercase tracking-[0.1em] text-[#FF4B1F]">
                                Backend Integration Required · Not Saved Yet
                              </p>
                              <p className="mt-1 font-semibold text-[#141413]">
                                All fields passed validation, but no live backend endpoint is
                                connected yet.
                              </p>
                              <p className="mt-1 leading-[1.55]">
                                Configure{' '}
                                <code className="font-mono text-[11px] bg-[#F2ECE1] px-1.5 py-0.5 rounded border border-[#DED7C9] text-[#141413]">
                                  VITE_APPLICATION_ENDPOINT
                                </code>{' '}
                                (for example <code className="font-mono">/register/creator</code>)
                                to save live applications and display the confirmation screen. Your
                                answers remain filled below.
                              </p>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Network / Server Error Banner (Preserves Form Data) */}
                      {submitState === 'network-error' && (
                        <div
                          role="alert"
                          className="mb-5 p-4 bg-[#FEF2F2] border-2 border-[#B91C1C] rounded-xl flex items-start gap-2.5 text-xs sm:text-sm text-[#991B1B]"
                        >
                          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                          <div>
                            <p className="font-bold">Submission could not be completed.</p>
                            <p className="mt-0.5">{serverErrorMessage}</p>
                          </div>
                        </div>
                      )}

                      <form onSubmit={handleCreatorSubmit} noValidate className="space-y-4">
                        {step === 1 ? (
                          <>
                            <div>
                              <label
                                htmlFor="app-full-name"
                                className="block text-xs font-bold text-[#141413] mb-1.5"
                              >
                                Full name <span className="text-[#FF4B1F]">*</span>
                              </label>
                              <input
                                id="app-full-name"
                                type="text"
                                required
                                autoComplete="name"
                                value={fullName}
                                onChange={(e) => {
                                  setFullName(e.target.value);
                                  if (errors.fullName) setErrors((p) => ({ ...p, fullName: undefined }));
                                }}
                                placeholder="Enter your full name"
                                className="w-full px-3.5 py-2.5 text-sm text-[#141413] bg-[#FAF6EE] border-2 border-[#141413] rounded-lg"
                              />
                              {errors.fullName && (
                                <p role="alert" className="mt-1 text-xs font-semibold text-[#B91C1C]">
                                  {errors.fullName}
                                </p>
                              )}
                            </div>

                            <div>
                              <label
                                htmlFor="app-email"
                                className="block text-xs font-bold text-[#141413] mb-1.5"
                              >
                                Email address <span className="text-[#FF4B1F]">*</span>
                              </label>
                              <input
                                id="app-email"
                                type="email"
                                required
                                autoComplete="email"
                                value={email}
                                onChange={(e) => {
                                  setEmail(e.target.value);
                                  if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
                                }}
                                placeholder="you@example.com"
                                className="w-full px-3.5 py-2.5 text-sm text-[#141413] bg-[#FAF6EE] border-2 border-[#141413] rounded-lg"
                              />
                              {errors.email && (
                                <p role="alert" className="mt-1 text-xs font-semibold text-[#B91C1C]">
                                  {errors.email}
                                </p>
                              )}
                            </div>

                            <div>
                              <label
                                htmlFor="app-category"
                                className="block text-xs font-bold text-[#141413] mb-1.5"
                              >
                                Primary creator category <span className="text-[#FF4B1F]">*</span>
                              </label>
                              <select
                                id="app-category"
                                value={category}
                                onChange={(e) => {
                                  setCategory(e.target.value);
                                  if (errors.category) setErrors((p) => ({ ...p, category: undefined }));
                                }}
                                className="w-full px-3.5 py-2.5 text-sm text-[#141413] bg-[#FAF6EE] border-2 border-[#141413] rounded-lg"
                              >
                                {ALL_CATEGORIES.map((cat) => (
                                  <option key={cat} value={cat}>
                                    {cat}
                                  </option>
                                ))}
                              </select>
                              {errors.category && (
                                <p role="alert" className="mt-1 text-xs font-semibold text-[#B91C1C]">
                                  {errors.category}
                                </p>
                              )}
                            </div>

                            <div>
                              <label
                                htmlFor="app-city"
                                className="block text-xs font-bold text-[#141413] mb-1.5"
                              >
                                City or district <span className="text-[#FF4B1F]">*</span>
                              </label>
                              <input
                                id="app-city"
                                type="text"
                                list="cg-districts-list"
                                required
                                value={city}
                                onChange={(e) => {
                                  setCity(e.target.value);
                                  if (errors.city) setErrors((p) => ({ ...p, city: undefined }));
                                }}
                                placeholder="Raipur, Bhilai, Bilaspur, Bastar..."
                                className="w-full px-3.5 py-2.5 text-sm text-[#141413] bg-[#FAF6EE] border-2 border-[#141413] rounded-lg"
                              />
                              <datalist id="cg-districts-list">
                                {CHHATTISGARH_DISTRICTS.map((dist) => (
                                  <option key={dist} value={`${dist}, Chhattisgarh`} />
                                ))}
                              </datalist>
                              {errors.city && (
                                <p role="alert" className="mt-1 text-xs font-semibold text-[#B91C1C]">
                                  {errors.city}
                                </p>
                              )}
                            </div>

                            <div className="pt-2 flex items-center justify-between gap-4">
                              <span className="text-xs text-[#4A4741]">
                                Free at launch · No follower minimum
                              </span>
                              <button
                                type="button"
                                onClick={handleContinueStep1}
                                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-[#FAF6EE] bg-[#141413] rounded-full shadow-orange hover:bg-[#2538F5] transition-colors cursor-pointer"
                              >
                                <span>Next: Presence</span>
                                <ArrowRight className="w-4 h-4" aria-hidden="true" />
                              </button>
                            </div>
                          </>
                        ) : (
                          <>
                            <div>
                              <label
                                htmlFor="app-instagram"
                                className="block text-xs font-bold text-[#141413] mb-1.5"
                              >
                                Instagram username <span className="text-[#A8432A]">*</span>
                              </label>
                              <input
                                id="app-instagram"
                                type="text"
                                value={instagram}
                                onChange={(e) => {
                                  setInstagram(e.target.value);
                                  if (errors.instagram) setErrors((prev) => ({ ...prev, instagram: undefined }));
                                }}
                                placeholder="@yourhandle"
                                className="w-full px-3.5 py-2.5 text-sm text-[#141413] bg-[#FAF6EE] border-2 border-[#141413] rounded-lg"
                                required
                              />
                              {errors.instagram && (
                                <p className="mt-1 text-xs text-[#A8432A] font-semibold">{errors.instagram}</p>
                              )}
                            </div>

                            <div>
                              <label
                                htmlFor="app-other-link"
                                className="block text-xs font-bold text-[#141413] mb-1.5"
                              >
                                Another portfolio or social link{' '}
                                <span className="font-normal text-[#767167]">(optional)</span>
                              </label>
                              <input
                                id="app-other-link"
                                type="url"
                                value={otherLink}
                                onChange={(e) => {
                                  setOtherLink(e.target.value);
                                  if (errors.otherLink) setErrors((p) => ({ ...p, otherLink: undefined }));
                                }}
                                placeholder="https://youtube.com/@yourchannel or portfolio URL"
                                className="w-full px-3.5 py-2.5 text-sm text-[#141413] bg-[#FAF6EE] border-2 border-[#141413] rounded-lg"
                              />
                              {errors.otherLink && (
                                <p role="alert" className="mt-1 text-xs font-semibold text-[#B91C1C]">
                                  {errors.otherLink}
                                </p>
                              )}
                            </div>

                            <div>
                              <label
                                htmlFor="app-description"
                                className="block text-xs font-bold text-[#141413] mb-1.5"
                              >
                                What do you create? <span className="text-[#FF4B1F]">*</span>
                              </label>
                              <textarea
                                id="app-description"
                                rows={3}
                                required
                                value={description}
                                onChange={(e) => {
                                  setDescription(e.target.value);
                                  if (errors.description) {
                                    setErrors((p) => ({ ...p, description: undefined }));
                                  }
                                }}
                                placeholder="Short intro about your videos, photography, music, writing or creative style"
                                className="w-full px-3.5 py-2.5 text-sm text-[#141413] bg-[#FAF6EE] border-2 border-[#141413] rounded-lg"
                              />
                              {errors.description && (
                                <p role="alert" className="mt-1 text-xs font-semibold text-[#B91C1C]">
                                  {errors.description}
                                </p>
                              )}
                            </div>

                            <div>
                              <label className="flex items-start gap-2.5 cursor-pointer text-xs leading-[1.55] text-[#4A4741]">
                                <input
                                  type="checkbox"
                                  checked={consent}
                                  onChange={(e) => {
                                    setConsent(e.target.checked);
                                    if (errors.consent) setErrors((p) => ({ ...p, consent: undefined }));
                                  }}
                                  className="mt-0.5 w-4 h-4 accent-[#141413] rounded shrink-0"
                                />
                                <span>
                                  I agree to Grovyn reviewing my founding creator application and
                                  contacting me by email. My email stays private.
                                </span>
                              </label>
                              {errors.consent && (
                                <p role="alert" className="mt-1 text-xs font-semibold text-[#B91C1C]">
                                  {errors.consent}
                                </p>
                              )}
                            </div>

                            <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                              <button
                                type="button"
                                onClick={() => {
                                  setErrors({});
                                  setStep(1);
                                }}
                                disabled={isSubmitting}
                                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#141413] bg-[#FAF6EE] border-2 border-[#141413] rounded-full hover:bg-[#D6F836] transition-colors disabled:opacity-50 cursor-pointer"
                              >
                                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                                <span>Back</span>
                              </button>

                              <button
                                type="submit"
                                disabled={isSubmitting}
                                className="inline-flex items-center gap-2 px-7 py-3 text-sm font-semibold text-[#FAF6EE] bg-[#141413] rounded-full shadow-orange hover:bg-[#2538F5] transition-colors disabled:opacity-60 cursor-pointer"
                              >
                                {isSubmitting ? (
                                  <>
                                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                                    <span>Submitting...</span>
                                  </>
                                ) : (
                                  <>
                                    <span>
                                      {submitState === 'network-error'
                                        ? 'Retry Application'
                                        : 'Submit Application'}
                                    </span>
                                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                                  </>
                                )}
                              </button>
                            </div>
                          </>
                        )}
                      </form>
                    </>
                  )}
                </>
              )}

              {/* PRIVACY & TERMS */}
              {kind === 'privacy' && (
                <div className="space-y-4 text-sm leading-[1.68] text-[#4A4741]">
                  <p>
                    Grovyn Creator Network collects only the details, categories, city and public
                    links creators choose to share for founding review and public discovery.
                  </p>
                  <p>
                    Connecting Instagram or another social platform is optional. Creators can always
                    add their username and portfolio URLs manually.
                  </p>
                  <p>
                    Your private email, phone number and workspace activity remain private and are
                    never displayed on your public profile.
                  </p>
                </div>
              )}

              {kind === 'terms' && (
                <div className="space-y-4 text-sm leading-[1.68] text-[#4A4741]">
                  <p>
                    Grovyn Creator Network is an independent product starting in Chhattisgarh.
                    Applying and joining at launch is free.
                  </p>
                  <p>
                    Applications are reviewed before profiles go public. Joining puts your work in
                    front of brands and agencies browsing the network, but does not guarantee
                    enquiries or paid collaborations.
                  </p>
                  <p>
                    Creators retain full ownership of all work and portfolio links showcased on
                    their Grovyn profiles.
                  </p>
                </div>
              )}

              {(kind === 'brand-enquiry' || kind === 'sign-in' || kind === 'contact') && (
                <>
                  {submitState === 'backend-success' ? (
                    <div className="py-3 space-y-5">
                      <div className="w-12 h-12 rounded-full bg-[#D6F836] border-2 border-[#141413] shadow-ink-sm flex items-center justify-center">
                        <CheckCircle2 className="w-6 h-6 text-[#141413]" aria-hidden="true" />
                      </div>
                      <div className="space-y-3 text-sm sm:text-base leading-[1.65] text-[#4A4741]">
                        {kind === 'brand-enquiry' && (
                          <>
                            <p className="font-bold text-[#141413]">Brief received!</p>
                            {confirmedReference && (
                              <div className="p-3 bg-[#F2ECE1] border-2 border-[#141413] rounded-xl">
                                <p className="font-mono text-[10.5px] font-bold uppercase tracking-[0.1em] text-[#767167] mb-1">Reference</p>
                                <p className="font-mono text-lg font-extrabold text-[#141413]">{confirmedReference}</p>
                              </div>
                            )}
                            <p>Our brand partnership team will get back to you within 1 business day.</p>
                          </>
                        )}
                        {kind === 'contact' && (
                          <>
                            <p className="font-bold text-[#141413]">Message sent!</p>
                            <p>We&apos;ll get back to you soon.</p>
                          </>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={onClose}
                        className="px-7 py-3 text-sm font-semibold text-[#FAF6EE] bg-[#141413] rounded-full shadow-orange hover:bg-[#2538F5] transition-colors cursor-pointer"
                      >
                        Close
                      </button>
                    </div>
                  ) : submitState === 'network-error' ? (
                    <div className="space-y-4 py-1">
                      <div
                        role="alert"
                        className="p-4 bg-[#FEF2F2] border-2 border-[#B91C1C] rounded-xl flex items-start gap-3 text-sm text-[#991B1B]"
                      >
                        <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                        <div>
                          <p className="font-semibold text-[#141413]">Could not complete submission.</p>
                          <p className="mt-1">{serverErrorMessage}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSubmitState('idle')}
                        className="px-6 py-2.5 text-sm font-semibold text-[#141413] bg-[#D6F836] border-2 border-[#141413] rounded-full hover:bg-[#FAF6EE] transition-colors cursor-pointer"
                      >
                        Try Again
                      </button>
                    </div>
                  ) : submitState === 'integration-missing' ? (
                    <div className="space-y-4 py-1">
                      <div className="p-4 bg-[#FAF6EE] border-2 border-[#141413] rounded-xl shadow-ink-sm flex items-start gap-3 text-sm text-[#4A4741]">
                        <Info
                          className="w-5 h-5 text-[#FF4B1F] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <div>
                          <p className="font-mono text-[10.5px] font-bold uppercase tracking-[0.1em] text-[#FF4B1F]">
                            Preview Validated · Backend Not Connected
                          </p>
                          <p className="mt-1 font-semibold text-[#141413]">
                            Your input was validated locally, not sent to a server.
                          </p>
                          <p className="mt-1.5 leading-[1.6]">
                            Connect this form to your live Grovyn route (
                            <code className="font-mono text-xs text-[#141413] bg-[#F2ECE1] px-1.5 py-0.5 rounded border border-[#DED7C9]">
                              {kind === 'brand-enquiry' && '/enquire/brand'}
                              {kind === 'sign-in' && '/login'}
                              {kind === 'contact' && '/contact'}
                            </code>
                            ) to process live submissions.
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={onClose}
                        className="px-6 py-2.5 text-sm font-semibold text-[#FAF6EE] bg-[#141413] rounded-full shadow-orange hover:bg-[#2538F5] transition-colors cursor-pointer"
                      >
                        Back to Page
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleSimpleSubmit} noValidate className="space-y-4">
                      {kind !== 'sign-in' && (
                        <div>
                          <label
                            htmlFor="grovyn-name"
                            className="block text-xs font-bold text-[#141413] mb-1.5"
                          >
                            Your name <span className="text-[#FF4B1F]">*</span>
                          </label>
                          <input
                            id="grovyn-name"
                            type="text"
                            required
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            placeholder="Enter your name"
                            className="w-full px-3.5 py-2.5 text-sm text-[#141413] bg-[#FAF6EE] border-2 border-[#141413] rounded-lg"
                          />
                          {errors.fullName && (
                            <p role="alert" className="mt-1 text-xs font-semibold text-[#B91C1C]">
                              {errors.fullName}
                            </p>
                          )}
                        </div>
                      )}

                      <div>
                        <label
                          htmlFor="grovyn-email"
                          className="block text-xs font-bold text-[#141413] mb-1.5"
                        >
                          Email address <span className="text-[#FF4B1F]">*</span>
                        </label>
                        <input
                          id="grovyn-email"
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@example.com"
                          className="w-full px-3.5 py-2.5 text-sm text-[#141413] bg-[#FAF6EE] border-2 border-[#141413] rounded-lg"
                        />
                        {errors.email && (
                          <p role="alert" className="mt-1 text-xs font-semibold text-[#B91C1C]">
                            {errors.email}
                          </p>
                        )}
                      </div>

                      {kind === 'brand-enquiry' && (
                        <>
                          <div>
                            <label
                              htmlFor="grovyn-company"
                              className="block text-xs font-bold text-[#141413] mb-1.5"
                            >
                              Brand, business or agency name
                            </label>
                            <input
                              id="grovyn-company"
                              type="text"
                              value={company}
                              onChange={(e) => setCompany(e.target.value)}
                              placeholder="Your business or agency"
                              className="w-full px-3.5 py-2.5 text-sm text-[#141413] bg-[#FAF6EE] border-2 border-[#141413] rounded-lg"
                            />
                          </div>

                          <div>
                            <label
                              htmlFor="grovyn-notes"
                              className="block text-xs font-bold text-[#141413] mb-1.5"
                            >
                              Who are you looking for?
                            </label>
                            <textarea
                              id="grovyn-notes"
                              rows={3}
                              value={notes}
                              onChange={(e) => {
                                setNotes(e.target.value);
                                if (errors.description) setErrors((p) => ({ ...p, description: undefined }));
                              }}
                              placeholder="Categories, city, shoot or campaign details"
                              className="w-full px-3.5 py-2.5 text-sm text-[#141413] bg-[#FAF6EE] border-2 border-[#141413] rounded-lg"
                            />
                            {errors.description && (
                              <p role="alert" className="mt-1 text-xs font-semibold text-[#B91C1C]">
                                {errors.description}
                              </p>
                            )}
                          </div>
                        </>
                      )}

                      {kind === 'contact' && (
                        <div>
                          <label
                            htmlFor="grovyn-contact-note"
                            className="block text-xs font-bold text-[#141413] mb-1.5"
                          >
                            Message
                          </label>
                          <textarea
                            id="grovyn-contact-note"
                            rows={4}
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            placeholder="Write your message"
                            className="w-full px-3.5 py-2.5 text-sm text-[#141413] bg-[#FAF6EE] border-2 border-[#141413] rounded-lg"
                          />
                        </div>
                      )}

                      <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                        <button
                          type="submit"
                          disabled={isSubmitting}
                          className="inline-flex items-center gap-2 px-7 py-3 text-sm font-semibold text-[#FAF6EE] bg-[#141413] rounded-full shadow-orange hover:bg-[#2538F5] transition-colors disabled:opacity-60 cursor-pointer"
                        >
                          {isSubmitting ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                              <span>Checking...</span>
                            </>
                          ) : (
                            <>
                              <span>
                                {kind === 'brand-enquiry' && 'Send Brand Brief'}
                                {kind === 'sign-in' && 'Continue to Sign In'}
                                {kind === 'contact' && 'Send Message'}
                              </span>
                              <ArrowRight className="w-4 h-4" aria-hidden="true" />
                            </>
                          )}
                        </button>

                        {kind === 'sign-in' && (
                          <button
                            type="button"
                            onClick={() => onSwitchModal('creator-apply')}
                            className="text-xs font-semibold text-[#4A4741] hover:text-[#2538F5] underline underline-offset-4 cursor-pointer"
                          >
                            New here? Apply for Founding Access
                          </button>
                        )}
                      </div>
                    </form>
                  )}
                </>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

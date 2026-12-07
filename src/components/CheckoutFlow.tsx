import { useMemo, useState, type FormEvent, type KeyboardEvent } from 'react';
import {
  ArrowLeft,
  Briefcase,
  CheckCircle2,
  GraduationCap,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import { COURSES, SERVICES } from '../data/catalog';
import { BrandLogo } from './BrandLogo';

export type CheckoutMode = 'course' | 'quote';

interface CheckoutFlowProps {
  initialMode: CheckoutMode;
  initialCourseId?: string;
  initialServiceId?: string;
  onBack: () => void;
  onNotify: (message: string) => void;
}

const CHECKOUT_COURSE_ORDER = ['course-ads', 'course-photo', 'course-social'];

function formatCardNumber(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

function formatExpiry(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)} / ${digits.slice(2)}`;
}

export function CheckoutFlow({
  initialMode,
  initialCourseId,
  initialServiceId,
  onBack,
  onNotify,
}: CheckoutFlowProps) {
  const orderedCourses = useMemo(
    () =>
      CHECKOUT_COURSE_ORDER.map((id) => COURSES.find((c) => c.id === id)).filter(
        (c): c is NonNullable<typeof c> => Boolean(c),
      ),
    [],
  );

  const [mode, setMode] = useState<CheckoutMode>(initialMode);
  const [selectedCourseId, setSelectedCourseId] = useState<string>(
    initialCourseId && COURSES.some((c) => c.id === initialCourseId)
      ? initialCourseId
      : 'course-ads',
  );
  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>(() => {
    if (initialServiceId && SERVICES.some((s) => s.id === initialServiceId)) {
      return [initialServiceId];
    }
    return ['fotografia'];
  });

  // Course checkout form state
  const [cName, setCName] = useState('');
  const [cEmail, setCEmail] = useState('');
  const [cCard, setCCard] = useState('');
  const [cExp, setCExp] = useState('');
  const [cCvc, setCCvc] = useState('');
  const [courseErrors, setCourseErrors] = useState<Record<string, string>>({});
  const [courseReceipt, setCourseReceipt] = useState<{
    orderId: string;
    courseTitle: string;
    price: number;
    email: string;
    name: string;
  } | null>(null);

  // Service quote form state
  const [qName, setQName] = useState('');
  const [qBrand, setQBrand] = useState('');
  const [qContact, setQContact] = useState('');
  const [qBudget, setQBudget] = useState('500-1500');
  const [qNotes, setQNotes] = useState('');
  const [quoteErrors, setQuoteErrors] = useState<Record<string, string>>({});
  const [quoteConfirmation, setQuoteConfirmation] = useState<{
    referenceId: string;
    brand: string;
    contact: string;
    services: string[];
    budgetLabel: string;
  } | null>(null);

  const selectedCourse =
    COURSES.find((c) => c.id === selectedCourseId) || orderedCourses[0];

  const handleTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft' || e.key === 'Home' || e.key === 'End') {
      e.preventDefault();
      if (e.key === 'Home') setMode('course');
      else if (e.key === 'End') setMode('quote');
      else setMode((prev) => (prev === 'course' ? 'quote' : 'course'));
    }
  };

  const toggleService = (id: string) => {
    setSelectedServiceIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
    setQuoteErrors((prev) => ({ ...prev, services: '' }));
  };

  const handleCourseSubmit = (e: FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};
    if (!cName.trim()) errors.name = 'Ingresa tu nombre completo.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cEmail.trim())) {
      errors.email = 'Ingresa un correo electrónico válido.';
    }
    const cardDigits = cCard.replace(/\D/g, '');
    if (cardDigits.length < 13) {
      errors.card = 'Ingresa un número de tarjeta válido (mínimo 13 dígitos).';
    }
    const expDigits = cExp.replace(/\D/g, '');
    if (expDigits.length !== 4) {
      errors.exp = 'Usa el formato MM / AA.';
    } else {
      const month = Number(expDigits.slice(0, 2));
      if (month < 1 || month > 12) errors.exp = 'Mes inválido.';
    }
    const cvcDigits = cCvc.replace(/\D/g, '');
    if (cvcDigits.length < 3 || cvcDigits.length > 4) {
      errors.cvc = 'CVC de 3 o 4 dígitos.';
    }

    setCourseErrors(errors);
    if (Object.keys(errors).length > 0) return;

    const orderId = `GD-${Math.floor(100000 + Math.random() * 900000)}`;
    setCourseReceipt({
      orderId,
      courseTitle: selectedCourse.shortTitle,
      price: selectedCourse.price,
      email: cEmail.trim(),
      name: cName.trim(),
    });
    onNotify('¡Inscripción confirmada! Enviamos tus accesos a tu correo.');
  };

  const handleQuoteSubmit = (e: FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};
    if (selectedServiceIds.length === 0) {
      errors.services = 'Selecciona al menos un servicio de interés.';
    }
    if (!qName.trim()) errors.name = 'Ingresa tu nombre.';
    if (!qBrand.trim()) errors.brand = 'Ingresa el nombre de tu marca o empresa.';
    if (!qContact.trim() || qContact.trim().length < 5) {
      errors.contact = 'Ingresa un correo electrónico o WhatsApp válido.';
    }

    setQuoteErrors(errors);
    if (Object.keys(errors).length > 0) return;

    const budgetMap: Record<string, string> = {
      '500-1500': '$500 – $1,500 USD',
      '1500-3500': '$1,500 – $3,500 USD',
      '3500+': '+$3,500 USD',
    };
    const chosenServices = SERVICES.filter((s) => selectedServiceIds.includes(s.id)).map(
      (s) => s.title,
    );
    const referenceId = `COT-${Math.floor(10000 + Math.random() * 90000)}`;

    setQuoteConfirmation({
      referenceId,
      brand: qBrand.trim(),
      contact: qContact.trim(),
      services: chosenServices,
      budgetLabel: budgetMap[qBudget] || qBudget,
    });
    onNotify('Solicitud recibida. Nuestro equipo te contactará en menos de 24 h.');
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Contextual Task-Flow Header */}
      <header className="border-b border-outline bg-background">
        <div className="max-w-5xl mx-auto px-6 md:px-12 h-16 md:h-20 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-on-surface-variant hover:text-on-surface transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded px-1 py-1 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="font-label text-sm font-semibold">
              <span className="sm:hidden">Volver</span>
              <span className="hidden sm:inline">Volver al inicio</span>
            </span>
          </button>

          <BrandLogo compact />

          <div className="inline-flex items-center gap-1.5 text-on-surface-variant shrink-0">
            <Lock className="w-4 h-4 text-accent" aria-hidden="true" />
            <span className="hidden sm:inline font-label text-xs font-medium whitespace-nowrap">
              Proceso seguro SSL
            </span>
          </div>
        </div>
      </header>

      <main className="flex-1 py-8 md:py-16 pb-24">
        <div className="max-w-5xl mx-auto px-6 md:px-12 flex flex-col gap-6 md:gap-8">
          <div className="flex flex-col gap-2">
            <h1 className="font-headline text-[28px] leading-[34px] md:text-[40px] md:leading-[48px] tracking-[-0.5px] md:tracking-[-0.75px] font-bold text-on-surface text-balance">
              Finaliza tu inscripción o solicita una propuesta
            </h1>
            <p className="font-body text-sm md:text-base text-on-surface-variant text-pretty">
              Selecciona si deseas acceder de inmediato a un curso de la academia o recibir una
              cotización personalizada para tu marca.
            </p>
          </div>

          {/* Mode Switcher Tabs */}
          <div className="flex flex-col gap-8">
            <div
              role="tablist"
              aria-label="Tipo de solicitud"
              className="grid grid-cols-1 sm:inline-flex sm:flex-wrap items-center gap-1.5 p-1.5 rounded-xl sm:rounded-full bg-surface-container border border-outline sm:w-fit"
            >
              <button
                role="tab"
                type="button"
                id="tab-course"
                aria-selected={mode === 'course'}
                aria-controls="panel-course"
                tabIndex={mode === 'course' ? 0 : -1}
                onClick={() => setMode('course')}
                onKeyDown={handleTabKeyDown}
                className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg sm:rounded-full font-label text-sm font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent whitespace-nowrap shrink-0 cursor-pointer ${
                  mode === 'course'
                    ? 'bg-accent text-on-accent'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                <GraduationCap className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Inscribirme a un Curso</span>
              </button>
              <button
                role="tab"
                type="button"
                id="tab-quote"
                aria-selected={mode === 'quote'}
                aria-controls="panel-quote"
                tabIndex={mode === 'quote' ? 0 : -1}
                onClick={() => setMode('quote')}
                onKeyDown={handleTabKeyDown}
                className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg sm:rounded-full font-label text-sm font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent whitespace-nowrap shrink-0 cursor-pointer ${
                  mode === 'quote'
                    ? 'bg-accent text-on-accent'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                <Briefcase className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Cotizar Servicios</span>
              </button>
            </div>

            {/* Panel 1: Course Checkout */}
            {mode === 'course' && (
              <div
                role="tabpanel"
                id="panel-course"
                aria-labelledby="tab-course"
                tabIndex={0}
                className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start"
              >
                {courseReceipt ? (
                  <div className="lg:col-span-12 p-6 md:p-10 rounded-2xl bg-surface-container border border-accent/60 flex flex-col gap-6 max-w-2xl">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-xl bg-accent-container text-on-accent-container flex items-center justify-center shrink-0">
                        <CheckCircle2 className="w-6 h-6 text-accent" aria-hidden="true" />
                      </div>
                      <div className="flex flex-col">
                        <span className="font-label text-xs font-semibold text-accent tabular-nums">
                          Orden {courseReceipt.orderId}
                        </span>
                        <h2 className="font-title text-xl font-semibold text-on-surface">
                          Inscripción confirmada
                        </h2>
                      </div>
                    </div>

                    <p className="font-body text-sm md:text-base text-on-surface-variant leading-relaxed">
                      Hola <strong className="text-on-surface">{courseReceipt.name}</strong>, hemos
                      enviado tus credenciales de acceso y las plantillas descargables a{' '}
                      <strong className="text-on-surface">{courseReceipt.email}</strong>.
                    </p>

                    <div className="p-4 rounded-xl bg-background border border-outline flex flex-col gap-2">
                      <div className="flex items-center justify-between gap-4">
                        <span className="font-body text-sm text-on-surface-variant">Programa</span>
                        <span className="font-label text-sm font-semibold text-on-surface">
                          {courseReceipt.courseTitle}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-4">
                        <span className="font-body text-sm text-on-surface-variant">Total pagado</span>
                        <span className="font-headline text-base font-bold text-on-surface tabular-nums">
                          ${courseReceipt.price} USD
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={onBack}
                        className="px-5 py-2.5 rounded bg-accent text-on-accent font-label text-sm font-semibold hover:bg-accent-hover transition-colors cursor-pointer"
                      >
                        Volver al inicio
                      </button>
                      <button
                        type="button"
                        onClick={() => setCourseReceipt(null)}
                        className="px-5 py-2.5 rounded bg-background text-on-surface border border-outline hover:border-outline-variant font-label text-sm font-semibold transition-colors cursor-pointer"
                      >
                        Inscribirme a otro programa
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <form
                      id="course-checkout-form"
                      onSubmit={handleCourseSubmit}
                      noValidate
                      className="lg:col-span-7 flex flex-col gap-6 md:gap-8 p-6 md:p-8 rounded-2xl bg-surface-container border border-outline"
                    >
                      <div className="flex flex-col gap-3">
                        <h2 className="font-title text-lg md:text-xl font-semibold text-on-surface">
                          1. Elige tu programa
                        </h2>
                        <div className="flex flex-col gap-2.5">
                          {orderedCourses.map((course) => {
                            const isChecked = course.id === selectedCourse.id;
                            return (
                              <label
                                key={course.id}
                                className={`flex items-center justify-between gap-4 p-4 rounded-xl bg-background border cursor-pointer transition-colors duration-150 ${
                                  isChecked
                                    ? 'border-accent'
                                    : 'border-outline hover:border-outline-variant'
                                }`}
                              >
                                <span className="flex items-center gap-3 min-w-0">
                                  <input
                                    type="radio"
                                    name="course"
                                    value={course.id}
                                    checked={isChecked}
                                    onChange={() => setSelectedCourseId(course.id)}
                                    className="w-4 h-4 accent-accent shrink-0"
                                  />
                                  <span className="font-body text-sm md:text-base text-on-surface truncate">
                                    {course.shortTitle}
                                  </span>
                                </span>
                                <span className="font-label text-sm font-semibold text-on-surface tabular-nums shrink-0">
                                  ${course.price} USD
                                </span>
                              </label>
                            );
                          })}
                        </div>
                      </div>

                      <div className="flex flex-col gap-4 pt-6 border-t border-outline">
                        <h2 className="font-title text-lg md:text-xl font-semibold text-on-surface">
                          2. Tus datos de acceso
                        </h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="flex flex-col gap-1.5">
                            <label
                              htmlFor="c-name"
                              className="font-label text-xs font-medium text-on-surface-variant"
                            >
                              Nombre completo
                            </label>
                            <input
                              id="c-name"
                              type="text"
                              required
                              value={cName}
                              onChange={(e) => {
                                setCName(e.target.value);
                                setCourseErrors((prev) => ({ ...prev, name: '' }));
                              }}
                              placeholder="Ej. Mariana López"
                              className="px-4 py-2.5 rounded bg-background border border-outline text-sm text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent"
                            />
                            {courseErrors.name && (
                              <span className="font-body text-xs text-error">
                                {courseErrors.name}
                              </span>
                            )}
                          </div>
                          <div className="flex flex-col gap-1.5">
                            <label
                              htmlFor="c-email"
                              className="font-label text-xs font-medium text-on-surface-variant"
                            >
                              Correo electrónico
                            </label>
                            <input
                              id="c-email"
                              type="email"
                              required
                              value={cEmail}
                              onChange={(e) => {
                                setCEmail(e.target.value);
                                setCourseErrors((prev) => ({ ...prev, email: '' }));
                              }}
                              placeholder="tu@correo.com"
                              className="px-4 py-2.5 rounded bg-background border border-outline text-sm text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent"
                            />
                            {courseErrors.email && (
                              <span className="font-body text-xs text-error">
                                {courseErrors.email}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col gap-4 pt-6 border-t border-outline">
                        <h2 className="font-title text-lg md:text-xl font-semibold text-on-surface">
                          3. Método de pago
                        </h2>
                        <div className="flex flex-col gap-4">
                          <div className="flex flex-col gap-1.5">
                            <label
                              htmlFor="c-card"
                              className="font-label text-xs font-medium text-on-surface-variant"
                            >
                              Número de tarjeta
                            </label>
                            <input
                              id="c-card"
                              type="text"
                              inputMode="numeric"
                              required
                              value={cCard}
                              onChange={(e) => {
                                setCCard(formatCardNumber(e.target.value));
                                setCourseErrors((prev) => ({ ...prev, card: '' }));
                              }}
                              placeholder="4242 4242 4242 4242"
                              className="px-4 py-2.5 rounded bg-background border border-outline text-sm text-on-surface placeholder:text-on-surface-variant/60 tabular-nums focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent"
                            />
                            {courseErrors.card && (
                              <span className="font-body text-xs text-error">
                                {courseErrors.card}
                              </span>
                            )}
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div className="flex flex-col gap-1.5">
                              <label
                                htmlFor="c-exp"
                                className="font-label text-xs font-medium text-on-surface-variant"
                              >
                                Vencimiento
                              </label>
                              <input
                                id="c-exp"
                                type="text"
                                inputMode="numeric"
                                required
                                value={cExp}
                                onChange={(e) => {
                                  setCExp(formatExpiry(e.target.value));
                                  setCourseErrors((prev) => ({ ...prev, exp: '' }));
                                }}
                                placeholder="MM / AA"
                                className="px-4 py-2.5 rounded bg-background border border-outline text-sm text-on-surface placeholder:text-on-surface-variant/60 tabular-nums focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent"
                              />
                              {courseErrors.exp && (
                                <span className="font-body text-xs text-error">
                                  {courseErrors.exp}
                                </span>
                              )}
                            </div>
                            <div className="flex flex-col gap-1.5">
                              <label
                                htmlFor="c-cvc"
                                className="font-label text-xs font-medium text-on-surface-variant"
                              >
                                CVC
                              </label>
                              <input
                                id="c-cvc"
                                type="text"
                                inputMode="numeric"
                                maxLength={4}
                                required
                                value={cCvc}
                                onChange={(e) => {
                                  setCCvc(e.target.value.replace(/\D/g, '').slice(0, 4));
                                  setCourseErrors((prev) => ({ ...prev, cvc: '' }));
                                }}
                                placeholder="123"
                                className="px-4 py-2.5 rounded bg-background border border-outline text-sm text-on-surface placeholder:text-on-surface-variant/60 tabular-nums focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent"
                              />
                              {courseErrors.cvc && (
                                <span className="font-body text-xs text-error">
                                  {courseErrors.cvc}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </form>

                    {/* Order Summary */}
                    <aside className="lg:col-span-5 flex flex-col gap-5 p-6 md:p-8 rounded-2xl bg-surface-container border border-outline">
                      <h2 className="font-title text-lg md:text-xl font-semibold text-on-surface">
                        Resumen de inscripción
                      </h2>

                      <div className="flex flex-col gap-2 pb-4 border-b border-outline">
                        <div className="flex items-start justify-between gap-4">
                          <span className="font-body text-sm md:text-base text-on-surface">
                            {selectedCourse.shortTitle}
                          </span>
                          <span className="font-label text-sm font-semibold text-on-surface tabular-nums shrink-0">
                            ${selectedCourse.price} USD
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-4">
                          <span className="font-body text-xs md:text-sm text-on-surface-variant">
                            Acceso de por vida + plantillas
                          </span>
                          <span className="font-label text-xs font-medium text-accent">
                            Incluido
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-4">
                        <span className="font-title text-base md:text-lg font-semibold text-on-surface">
                          Total a pagar
                        </span>
                        <span className="font-headline text-2xl md:text-[28px] font-bold text-on-surface tabular-nums">
                          ${selectedCourse.price} USD
                        </span>
                      </div>

                      <button
                        type="submit"
                        form="course-checkout-form"
                        className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-accent text-on-accent font-label text-sm font-semibold hover:bg-accent-hover transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer whitespace-nowrap"
                      >
                        Pagar ${selectedCourse.price} USD
                      </button>

                      <div className="flex items-start gap-2.5 pt-3 border-t border-outline">
                        <ShieldCheck className="w-4 h-4 text-accent mt-0.5 shrink-0" aria-hidden="true" />
                        <p className="font-body text-xs md:text-sm text-on-surface-variant leading-relaxed">
                          Acceso inmediato al completar el pago. Garantía de devolución de 7 días
                          sin preguntas.
                        </p>
                      </div>
                    </aside>
                  </>
                )}
              </div>
            )}

            {/* Panel 2: Service Quote Request */}
            {mode === 'quote' && (
              <div
                role="tabpanel"
                id="panel-quote"
                aria-labelledby="tab-quote"
                tabIndex={0}
                className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start"
              >
                {quoteConfirmation ? (
                  <div className="lg:col-span-12 p-6 md:p-10 rounded-2xl bg-surface-container border border-accent/60 flex flex-col gap-6 max-w-2xl">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-xl bg-accent-container text-on-accent-container flex items-center justify-center shrink-0">
                        <CheckCircle2 className="w-6 h-6 text-accent" aria-hidden="true" />
                      </div>
                      <div className="flex flex-col">
                        <span className="font-label text-xs font-semibold text-accent tabular-nums">
                          Solicitud {quoteConfirmation.referenceId}
                        </span>
                        <h2 className="font-title text-xl font-semibold text-on-surface">
                          Propuesta en preparación
                        </h2>
                      </div>
                    </div>

                    <p className="font-body text-sm md:text-base text-on-surface-variant leading-relaxed">
                      Recibimos la solicitud de <strong className="text-on-surface">{quoteConfirmation.brand}</strong>. Nuestro equipo revisará tu cuenta y te contactará en menos de 24 horas hábiles a{' '}
                      <strong className="text-on-surface">{quoteConfirmation.contact}</strong>.
                    </p>

                    <div className="p-4 rounded-xl bg-background border border-outline flex flex-col gap-3">
                      <div className="flex flex-col gap-1">
                        <span className="font-label text-xs text-on-surface-variant">
                          Servicios solicitados
                        </span>
                        <ul className="flex flex-col gap-1">
                          {quoteConfirmation.services.map((srv) => (
                            <li key={srv} className="font-body text-sm text-on-surface">
                              · {srv}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="flex items-center justify-between gap-4 pt-2 border-t border-outline">
                        <span className="font-body text-sm text-on-surface-variant">
                          Presupuesto estimado
                        </span>
                        <span className="font-label text-sm font-semibold text-on-surface tabular-nums">
                          {quoteConfirmation.budgetLabel}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={onBack}
                        className="px-5 py-2.5 rounded bg-accent text-on-accent font-label text-sm font-semibold hover:bg-accent-hover transition-colors cursor-pointer"
                      >
                        Volver al inicio
                      </button>
                      <button
                        type="button"
                        onClick={() => setQuoteConfirmation(null)}
                        className="px-5 py-2.5 rounded bg-background text-on-surface border border-outline hover:border-outline-variant font-label text-sm font-semibold transition-colors cursor-pointer"
                      >
                        Enviar otra solicitud
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <form
                      id="service-quote-form"
                      onSubmit={handleQuoteSubmit}
                      noValidate
                      className="lg:col-span-7 flex flex-col gap-6 md:gap-8 p-6 md:p-8 rounded-2xl bg-surface-container border border-outline"
                    >
                      <div className="flex flex-col gap-3">
                        <h2 className="font-title text-lg md:text-xl font-semibold text-on-surface">
                          1. Servicios de interés
                        </h2>
                        <div className="flex flex-col gap-2.5">
                          {SERVICES.map((service) => {
                            const isChecked = selectedServiceIds.includes(service.id);
                            return (
                              <label
                                key={service.id}
                                className={`flex items-center gap-3 p-4 rounded-xl bg-background border cursor-pointer transition-colors duration-150 ${
                                  isChecked
                                    ? 'border-accent'
                                    : 'border-outline hover:border-outline-variant'
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  name="service"
                                  value={service.id}
                                  checked={isChecked}
                                  onChange={() => toggleService(service.id)}
                                  className="w-4 h-4 rounded accent-accent shrink-0"
                                />
                                <span className="font-body text-sm md:text-base text-on-surface">
                                  {service.title}
                                </span>
                              </label>
                            );
                          })}
                        </div>
                        {quoteErrors.services && (
                          <span className="font-body text-xs text-error">
                            {quoteErrors.services}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-col gap-4 pt-6 border-t border-outline">
                        <h2 className="font-title text-lg md:text-xl font-semibold text-on-surface">
                          2. Datos de tu marca
                        </h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="flex flex-col gap-1.5">
                            <label
                              htmlFor="q-name"
                              className="font-label text-xs font-medium text-on-surface-variant"
                            >
                              Tu nombre
                            </label>
                            <input
                              id="q-name"
                              type="text"
                              required
                              value={qName}
                              onChange={(e) => {
                                setQName(e.target.value);
                                setQuoteErrors((prev) => ({ ...prev, name: '' }));
                              }}
                              placeholder="Ej. Carlos Méndez"
                              className="px-4 py-2.5 rounded bg-background border border-outline text-sm text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent"
                            />
                            {quoteErrors.name && (
                              <span className="font-body text-xs text-error">
                                {quoteErrors.name}
                              </span>
                            )}
                          </div>
                          <div className="flex flex-col gap-1.5">
                            <label
                              htmlFor="q-brand"
                              className="font-label text-xs font-medium text-on-surface-variant"
                            >
                              Marca o empresa
                            </label>
                            <input
                              id="q-brand"
                              type="text"
                              required
                              value={qBrand}
                              onChange={(e) => {
                                setQBrand(e.target.value);
                                setQuoteErrors((prev) => ({ ...prev, brand: '' }));
                              }}
                              placeholder="Ej. Lumina Skincare"
                              className="px-4 py-2.5 rounded bg-background border border-outline text-sm text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent"
                            />
                            {quoteErrors.brand && (
                              <span className="font-body text-xs text-error">
                                {quoteErrors.brand}
                              </span>
                            )}
                          </div>
                          <div className="flex flex-col gap-1.5">
                            <label
                              htmlFor="q-email"
                              className="font-label text-xs font-medium text-on-surface-variant"
                            >
                              Correo o WhatsApp
                            </label>
                            <input
                              id="q-email"
                              type="text"
                              required
                              value={qContact}
                              onChange={(e) => {
                                setQContact(e.target.value);
                                setQuoteErrors((prev) => ({ ...prev, contact: '' }));
                              }}
                              placeholder="contacto@tumarca.com"
                              className="px-4 py-2.5 rounded bg-background border border-outline text-sm text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent"
                            />
                            {quoteErrors.contact && (
                              <span className="font-body text-xs text-error">
                                {quoteErrors.contact}
                              </span>
                            )}
                          </div>
                          <div className="flex flex-col gap-1.5">
                            <label
                              htmlFor="q-budget"
                              className="font-label text-xs font-medium text-on-surface-variant"
                            >
                              Presupuesto mensual
                            </label>
                            <select
                              id="q-budget"
                              value={qBudget}
                              onChange={(e) => setQBudget(e.target.value)}
                              className="px-4 py-2.5 rounded bg-background border border-outline text-sm text-on-surface focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent"
                            >
                              <option value="500-1500">$500 – $1,500 USD</option>
                              <option value="1500-3500">$1,500 – $3,500 USD</option>
                              <option value="3500+">+$3,500 USD</option>
                            </select>
                          </div>
                        </div>

                        <div className="flex flex-col gap-1.5">
                          <label
                            htmlFor="q-notes"
                            className="font-label text-xs font-medium text-on-surface-variant"
                          >
                            Cuéntanos sobre tus objetivos
                          </label>
                          <textarea
                            id="q-notes"
                            rows={3}
                            value={qNotes}
                            onChange={(e) => setQNotes(e.target.value)}
                            placeholder="Ej. Lanzamiento de nueva línea de productos en 4 semanas..."
                            className="px-4 py-2.5 rounded bg-background border border-outline text-sm text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent"
                          />
                        </div>
                      </div>
                    </form>

                    <aside className="lg:col-span-5 flex flex-col gap-5 p-6 md:p-8 rounded-2xl bg-surface-container border border-outline">
                      <h2 className="font-title text-lg md:text-xl font-semibold text-on-surface">
                        Qué incluye tu propuesta
                      </h2>

                      <ul className="flex flex-col gap-3">
                        <li className="flex items-start gap-2.5">
                          <CheckCircle2
                            className="w-4 h-4 text-accent mt-0.5 shrink-0"
                            aria-hidden="true"
                          />
                          <span className="font-body text-sm text-on-surface-variant leading-snug">
                            Auditoría breve de tu cuenta y contenido actual
                          </span>
                        </li>
                        <li className="flex items-start gap-2.5">
                          <CheckCircle2
                            className="w-4 h-4 text-accent mt-0.5 shrink-0"
                            aria-hidden="true"
                          />
                          <span className="font-body text-sm text-on-surface-variant leading-snug">
                            Plan de entregables y cronograma a 90 días
                          </span>
                        </li>
                        <li className="flex items-start gap-2.5">
                          <CheckCircle2
                            className="w-4 h-4 text-accent mt-0.5 shrink-0"
                            aria-hidden="true"
                          />
                          <span className="font-body text-sm text-on-surface-variant leading-snug">
                            Llamada de diagnóstico de 20 min sin costo
                          </span>
                        </li>
                      </ul>

                      <div className="pt-3 border-t border-outline flex items-center justify-between text-xs font-label text-on-surface-variant">
                        <span>Servicios seleccionados</span>
                        <span className="text-on-surface font-semibold tabular-nums">
                          {selectedServiceIds.length} de {SERVICES.length}
                        </span>
                      </div>

                      <button
                        type="submit"
                        form="service-quote-form"
                        className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-accent text-on-accent font-label text-sm font-semibold hover:bg-accent-hover transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer whitespace-nowrap"
                      >
                        Enviar solicitud de propuesta
                      </button>

                      <p className="font-body text-xs md:text-sm text-on-surface-variant leading-relaxed">
                        Tiempo estimado de respuesta: menos de 24 horas hábiles.
                      </p>
                    </aside>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

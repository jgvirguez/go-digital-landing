import { useCallback, useEffect, useRef, useState } from 'react';
import { CheckoutFlow, type CheckoutMode } from './components/CheckoutFlow';
import { LandingPage } from './components/LandingPage';
import { Toast } from './components/Toast';
import { useSmoothScroll } from './hooks/useSmoothScroll';

type ViewState =
  | { name: 'landing' }
  | {
      name: 'checkout';
      mode: CheckoutMode;
      courseId?: string;
      serviceId?: string;
    };

export default function App() {
  const [view, setView] = useState<ViewState>({ name: 'landing' });
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  useSmoothScroll(view.name === 'landing');

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 4500);
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      if (window.location.hash === '#checkout') {
        setView({ name: 'checkout', mode: 'course' });
      } else if (window.location.hash === '#cotizar') {
        setView({ name: 'checkout', mode: 'quote' });
      } else {
        setView({ name: 'landing' });
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const openCourseCheckout = (courseId: string) => {
    setView({ name: 'checkout', mode: 'course', courseId });
    window.history.pushState(null, '', '#checkout');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openServiceQuote = (serviceId?: string) => {
    setView({ name: 'checkout', mode: 'quote', serviceId });
    window.history.pushState(null, '', '#cotizar');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const returnToLanding = () => {
    setView({ name: 'landing' });
    window.history.pushState(null, '', '#');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      {view.name === 'landing' ? (
        <LandingPage
          onSelectCourse={openCourseCheckout}
          onSelectServiceQuote={openServiceQuote}
          onNotify={showToast}
        />
      ) : (
        <CheckoutFlow
          key={`${view.mode}-${view.courseId ?? ''}-${view.serviceId ?? ''}`}
          initialMode={view.mode}
          initialCourseId={view.courseId}
          initialServiceId={view.serviceId}
          onBack={returnToLanding}
          onNotify={showToast}
        />
      )}
      <Toast message={toastMessage} onClose={() => setToastMessage(null)} />
    </>
  );
}

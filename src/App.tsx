import React, { useState, useEffect } from 'react';
import { LandingPage } from './components/landing/LandingPage';
import { BirthdayExperience } from './components/birthday/BirthdayExperience';
import { SenderDashboard } from './components/dashboard/SenderDashboard';
import { CreatePreviewPage } from './components/dashboard/CreatePreviewPage';
import { PublishSuccessPage } from './components/dashboard/PublishSuccessPage';

export default function App() {
  const [currentPath, setCurrentPath] = useState<string>(() => {
    return typeof window !== 'undefined' ? window.location.pathname : '/';
  });

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = (path: string) => {
    window.history.pushState({}, '', path);
    setCurrentPath(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Route 1: Published Birthday Recipient Experience (/birthday/:id)
  if (currentPath.startsWith('/birthday/')) {
    const birthdayId = currentPath.replace('/birthday/', '').split('/')[0].split('?')[0];
    if (birthdayId) {
      return <BirthdayExperience birthdayId={birthdayId} onNavigate={navigate} />;
    }
  }

  // Route 2: Standalone Preview of Draft Experience (/create/preview)
  if (currentPath === '/create/preview') {
    return <CreatePreviewPage onNavigate={navigate} />;
  }

  // Route 3: Published Success & Sharing Screen (/create/success/:id)
  if (currentPath.startsWith('/create/success/')) {
    const publishedId = currentPath.replace('/create/success/', '').split('/')[0].split('?')[0];
    if (publishedId) {
      return <PublishSuccessPage birthdayId={publishedId} onNavigate={navigate} />;
    }
  }

  // Route 4: Sender Creation Dashboard (/create)
  if (currentPath === '/create') {
    return <SenderDashboard onNavigate={navigate} />;
  }

  // Route 5: Default Root Landing & Invitation Entry (/)
  return <LandingPage onNavigate={navigate} />;
}

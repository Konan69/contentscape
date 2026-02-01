import { useState } from 'react';
import { Button } from '../common/Button';
import type { AppSettings } from '../../lib/types';

interface SetupWizardProps {
  settings: AppSettings;
  onSelectSource: () => Promise<string | null>;
  onSelectOrganized: () => Promise<string | null>;
  onComplete: () => void;
}

export function SetupWizard({
  settings,
  onSelectSource,
  onSelectOrganized,
  onComplete,
}: SetupWizardProps) {
  const [step, setStep] = useState<1 | 2>(1);

  const handleSourceSelect = async () => {
    const folder = await onSelectSource();
    if (folder) {
      setStep(2);
    }
  };

  const handleOrganizedSelect = async () => {
    const folder = await onSelectOrganized();
    if (folder) {
      onComplete();
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-bg-primary">
      <div className="w-full max-w-md mx-4">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-accent to-accent-soft flex items-center justify-center">
            <LogoIcon />
          </div>
          <h1 className="text-2xl font-semibold">Welcome to ContentScape</h1>
          <p className="text-text-secondary mt-2">
            Let's set up your media organization folders
          </p>
        </div>

        {/* Steps */}
        <div className="flex items-center justify-center gap-2 mb-8">
          <StepIndicator number={1} active={step === 1} completed={step > 1} />
          <div className="w-8 h-0.5 bg-border" />
          <StepIndicator number={2} active={step === 2} completed={false} />
        </div>

        {/* Content */}
        <div className="bg-bg-secondary rounded-2xl p-6 shadow-soft">
          {step === 1 ? (
            <>
              <h2 className="text-lg font-semibold mb-2">Select Source Folder</h2>
              <p className="text-sm text-text-secondary mb-6">
                Choose the folder where your unorganized photos and videos are located.
                This will be your "inbox" for new media.
              </p>

              {settings.sourceFolder && (
                <div className="mb-4 p-3 rounded-xl bg-bg-primary border border-border">
                  <p className="text-xs text-text-secondary mb-1">Selected folder:</p>
                  <p className="text-sm font-medium truncate">{settings.sourceFolder}</p>
                </div>
              )}

              <Button onClick={handleSourceSelect} className="w-full">
                <FolderIcon />
                {settings.sourceFolder ? 'Change Source Folder' : 'Select Source Folder'}
              </Button>
            </>
          ) : (
            <>
              <h2 className="text-lg font-semibold mb-2">Select Destination Folder</h2>
              <p className="text-sm text-text-secondary mb-6">
                Choose where you want your organized media to be stored.
                Files will be sorted into Year/Month/Day folders automatically.
              </p>

              {settings.organizedFolder && (
                <div className="mb-4 p-3 rounded-xl bg-bg-primary border border-border">
                  <p className="text-xs text-text-secondary mb-1">Selected folder:</p>
                  <p className="text-sm font-medium truncate">{settings.organizedFolder}</p>
                </div>
              )}

              <div className="flex gap-3">
                <Button variant="secondary" onClick={() => setStep(1)} className="flex-1">
                  Back
                </Button>
                <Button onClick={handleOrganizedSelect} className="flex-1">
                  <FolderIcon />
                  {settings.organizedFolder ? 'Change Folder' : 'Select Folder'}
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

interface StepIndicatorProps {
  number: number;
  active: boolean;
  completed: boolean;
}

function StepIndicator({ number, active, completed }: StepIndicatorProps) {
  return (
    <div
      className={`
        w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium
        transition-colors duration-200
        ${completed ? 'bg-success text-white' : ''}
        ${active && !completed ? 'bg-accent text-white' : ''}
        ${!active && !completed ? 'bg-bg-accent text-text-secondary' : ''}
      `}
    >
      {completed ? <CheckIcon /> : number}
    </div>
  );
}

function LogoIcon() {
  return (
    <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
      />
    </svg>
  );
}

function FolderIcon() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"
      />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
    </svg>
  );
}

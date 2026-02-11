import { useState, useCallback } from 'react';
import { guidelines } from './data/guidelines';
import type { GuidelineOrgan, CriteriaStep } from './data/guidelines';

type View = 'menu' | 'criteria' | 'recommendation';

function App() {
  const [view, setView] = useState<View>('menu');
  const [selectedOrgan, setSelectedOrgan] = useState<GuidelineOrgan | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [recommendation, setRecommendation] = useState('');
  const [copied, setCopied] = useState(false);

  const selectOrgan = useCallback((organ: GuidelineOrgan) => {
    setSelectedOrgan(organ);
    setAnswers({});
    setView('criteria');
  }, []);

  const goToMenu = useCallback(() => {
    setSelectedOrgan(null);
    setAnswers({});
    setRecommendation('');
    setCopied(false);
    setView('menu');
  }, []);

  // Determine which steps are visible given current answers
  const getVisibleSteps = useCallback((): CriteriaStep[] => {
    if (!selectedOrgan) return [];
    return selectedOrgan.steps.filter(step => {
      if (!step.conditionalOn) return true;
      const { stepId, value } = step.conditionalOn;
      const answer = answers[stepId];
      if (!answer) return false;
      if (Array.isArray(value)) return value.includes(answer);
      return answer === value;
    });
  }, [selectedOrgan, answers]);

  // For the adnexal organ, filter out size steps that don't match menopausal status
  const getFilteredVisibleSteps = useCallback((): CriteriaStep[] => {
    const steps = getVisibleSteps();
    if (selectedOrgan?.id !== 'adnexal') return steps;

    const menopausal = answers['menopausal'];
    return steps.filter(step => {
      if (step.id === 'simpleSize_pre' && menopausal !== 'pre') return false;
      if (step.id === 'simpleSize_post' && menopausal !== 'post') return false;
      return true;
    });
  }, [getVisibleSteps, selectedOrgan, answers]);

  const handleAnswer = useCallback((stepId: string, value: string) => {
    setAnswers(prev => {
      const updated = { ...prev, [stepId]: value };
      // Clear answers for steps that depend on this one (cascade reset)
      if (selectedOrgan) {
        for (const step of selectedOrgan.steps) {
          if (step.conditionalOn?.stepId === stepId && step.id !== stepId) {
            delete updated[step.id];
          }
        }
      }
      return updated;
    });
  }, [selectedOrgan]);

  const matchConditions = useCallback((conditions: Record<string, string | string[]>, currentAnswers: Record<string, string>): boolean => {
    for (const [key, expected] of Object.entries(conditions)) {
      const actual = currentAnswers[key];
      if (!actual) return false;
      if (Array.isArray(expected)) {
        if (!expected.includes(actual)) return false;
      } else {
        if (actual !== expected) return false;
      }
    }
    return true;
  }, []);

  const findRecommendation = useCallback(() => {
    if (!selectedOrgan) return;
    for (const path of selectedOrgan.recommendations) {
      if (matchConditions(path.conditions, answers)) {
        const citation = selectedOrgan.citation;
        const text = `Per ACR Incidental Findings Committee White Paper (${citation.authors}, ${citation.journal} ${citation.year}). ${path.recommendation}`;
        setRecommendation(text);
        setView('recommendation');
        return;
      }
    }
    // Fallback — shouldn't happen with complete data
    setRecommendation('No matching recommendation found for this combination of criteria. Please verify selections.');
    setView('recommendation');
  }, [selectedOrgan, answers, matchConditions]);

  const copyToClipboard = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(recommendation);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for older browsers
      const textarea = document.createElement('textarea');
      textarea.value = recommendation;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [recommendation]);

  // Check if all required visible steps have answers
  const visibleSteps = getFilteredVisibleSteps();
  const allAnswered = visibleSteps.length > 0 && visibleSteps.every(step => answers[step.id] !== undefined);

  // ─── MENU VIEW ────────────────────────────────
  if (view === 'menu') {
    return (
      <div className="min-h-screen bg-gray-950 text-white">
        <div className="max-w-4xl mx-auto px-6 py-12">
          <h1 className="text-4xl font-bold text-center mb-2 tracking-tight">Incidentally</h1>
          <p className="text-gray-400 text-center mb-10 text-sm">
            ACR Incidental Findings — Pick-List Recommendation Generator
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {guidelines.map(organ => (
              <button
                key={organ.id}
                onClick={() => selectOrgan(organ)}
                className="bg-gray-800 hover:bg-gray-700 border border-gray-700 hover:border-gray-500 rounded-lg px-4 py-4 text-center transition-colors duration-150"
              >
                <span className="text-sm font-medium">{organ.name}</span>
              </button>
            ))}
          </div>
          <p className="text-gray-600 text-center mt-10 text-xs">
            Based on ACR Incidental Findings Committee White Papers. For clinical decision support only.
          </p>
        </div>
      </div>
    );
  }

  // ─── CRITERIA VIEW ────────────────────────────
  if (view === 'criteria' && selectedOrgan) {
    return (
      <div className="min-h-screen bg-gray-950 text-white">
        <div className="max-w-2xl mx-auto px-6 py-12">
          <div className="flex items-center justify-between mb-8">
            <button
              onClick={goToMenu}
              className="text-gray-400 hover:text-white text-sm transition-colors"
            >
              &larr; Back
            </button>
            <h2 className="text-xl font-semibold">{selectedOrgan.name}</h2>
            <div className="w-12" /> {/* Spacer for centering */}
          </div>

          <div className="space-y-6">
            {visibleSteps.map((step, index) => (
              <div key={step.id} className="bg-gray-900 border border-gray-800 rounded-lg p-5">
                <p className="text-sm text-gray-300 mb-3">
                  <span className="text-gray-500 mr-2">{index + 1}.</span>
                  {step.question}
                </p>
                <div className="flex flex-wrap gap-2">
                  {step.options.map(option => {
                    const isSelected = answers[step.id] === option.value;
                    return (
                      <button
                        key={option.value}
                        onClick={() => handleAnswer(step.id, option.value)}
                        className={`text-sm px-3 py-2 rounded-md border transition-colors duration-150 ${
                          isSelected
                            ? 'bg-blue-600 border-blue-500 text-white'
                            : 'bg-gray-800 border-gray-700 text-gray-300 hover:border-gray-500 hover:text-white'
                        }`}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {allAnswered && (
            <div className="mt-8 text-center">
              <button
                onClick={findRecommendation}
                className="bg-blue-600 hover:bg-blue-500 text-white font-medium px-8 py-3 rounded-lg transition-colors duration-150"
              >
                Get Recommendation
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ─── RECOMMENDATION VIEW ──────────────────────
  if (view === 'recommendation') {
    return (
      <div className="min-h-screen bg-gray-950 text-white">
        <div className="max-w-2xl mx-auto px-6 py-12">
          <h2 className="text-xl font-semibold mb-6 text-center">Recommendation</h2>
          <div className="bg-gray-900 border border-gray-800 rounded-lg p-6 mb-8">
            <p className="text-gray-200 leading-relaxed text-sm">{recommendation}</p>
          </div>
          <div className="flex justify-center gap-4">
            <button
              onClick={copyToClipboard}
              className={`font-medium px-6 py-3 rounded-lg transition-colors duration-150 ${
                copied
                  ? 'bg-green-600 text-white'
                  : 'bg-blue-600 hover:bg-blue-500 text-white'
              }`}
            >
              {copied ? 'Copied!' : 'Copy to Clipboard'}
            </button>
            <button
              onClick={goToMenu}
              className="bg-gray-800 hover:bg-gray-700 border border-gray-700 text-white font-medium px-6 py-3 rounded-lg transition-colors duration-150"
            >
              Go Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}

export default App;

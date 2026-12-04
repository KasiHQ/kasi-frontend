import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, Circle, ArrowRight, GearSix as Settings } from '@phosphor-icons/react';
import { onboardingAPI } from '../../../api/onboarding';

const OnboardingStatusWidget = () => {
  const navigate = useNavigate();
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);

  const steps = [
    {
      id: 'paystack_connected',
      title: 'Paystack Account',
      description: 'Payment processing',
      required: true
    },
    {
      id: 'whatsapp_connected',
      title: 'WhatsApp Business',
      description: 'Customer messaging',
      required: true
    },
    {
      id: 'instagram_connected',
      title: 'Instagram',
      description: 'Social media DMs',
      required: false
    },
    {
      id: 'store_address_added',
      title: 'Store Location',
      description: 'Physical address',
      required: false
    }
  ];

  useEffect(() => {
    fetchOnboardingStatus();
  }, []);

  const fetchOnboardingStatus = async () => {
    try {
      const response = await onboardingAPI.getStatus();
      setProgress(response.data);
    } catch (error) {
      console.error('Failed to fetch onboarding status:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-3xl border border-[#E4E8DF] shadow-[0_1px_2px_rgba(11,15,12,0.03)] p-6">
        <div className="animate-pulse">
          <div className="h-4 bg-[#ECEFE8] rounded-full w-1/3 mb-4"></div>
          <div className="space-y-3">
            <div className="h-3 bg-[#ECEFE8] rounded-full"></div>
            <div className="h-3 bg-[#ECEFE8] rounded-full w-5/6"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!progress) {
    return null;
  }

  const completedSteps = steps.filter(step => progress[step.id]).length;
  const requiredSteps = steps.filter(step => step.required);
  const completedRequiredSteps = requiredSteps.filter(step => progress[step.id]).length;
  const isOnboardingComplete = progress.completed;

  return (
    <div className="bg-white rounded-3xl border border-[#E4E8DF] shadow-[0_1px_2px_rgba(11,15,12,0.03)]">
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display text-lg font-semibold text-[#0B0F0C] tracking-[-0.02em]">
            Setup Progress
          </h3>
          <button
            onClick={() => navigate('/onboarding')}
            className="text-[#1A7A4A] hover:text-[#0F5533] text-xs font-semibold flex items-center bg-[#ECEFE8] hover:bg-[#E0E5DA] px-3 py-1.5 rounded-full transition-colors cursor-pointer"
          >
            <Settings className="w-3.5 h-3.5 mr-1.5" />
            Manage
          </button>
        </div>

        {isOnboardingComplete ? (
          <div className="text-center py-4">
            <CheckCircle className="w-12 h-12 text-[#1A7A4A] mx-auto mb-2" />
            <p className="text-[#0B0F0C] font-semibold">Setup Complete!</p>
            <p className="text-sm text-[#4E5851]">Your Kasi AI is ready to go</p>
          </div>
        ) : (
          <>
            {/* Progress Bar */}
            <div className="mb-4">
              <div className="flex justify-between text-xs font-medium text-[#4E5851] mb-1.5">
                <span>Progress</span>
                <span className="tabular-nums font-semibold text-[#0B0F0C]">{completedSteps}/{steps.length} steps</span>
              </div>
              <div className="w-full bg-[#ECEFE8] rounded-full h-2">
                <div
                  className="bg-[#1A7A4A] h-2 rounded-full transition-all duration-300"
                  style={{ width: `${(completedSteps / steps.length) * 100}%` }}
                ></div>
              </div>
            </div>

            {/* Required Steps Status */}
            <div className="mb-4">
              <p className="text-xs text-[#4E5851] mb-2">
                Required steps: <span className="font-semibold text-[#0B0F0C]">{completedRequiredSteps}/{requiredSteps.length}</span>
              </p>
              
              {completedRequiredSteps < requiredSteps.length && (
                <div className="bg-[#E6F89C]/55 border border-[#D4E68A] rounded-2xl p-3">
                  <p className="text-[#0B0F0C] text-xs font-medium">
                    Complete required steps to activate your Kasi AI
                  </p>
                </div>
              )}
            </div>

            {/* Steps List */}
            <div className="space-y-2.5">
              {steps.map((step) => (
                <div key={step.id} className="flex items-center space-x-3">
                  {progress[step.id] ? (
                    <CheckCircle className="w-5 h-5 text-[#1A7A4A] flex-shrink-0" />
                  ) : (
                    <Circle className="w-5 h-5 text-[#9AA59D] flex-shrink-0" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium ${
                      progress[step.id] ? 'text-[#0B0F0C]' : 'text-[#4E5851]'
                    }`}>
                      {step.title}
                      {step.required && (
                        <span className="text-red-500 ml-1">*</span>
                      )}
                    </p>
                    <p className="text-xs text-[#6B756D]">{step.description}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Action Button */}
            <div className="mt-5 pt-4 border-t border-[#E4E8DF]">
              <button
                onClick={() => navigate('/onboarding')}
                className="w-full flex items-center justify-center px-5 py-2.5 bg-[#0B0F0C] text-white text-xs font-semibold rounded-full hover:bg-[#1E241F] transition-colors cursor-pointer"
              >
                Continue Setup
                <ArrowRight className="w-4 h-4 ml-2" />
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default OnboardingStatusWidget;
import React, { useState, useEffect, useRef } from 'react';
import {
  CircleNotch as Loader2,
  CaretDown as ChevronDown,
  CaretUp as ChevronUp,
  Warning as AlertTriangle,
} from '@phosphor-icons/react';
import { SiWhatsapp, SiTelegram, SiInstagram, SiMessenger } from 'react-icons/si';
import { PiArrowSquareOut } from 'react-icons/pi';
import api from '../../../api/axios';
import { useToast } from '../../../context/ToastContext';
import useNetwork from '../../../hooks/useNetwork';
import {
  META_APP_ID,
  META_GRAPH_VERSION,
  META_WHATSAPP_CONFIG_ID,
  META_INSTAGRAM_CONFIG_ID,
  META_HOSTED_ONBOARD_URL,
} from '../../../config';
import { conversationAPI } from '../../../api/conversations';
import { AppSectionLabel, AppCard, PillButton, AppBadge } from '../../../components/ui/AppUI';

const IntegrationsTab = ({ focusedPlatform = null }) => {
  const { addToast } = useToast();
  const isOnline = useNetwork();

  // Telegram state
  const [telegramStatus, setTelegramStatus] = useState({ connected: false, bot: null });
  const [botToken, setBotToken] = useState('');
  const [connecting, setConnecting] = useState(false);
  const [loadingStatus, setLoadingStatus] = useState(true);

  // WhatsApp state
  const [waPhoneNumber, setWaPhoneNumber] = useState('');
  const [pairingCode, setPairingCode] = useState('');
  const [connectingWA, setConnectingWA] = useState(false);
  const [connectingMetaWA, setConnectingMetaWA] = useState(false);
  const [disconnectingWA, setDisconnectingWA] = useState(false);
  const [waStatus, setWaStatus] = useState({
    connected: false,
    status: 'disconnected',
    platform: null,
    instanceName: '',
    displayPhoneNumber: '',
    verifiedName: '',
    platformType: '',
  });
  const [loadingWA, setLoadingWA] = useState(true);
  const [showDisconnectConfirm, setShowDisconnectConfirm] = useState(false);
  const [showLegacyWA, setShowLegacyWA] = useState(false);

  // Instagram state
  const [connectingIG, setConnectingIG] = useState(false);
  const [disconnectingIG, setDisconnectingIG] = useState(false);
  const [igStatus, setIgStatus] = useState({ connected: false, status: 'disconnected', pageId: '' });
  const [loadingIG, setLoadingIG] = useState(true);

  // Facebook state
  const [connectingFB, setConnectingFB] = useState(false);
  const [disconnectingFB, setDisconnectingFB] = useState(false);
  const [fbStatus, setFbStatus] = useState({ connected: false, status: 'disconnected', pageId: '' });
  const [loadingFB, setLoadingFB] = useState(true);

  // Global Kasi status state
  const [isAutomated, setIsAutomated] = useState(true);

  const pairingCodeRef = useRef(pairingCode);
  pairingCodeRef.current = pairingCode;
  const sessionDataRef = useRef({ phone_number_id: null, waba_id: null, event: null, is_coexistence: false });

  useEffect(() => {
    const handleMetaMessage = (event) => {
      if (typeof event.origin === 'string' && !event.origin.includes('facebook.com')) return;
      try {
        const data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
        if (data && data.type === 'WA_EMBEDDED_SIGNUP') {
          if (
            data.event === 'FINISH' ||
            data.event === 'FINISH_WHATSAPP_BUSINESS_APP_ONBOARDING' ||
            data.event === 'FINISH_ONLY_WABA'
          ) {
            const { phone_number_id, waba_id } = data.data || {};
            sessionDataRef.current = {
              phone_number_id,
              waba_id,
              event: data.event,
              is_coexistence: data.event === 'FINISH_WHATSAPP_BUSINESS_APP_ONBOARDING',
            };
          }
        }
      } catch {}
    };
    window.addEventListener('message', handleMetaMessage);
    return () => window.removeEventListener('message', handleMetaMessage);
  }, []);

  useEffect(() => {
    fetchTelegramStatus();
    fetchWhatsAppStatus();
    fetchInstagramStatus();
    fetchFacebookStatus();
    fetchGlobalGatekeeperStatus();

    const interval = setInterval(() => {
      if (!waStatus.connected) {
        fetchWhatsAppStatus();
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [waStatus.connected]);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get('code');
    const state = urlParams.get('state');

    if (code && (state === 'instagram' || state === 'facebook' || state === 'whatsapp_meta')) {
      window.history.replaceState({}, document.title, window.location.pathname);
      completeOAuthConnection(code, state);
    }
  }, []);

  const fetchTelegramStatus = async () => {
    try {
      if (!isOnline) {
        setLoadingStatus(false);
        return;
      }
      const res = await api.get('/api/telegram/status');
      setTelegramStatus(res.data);
    } catch {
    } finally {
      setLoadingStatus(false);
    }
  };

  const fetchWhatsAppStatus = async () => {
    try {
      const res = await api.get('/api/whatsapp/status');
      const integrations = res.data.integrations || [];
      const metaIntegration = integrations.find((int) => int.platform === 'whatsapp_meta');
      const evoIntegration = integrations.find((int) => int.platform === 'whatsapp');

      const isMetaConnected =
        metaIntegration?.connection_status === 'connected' && !!metaIntegration?.instance_name;
      const isConnected = Boolean(res.data.connected || isMetaConnected);

      setWaStatus({
        connected: isConnected,
        status: isConnected ? 'connected' : res.data.status || 'disconnected',
        instanceName: isConnected ? res.data.instance_name || metaIntegration?.instance_name || '' : '',
        platform: isConnected
          ? res.data.platform || (metaIntegration ? 'whatsapp_meta' : evoIntegration ? 'whatsapp' : null)
          : null,
        displayPhoneNumber: isConnected ? res.data.display_phone_number || '' : '',
        verifiedName: isConnected ? res.data.verified_name || '' : '',
        platformType: isConnected ? res.data.platform_type || '' : '',
      });
      if (isConnected && pairingCodeRef.current) {
        setPairingCode('');
        addToast('WhatsApp connected successfully!', 'success');
      }
    } catch {
    } finally {
      setLoadingWA(false);
    }
  };

  const fetchInstagramStatus = async () => {
    try {
      if (!isOnline) {
        setLoadingIG(false);
        return;
      }
      const res = await api.get('/api/whatsapp/status');
      const integrations = res.data.integrations || [];
      const instagramIntegration = integrations.find((int) => int.platform === 'instagram');
      setIgStatus({
        connected:
          instagramIntegration?.connection_status === 'connected' && Boolean(instagramIntegration?.instance_name),
        status: instagramIntegration?.connection_status || 'disconnected',
        pageId: instagramIntegration?.instance_name || '',
      });
    } catch {
      setIgStatus({ connected: false, status: 'disconnected', pageId: '' });
    } finally {
      setLoadingIG(false);
    }
  };

  const fetchFacebookStatus = async () => {
    try {
      if (!isOnline) {
        setLoadingFB(false);
        return;
      }
      const res = await api.get('/api/whatsapp/status');
      const integrations = res.data.integrations || [];
      const facebookIntegration = integrations.find((int) => int.platform === 'facebook');
      setFbStatus({
        connected:
          facebookIntegration?.connection_status === 'connected' && Boolean(facebookIntegration?.instance_name),
        status: facebookIntegration?.connection_status || 'disconnected',
        pageId: facebookIntegration?.instance_name || '',
      });
    } catch {
      setFbStatus({ connected: false, status: 'disconnected', pageId: '' });
    } finally {
      setLoadingFB(false);
    }
  };

  const fetchGlobalGatekeeperStatus = async () => {
    try {
      const res = await conversationAPI.getGlobalGatekeeperStatus();
      setIsAutomated(res.is_automated);
    } catch (err) {
      console.error('Failed to fetch global gatekeeper status:', err);
    }
  };

  const handleToggleAutomated = async () => {
    try {
      const nextVal = !isAutomated;
      setIsAutomated(nextVal);
      await conversationAPI.toggleGlobalGatekeeper(nextVal);
      addToast(nextVal ? 'Kasi AI is running!' : 'Kasi AI is paused!', 'success');
    } catch (err) {
      console.error('Failed to toggle global gatekeeper:', err);
      addToast('Failed to toggle automation state', 'error');
      setIsAutomated(isAutomated);
    }
  };

  const connectTelegram = async () => {
    if (!botToken.trim()) {
      addToast('Please enter your bot token', 'error');
      return;
    }
    setConnecting(true);
    try {
      const res = await api.post('/api/telegram/connect', { bot_token: botToken.trim() });
      setTelegramStatus({ connected: true, bot: res.data.bot });
      setBotToken('');
      addToast('Telegram bot connected!', 'success');
    } catch (err) {
      addToast(err.response?.data?.error || 'Failed to connect', 'error');
    } finally {
      setConnecting(false);
    }
  };

  const disconnectTelegram = async () => {
    if (!confirm('Disconnect your Telegram bot?')) return;
    try {
      await api.delete('/api/telegram/disconnect');
      setTelegramStatus({ connected: false, bot: null });
      addToast('Bot disconnected', 'success');
    } catch {
      addToast('Failed to disconnect', 'error');
    }
  };

  const connectWhatsApp = async () => {
    if (!waPhoneNumber.trim()) {
      addToast('Please enter your phone number', 'error');
      return;
    }
    const cleanNumber = waPhoneNumber.replace(/\D/g, '');
    setConnectingWA(true);
    setPairingCode('');
    try {
      const res = await api.post('/api/whatsapp/connect', { phone_number: cleanNumber }, { timeout: 45000 });
      if (res.data.pairing_code) {
        setPairingCode(res.data.pairing_code);
        addToast('Pairing code generated!', 'success');
      }
    } catch (err) {
      addToast(err.response?.data?.error || 'Failed to generate code', 'error');
    } finally {
      setConnectingWA(false);
    }
  };

  const disconnectWhatsApp = async () => {
    setDisconnectingWA(true);
    setShowDisconnectConfirm(false);
    try {
      await api.post('/api/whatsapp/disconnect', { platform: 'whatsapp' });
      setWaStatus({
        connected: false,
        status: 'disconnected',
        instanceName: '',
        platform: null,
        displayPhoneNumber: '',
        verifiedName: '',
        platformType: '',
      });
      setPairingCode('');
      setWaPhoneNumber('');
      addToast('WhatsApp disconnected successfully.', 'success');
      await fetchWhatsAppStatus();
    } catch (err) {
      addToast(err.response?.data?.error || 'Failed to disconnect', 'error');
    } finally {
      setDisconnectingWA(false);
    }
  };

  const handleFacebookAuth = (platform) => {
    const clientId = META_APP_ID;
    const redirectUri = window.location.origin + '/settings';

    if (platform === 'instagram' && META_INSTAGRAM_CONFIG_ID) {
      const authUrl = `https://www.facebook.com/${META_GRAPH_VERSION}/dialog/oauth?client_id=${clientId}&redirect_uri=${encodeURIComponent(
        redirectUri
      )}&config_id=${encodeURIComponent(
        META_INSTAGRAM_CONFIG_ID
      )}&response_type=code&override_default_response_type=true&state=${platform}`;
      window.location.href = authUrl;
      return;
    }

    const scope =
      platform === 'instagram'
        ? 'instagram_basic,instagram_manage_messages,pages_show_list,pages_manage_metadata'
        : 'pages_show_list,pages_messaging,pages_manage_metadata,pages_read_engagement';
    const authUrl = `https://www.facebook.com/${META_GRAPH_VERSION}/dialog/oauth?client_id=${clientId}&redirect_uri=${encodeURIComponent(
      redirectUri
    )}&scope=${encodeURIComponent(scope)}&response_type=code&state=${platform}`;
    window.location.href = authUrl;
  };

  const connectInstagram = () => handleFacebookAuth('instagram');

  const disconnectInstagram = async () => {
    if (!confirm('Disconnect Instagram?')) return;
    setDisconnectingIG(true);
    try {
      await api.delete('/api/meta/disconnect', { data: { platform: 'instagram' } });
      setIgStatus({ connected: false, status: 'disconnected', pageId: '' });
      addToast('Instagram disconnected successfully', 'success');
    } catch (err) {
      addToast(err.response?.data?.error || 'Failed to disconnect', 'error');
    } finally {
      setDisconnectingIG(false);
    }
  };

  const connectFacebook = () => handleFacebookAuth('facebook');

  const disconnectFacebook = async () => {
    if (!confirm('Disconnect Facebook Messenger?')) return;
    setDisconnectingFB(true);
    try {
      await api.delete('/api/meta/disconnect', { data: { platform: 'facebook' } });
      setFbStatus({ connected: false, status: 'disconnected', pageId: '' });
      addToast('Facebook Messenger disconnected successfully', 'success');
    } catch (err) {
      addToast(err.response?.data?.error || 'Failed to disconnect', 'error');
    } finally {
      setDisconnectingFB(false);
    }
  };

  const loadFacebookSDK = () => {
    return new Promise((resolve) => {
      if (window.FB) return resolve(window.FB);
      window.fbAsyncInit = function () {
        window.FB.init({
          appId: META_APP_ID,
          autoLogAppEvents: true,
          xfbml: true,
          version: META_GRAPH_VERSION,
        });
        resolve(window.FB);
      };
      if (!document.getElementById('facebook-jssdk')) {
        const js = document.createElement('script');
        js.id = 'facebook-jssdk';
        js.src = 'https://connect.facebook.net/en_US/sdk.js';
        js.async = true;
        js.defer = true;
        document.body.appendChild(js);
      }
    });
  };

  const connectMetaWhatsApp = async () => {
    setConnectingMetaWA(true);
    sessionDataRef.current = { phone_number_id: null, waba_id: null, event: null, is_coexistence: false };
    try {
      const FB = await loadFacebookSDK();
      FB.login(
        (response) => {
          if (response.authResponse && response.authResponse.code) {
            const code = response.authResponse.code;
            const { phone_number_id, waba_id, event, is_coexistence } = sessionDataRef.current || {};
            completeOAuthConnection(code, 'whatsapp_meta', { phone_number_id, waba_id, event, is_coexistence });
          } else {
            setConnectingMetaWA(false);
          }
        },
        {
          config_id: META_WHATSAPP_CONFIG_ID,
          response_type: 'code',
          override_default_response_type: true,
          extras: {
            setup: {},
            featureType: 'whatsapp_business_app_onboarding',
            sessionInfoVersion: '3',
          },
        }
      );
    } catch (err) {
      console.error('Failed to launch Meta Embedded Signup popup:', err);
      setConnectingMetaWA(false);
      window.open(META_HOSTED_ONBOARD_URL, '_blank');
    }
  };

  const completeOAuthConnection = async (code, platform, extraData = {}) => {
    if (platform === 'instagram') setConnectingIG(true);
    else if (platform === 'facebook') setConnectingFB(true);
    else if (platform === 'whatsapp_meta') setConnectingMetaWA(true);

    try {
      const redirectUri = window.location.origin + '/settings';
      if (platform === 'whatsapp_meta') {
        await api.post('/api/meta/whatsapp/oauth/callback', {
          code,
          phone_number_id: extraData?.phone_number_id,
          waba_id: extraData?.waba_id,
          event: extraData?.event,
          is_coexistence: Boolean(extraData?.is_coexistence),
          redirect_uri: redirectUri,
        });
        addToast(
          extraData?.is_coexistence
            ? 'WhatsApp Business App connected in Coexistence mode!'
            : 'WhatsApp connected successfully via Meta Cloud API!',
          'success'
        );
        fetchWhatsAppStatus();
      } else {
        await api.post('/api/meta/oauth/callback', {
          code,
          platform,
          redirect_uri: redirectUri,
        });
        addToast(
          `${platform === 'instagram' ? 'Instagram' : 'Facebook Messenger'} connected successfully!`,
          'success'
        );
        if (platform === 'instagram') fetchInstagramStatus();
        else fetchFacebookStatus();
      }
    } catch (err) {
      addToast(err.response?.data?.error || 'Failed to complete connection', 'error');
    } finally {
      setConnectingIG(false);
      setConnectingFB(false);
      setConnectingMetaWA(false);
    }
  };

  const formatCode = (code) => {
    if (!code) return ['', ''];
    const clean = code.replace(/[-\s]/g, '');
    return [clean.slice(0, 4), clean.slice(4, 8)];
  };

  const [codeA, codeB] = formatCode(pairingCode);

  const renderWhatsApp = () => (
    <AppCard className="flex flex-col justify-between">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <SiWhatsapp size={18} className="text-[#25D366] shrink-0" />
            <h3 className="font-display text-base font-semibold text-[var(--text)] tracking-[-0.02em]">
              WhatsApp Business
            </h3>
          </div>
          <AppBadge tone="mint">Official Meta Cloud</AppBadge>
        </div>
        <p className="text-xs text-[var(--text-muted)] mt-2 leading-relaxed">
          Link your WhatsApp Business number for 24/7 AI sales, catalog discovery, payment verification, and instant
          invoices.
        </p>
      </div>

      <div className="mt-5">
        {loadingWA ? (
          <div className="flex items-center gap-2 text-[var(--text-muted)] text-xs py-4 justify-center">
            <Loader2 size={15} className="animate-spin text-[var(--primary)]" /> Checking connection status...
          </div>
        ) : waStatus.connected ? (
          <div className="space-y-3.5">
            <div className="bg-[var(--surface-subtle)] border border-[var(--border)] rounded-lg p-3.5 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="font-semibold text-[var(--text)] text-xs truncate">
                  {waStatus.verifiedName ? `${waStatus.verifiedName} — WhatsApp is live` : 'WhatsApp is live'}
                </p>
                <p className="text-[11px] font-mono text-[var(--text-muted)] mt-0.5 truncate">
                  {waStatus.displayPhoneNumber ? `${waStatus.displayPhoneNumber} · ` : ''}
                  {waStatus.platform === 'whatsapp_meta' ? 'Official Meta Cloud API' : 'Evolution Engine'}
                  {waStatus.instanceName && ` · ID: ${waStatus.instanceName}`}
                </p>
              </div>
              <AppBadge tone="success" dot>
                Connected
              </AppBadge>
            </div>

            <PillButton variant="dangerSoft" size="sm" onClick={() => setShowDisconnectConfirm(true)}>
              Disconnect WhatsApp
            </PillButton>

            {showDisconnectConfirm && (
              <div className="bg-[var(--badge-danger-bg)] border border-[var(--badge-danger-dot)]/30 rounded-lg p-3.5 space-y-2.5">
                <p className="text-xs font-semibold text-[var(--badge-danger-text)]">
                  Are you sure you want to disconnect WhatsApp?
                </p>
                <div className="flex gap-2">
                  <PillButton
                    variant="danger"
                    size="xs"
                    onClick={disconnectWhatsApp}
                    disabled={disconnectingWA}
                  >
                    {disconnectingWA ? 'Disconnecting...' : 'Yes, Disconnect'}
                  </PillButton>
                  <PillButton variant="outline" size="xs" onClick={() => setShowDisconnectConfirm(false)}>
                    Cancel
                  </PillButton>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-3.5">
            <div className="p-4 rounded-lg bg-[var(--surface-subtle)] border border-[var(--border)] space-y-3">
              <AppSectionLabel className="block text-[var(--primary)]">
                Recommended · Official Cloud API
              </AppSectionLabel>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                Connect your existing WhatsApp Business App number and keep using it on your phone (Coexistence), or
                register a dedicated Cloud API number.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <PillButton variant="primary" onClick={connectMetaWhatsApp} disabled={connectingMetaWA}>
                  <SiWhatsapp size={14} />
                  {connectingMetaWA ? 'Connecting with Meta...' : 'Connect WhatsApp with Meta'}
                </PillButton>
                <a
                  href={META_HOSTED_ONBOARD_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-[var(--text-muted)] hover:text-[var(--text)] inline-flex items-center gap-1 transition-colors"
                >
                  <span>Onboard via Meta direct portal</span>
                  <PiArrowSquareOut size={13} />
                </a>
              </div>
            </div>

            <div className="pt-2 border-t border-[var(--border)]">
              <button
                onClick={() => setShowLegacyWA(!showLegacyWA)}
                className="flex items-center justify-between w-full text-left py-1 text-xs text-[var(--text-muted)] hover:text-[var(--text)] transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-1.5 font-medium">
                  <AlertTriangle size={13} className="text-[var(--badge-warning-dot)]" />
                  Alternative: Quick Sandbox Test Mode (Pairing Code)
                </span>
                {showLegacyWA ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              </button>

              {showLegacyWA && (
                <div className="mt-3 p-4 bg-[var(--surface-subtle)] rounded-xl border border-[var(--border)] space-y-3">
                  <p className="text-xs text-[var(--text-muted)]">
                    Use this option only to quickly test Kasi on a spare phone number before completing Meta Business
                    verification.
                  </p>

                  {pairingCode ? (
                    <div className="text-center space-y-3 py-2">
                      <p className="text-xs text-[var(--text-muted)]">
                        Enter this pairing code in WhatsApp &gt; Linked Devices:
                      </p>
                      <div className="flex items-center justify-center gap-2">
                        <div className="bg-[var(--card)] border border-[var(--border)] rounded-lg px-4 py-2 text-lg font-mono font-bold tracking-widest text-[var(--text)]">
                          {codeA}
                        </div>
                        <span className="text-[var(--text-muted)] font-bold">—</span>
                        <div className="bg-[var(--card)] border border-[var(--border)] rounded-lg px-4 py-2 text-lg font-mono font-bold tracking-widest text-[var(--text)]">
                          {codeB}
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          setPairingCode('');
                          setWaPhoneNumber('');
                        }}
                        className="text-xs text-[var(--primary)] font-semibold hover:underline cursor-pointer"
                      >
                        Start over with different number
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="tel"
                        value={waPhoneNumber}
                        onChange={(e) => setWaPhoneNumber(e.target.value)}
                        placeholder="Phone number (e.g. 2348031234567)"
                        className="flex-1 h-9 px-3 border border-[var(--border)] bg-[var(--card)] rounded-lg text-xs text-[var(--text)] placeholder-[var(--text-muted)] outline-none focus:border-[var(--primary)]"
                      />
                      <PillButton
                        variant="dark"
                        size="sm"
                        onClick={connectWhatsApp}
                        disabled={connectingWA || !waPhoneNumber.trim()}
                      >
                        {connectingWA ? 'Generating...' : 'Get Pairing Code'}
                      </PillButton>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </AppCard>
  );

  const renderTelegram = () => (
    <AppCard className="flex flex-col justify-between">
      <div>
        <div className="flex items-center gap-2.5">
          <SiTelegram size={18} className="text-[#229ED9] shrink-0" />
          <h3 className="font-display text-base font-semibold text-[var(--text)] tracking-[-0.02em]">Telegram</h3>
        </div>
        <p className="text-xs text-[var(--text-muted)] mt-2 leading-relaxed">
          Respond to customer inquiries and orders automatically via your dedicated Telegram bot.
        </p>
      </div>

      <div className="mt-5">
        {loadingStatus ? (
          <div className="flex items-center gap-2 text-[var(--text-muted)] text-xs py-4 justify-center">
            <Loader2 size={15} className="animate-spin text-[var(--primary)]" /> Checking status...
          </div>
        ) : telegramStatus.connected ? (
          <div className="space-y-3.5">
            <div className="bg-[var(--surface-subtle)] border border-[var(--border)] rounded-lg p-3.5 flex items-center justify-between gap-3">
              <div>
                <p className="font-semibold text-[var(--text)] text-xs">
                  @{telegramStatus.bot?.bot_username} is active
                </p>
                <p className="text-[11px] text-[var(--text-muted)] mt-0.5">Telegram Bot API linked</p>
              </div>
              <AppBadge tone="success" dot>
                Active
              </AppBadge>
            </div>
            <PillButton variant="dangerSoft" size="sm" onClick={disconnectTelegram}>
              Disconnect Bot
            </PillButton>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={botToken}
              onChange={(e) => setBotToken(e.target.value)}
              placeholder="Enter Bot Token from @BotFather"
              className="flex-1 h-9 px-3 border border-[var(--border)] bg-[var(--surface-subtle)] focus:bg-[var(--card)] rounded-lg text-xs text-[var(--text)] placeholder-[var(--text-muted)] outline-none focus:border-[var(--primary)] transition-colors"
            />
            <PillButton variant="dark" size="sm" onClick={connectTelegram} disabled={connecting || !botToken.trim()}>
              {connecting ? 'Verifying...' : 'Connect'}
            </PillButton>
          </div>
        )}
      </div>
    </AppCard>
  );

  const renderInstagram = () => (
    <AppCard className="flex flex-col justify-between">
      <div>
        <div className="flex items-center gap-2.5">
          <SiInstagram size={18} className="text-[#E1306C] shrink-0" />
          <h3 className="font-display text-base font-semibold text-[var(--text)] tracking-[-0.02em]">Instagram</h3>
        </div>
        <p className="text-xs text-[var(--text-muted)] mt-2 leading-relaxed">
          Connect your Instagram Business account to automate DMs, product inquiries, and checkouts.
        </p>
      </div>

      <div className="mt-5">
        {loadingIG ? (
          <div className="flex items-center gap-2 text-[var(--text-muted)] text-xs py-4 justify-center">
            <Loader2 size={15} className="animate-spin text-[var(--primary)]" /> Checking status...
          </div>
        ) : igStatus.connected ? (
          <div className="space-y-3.5">
            <div className="bg-[var(--surface-subtle)] border border-[var(--border)] rounded-lg p-3.5 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="font-semibold text-[var(--text)] text-xs">Instagram is active</p>
                {igStatus.pageId && (
                  <p className="text-[11px] font-mono text-[var(--text-muted)] mt-0.5 truncate">
                    Account ID: {igStatus.pageId}
                  </p>
                )}
              </div>
              <AppBadge tone="success" dot>
                Connected
              </AppBadge>
            </div>
            <PillButton variant="dangerSoft" size="sm" onClick={disconnectInstagram} disabled={disconnectingIG}>
              {disconnectingIG ? 'Disconnecting...' : 'Disconnect Instagram'}
            </PillButton>
          </div>
        ) : (
          <div>
            {connectingIG ? (
              <div className="flex items-center gap-2 text-[var(--text-muted)] text-xs py-3 justify-center font-medium">
                <Loader2 size={15} className="animate-spin text-[var(--primary)]" /> Authenticating with Meta...
              </div>
            ) : (
              <PillButton variant="dark" onClick={connectInstagram}>
                <SiInstagram size={14} />
                <span>Connect Instagram</span>
              </PillButton>
            )}
          </div>
        )}
      </div>
    </AppCard>
  );

  const renderFacebook = () => (
    <AppCard className="flex flex-col justify-between">
      <div>
        <div className="flex items-center gap-2.5">
          <SiMessenger size={18} className="text-[#0084FF] shrink-0" />
          <h3 className="font-display text-base font-semibold text-[var(--text)] tracking-[-0.02em]">
            Facebook Messenger
          </h3>
        </div>
        <p className="text-xs text-[var(--text-muted)] mt-2 leading-relaxed">
          Connect your Facebook Business Page to handle customer messages directly from Messenger.
        </p>
      </div>

      <div className="mt-5">
        {loadingFB ? (
          <div className="flex items-center gap-2 text-[var(--text-muted)] text-xs py-4 justify-center">
            <Loader2 size={15} className="animate-spin text-[var(--primary)]" /> Checking status...
          </div>
        ) : fbStatus.connected ? (
          <div className="space-y-3.5">
            <div className="bg-[var(--surface-subtle)] border border-[var(--border)] rounded-lg p-3.5 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="font-semibold text-[var(--text)] text-xs">Facebook Messenger is active</p>
                {fbStatus.pageId && (
                  <p className="text-[11px] font-mono text-[var(--text-muted)] mt-0.5 truncate">
                    Page ID: {fbStatus.pageId}
                  </p>
                )}
              </div>
              <AppBadge tone="success" dot>
                Connected
              </AppBadge>
            </div>
            <PillButton variant="dangerSoft" size="sm" onClick={disconnectFacebook} disabled={disconnectingFB}>
              {disconnectingFB ? 'Disconnecting...' : 'Disconnect Facebook'}
            </PillButton>
          </div>
        ) : (
          <div>
            {connectingFB ? (
              <div className="flex items-center gap-2 text-[var(--text-muted)] text-xs py-3 justify-center font-medium">
                <Loader2 size={15} className="animate-spin text-[var(--primary)]" /> Authenticating connection...
              </div>
            ) : (
              <PillButton variant="dark" onClick={connectFacebook}>
                <SiMessenger size={14} />
                <span>Connect with Facebook</span>
              </PillButton>
            )}
          </div>
        )}
      </div>
    </AppCard>
  );

  if (focusedPlatform) {
    if (focusedPlatform === 'whatsapp') return renderWhatsApp();
    if (focusedPlatform === 'telegram') return renderTelegram();
    if (focusedPlatform === 'instagram') return renderInstagram();
    if (focusedPlatform === 'facebook') return renderFacebook();
  }

  return (
    <div className="space-y-5 pb-10">
      {/* Global Kasi AI status banner — flat card, no decorative Cpu icon box */}
      <AppCard className="py-4 px-5 flex items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-display text-sm font-semibold text-[var(--text)] tracking-[-0.01em]">
              Kasi AI Automation
            </h3>
            <AppBadge tone={isAutomated ? 'lime' : 'warning'} dot>
              {isAutomated ? 'Running' : 'Paused'}
            </AppBadge>
          </div>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            {isAutomated
              ? 'Kasi is actively handling customer conversations and orders across all channels.'
              : 'Kasi is currently paused. Customers will not receive automated responses.'}
          </p>
        </div>
        <button
          onClick={handleToggleAutomated}
          aria-label="Toggle Kasi AI Automation"
          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
            isAutomated ? 'bg-[var(--primary)]' : 'bg-[var(--surface-muted)]'
          }`}
        >
          <span
            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-xs ring-0 transition duration-200 ease-in-out ${
              isAutomated ? 'translate-x-5' : 'translate-x-0'
            }`}
          />
        </button>
      </AppCard>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {renderWhatsApp()}
        {renderTelegram()}
        {renderInstagram()}
        {renderFacebook()}
      </div>
    </div>
  );
};

export default IntegrationsTab;

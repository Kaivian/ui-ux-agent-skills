import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { OklchPrism3D } from '../scene/OklchPrism3D';
import { buildLabTokens, type TokenFormat } from '../utils/oklch';
import { Icon } from './Icons';
import { ClickSpark } from './reactbits/ClickSpark';

interface CraftLabSectionProps {
  isDark: boolean;
  reducedMotion: boolean;
}

interface InvoiceRow {
  id: string;
  amount: number;
  displayAmount: string;
  status: string;
}

const INITIAL_ROWS: InvoiceRow[] = [
  { id: 'INV-0072', amount: 1240, displayAmount: '1,240.00', status: 'Overdue 12d' },
  { id: 'INV-0084', amount: 680, displayAmount: '680.00', status: 'Overdue 5d' },
  { id: 'INV-0091', amount: 310, displayAmount: '310.00', status: 'Due today' },
];

const PALETTE_PRESETS = [
  { label: 'Cobalt Studio', brandHue: 225, neutralHue: 225, chroma: 0.16, swatch: '#3c68c4' },
  { label: 'Copper Atelier', brandHue: 38, neutralHue: 68, chroma: 0.15, swatch: '#b85a26' },
  { label: 'Botanical Sage', brandHue: 148, neutralHue: 120, chroma: 0.13, swatch: '#2e7d55' },
  { label: 'Obsidian Plum', brandHue: 300, neutralHue: 275, chroma: 0.16, swatch: '#7f44a8' },
];

const AI_STREAM_CHUNKS = [
  '1. Audited semantic token layer: all 32 Light & Dark pairs clear WCAG 2.2 AA (>= 4.5:1 text, >= 3:1 controls).\n',
  '2. Inspected focus path across the interactive Craft Lab: native <button type="button"> and <dialog> preserve keyboard order.\n',
  '3. Verified Vietnamese & RTL safety: line-height >= 1.55 protects stacked diacritics; <bdi> isolates mixed-direction IDs.\n',
  '4. Ready to apply token contrast hardening patch (waiting for your explicit approval below).',
];

type SpecimenTab = 'ai-ux' | 'i18n';
type SampleLocale = 'en' | 'vi' | 'ar';

const LOCALE_SAMPLES: Record<
  SampleLocale,
  {
    tag: string;
    dir: 'ltr' | 'rtl';
    intlCode: string;
    heading: string;
    body: string;
    primaryCta: string;
    secondaryCta: string;
    invoiceId: string;
    amount: number;
    currency: string;
    note: string;
  }
> = {
  en: {
    tag: 'English (Base)',
    dir: 'ltr',
    intlCode: 'en-US',
    heading: 'Save design token changes',
    body: 'Verify contrast before publishing semantic tokens for invoice',
    primaryCta: 'Save token changes',
    secondaryCta: 'Keep draft',
    invoiceId: 'INV-2048',
    amount: 1480.5,
    currency: 'USD',
    note: 'Baseline label length; buttons remain compact without fixed pixel widths.',
  },
  vi: {
    tag: 'Tieng Viet (+38% expansion)',
    dir: 'ltr',
    intlCode: 'vi-VN',
    heading: 'Lưu thay đổi hệ thống thiết kế',
    body: 'Kiểm tra độ tương phản trước khi xuất bản tệp cấu hình cho hóa đơn',
    primaryCta: 'Lưu thay đổi tệp cấu hình',
    secondaryCta: 'Giữ bản nháp hiện tại',
    invoiceId: 'INV-2048',
    amount: 1480.5,
    currency: 'USD',
    note: 'Tiếng Việt dấu xếp tầng (ệ, ữ, ậ) giữ khoảng dòng 1.55 không bị cắt nét.',
  },
  ar: {
    tag: 'Arabic (RTL + BiDi)',
    dir: 'rtl',
    intlCode: 'ar-EG',
    heading: 'حفظ تغييرات رموز التصميم',
    body: 'تحقق من التباين قبل نشر ملف الرموز للفاتورة',
    primaryCta: 'حفظ تغييرات الرموز',
    secondaryCta: 'الاحتفاظ بالمسودة',
    invoiceId: 'INV-2048',
    amount: 1480.5,
    currency: 'USD',
    note: 'تُعزل الرموز اللاتينية مثل <bdi>INV-2048</bdi> لمنع انعكاس الأرقام.',
  },
};

export function CraftLabSection({ isDark, reducedMotion }: CraftLabSectionProps) {
  const [dir, setDir] = useState<'ltr' | 'rtl'>('ltr');
  const [reduceMotionSim, setReduceMotionSim] = useState(false);

  const [saveState, setSaveState] = useState<'idle' | 'loading' | 'success'>('idle');
  const [saveStatus, setSaveStatus] = useState('');
  const saveTimerRef = useRef<number | undefined>(undefined);

  const [sortOrder, setSortOrder] = useState<'descending' | 'ascending'>('descending');
  const sortBtnRef = useRef<HTMLButtonElement>(null);

  const [brandHue, setBrandHue] = useState(225);
  const [neutralHue, setNeutralHue] = useState(225);
  const [chroma, setChroma] = useState(0.16);
  const [tokenFormat, setTokenFormat] = useState<TokenFormat>('css');
  const [copyTokenState, setCopyTokenState] = useState<'idle' | 'success' | 'error'>('idle');
  const [copyTokenStatus, setCopyTokenStatus] = useState('');

  // Live Skill Specimens state
  const [specimenTab, setSpecimenTab] = useState<SpecimenTab>('ai-ux');
  const [streamStatus, setStreamStatus] = useState<'idle' | 'streaming' | 'stopped' | 'complete'>('idle');
  const [streamText, setStreamText] = useState(
    'Click "Stream design audit" to watch milestone aria-live announcements, tool disclosure, and scroll sovereignty in action.',
  );
  const [streamMilestone, setStreamMilestone] = useState('');
  const [userScrolledUp, setUserScrolledUp] = useState(false);
  const [approvalState, setApprovalState] = useState<'pending' | 'approved' | 'kept'>('pending');
  const streamBoxRef = useRef<HTMLDivElement>(null);
  const streamTimerRef = useRef<number | undefined>(undefined);
  const chunkIndexRef = useRef(0);

  const [sampleLocale, setSampleLocale] = useState<SampleLocale>('vi');

  const tokens = useMemo(
    () => buildLabTokens(brandHue, neutralHue, chroma, tokenFormat, isDark),
    [brandHue, neutralHue, chroma, tokenFormat, isDark],
  );

  const sortedRows = useMemo(() => {
    const copy = [...INITIAL_ROWS];
    copy.sort((a, b) => (sortOrder === 'ascending' ? a.amount - b.amount : b.amount - a.amount));
    return copy;
  }, [sortOrder]);

  useEffect(() => {
    return () => {
      window.clearTimeout(saveTimerRef.current);
      window.clearInterval(streamTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const box = streamBoxRef.current;
    if (!box || userScrolledUp || streamStatus !== 'streaming') return;
    box.scrollTop = box.scrollHeight;
  }, [streamText, userScrolledUp, streamStatus]);

  const startAiStream = () => {
    window.clearInterval(streamTimerRef.current);
    chunkIndexRef.current = 0;
    setUserScrolledUp(false);
    setApprovalState('pending');
    setStreamText('');
    setStreamStatus('streaming');
    setStreamMilestone('Generating design audit response.');

    streamTimerRef.current = window.setInterval(() => {
      const nextChunk = AI_STREAM_CHUNKS[chunkIndexRef.current];
      if (!nextChunk) {
        window.clearInterval(streamTimerRef.current);
        setStreamStatus('complete');
        setStreamMilestone('Audit response complete.');
        return;
      }
      setStreamText((prev) => prev + nextChunk);
      chunkIndexRef.current += 1;
      if (chunkIndexRef.current >= AI_STREAM_CHUNKS.length) {
        window.clearInterval(streamTimerRef.current);
        setStreamStatus('complete');
        setStreamMilestone('Audit response complete.');
      }
    }, 340);
  };

  const stopAiStream = () => {
    window.clearInterval(streamTimerRef.current);
    setStreamStatus('stopped');
    setStreamMilestone('Streaming stopped; partial output preserved.');
  };

  const jumpToLatest = () => {
    setUserScrolledUp(false);
    if (streamBoxRef.current) {
      streamBoxRef.current.scrollTop = streamBoxRef.current.scrollHeight;
    }
  };

  const handleSave = () => {
    if (saveState === 'loading') return;
    window.clearTimeout(saveTimerRef.current);
    setSaveState('loading');
    setSaveStatus('Saving draft invoice.');
    saveTimerRef.current = window.setTimeout(() => {
      setSaveState('success');
      setSaveStatus('Draft invoice saved.');
    }, 350);
  };

  const handleToggleSort = () => {
    setSortOrder((prev) => (prev === 'descending' ? 'ascending' : 'descending'));
    sortBtnRef.current?.focus();
  };

  const stepHue = (current: number, delta: number) => ((current + delta) % 360 + 360) % 360;
  const stepChroma = (delta: number) => Math.max(0.04, Math.min(0.24, Math.round((chroma + delta) * 100) / 100));

  const copyTokens = async () => {
    try {
      await navigator.clipboard.writeText(tokens.codeText);
      setCopyTokenState('success');
      setCopyTokenStatus('Generated tokens copied to your clipboard.');
    } catch {
      setCopyTokenState('error');
      setCopyTokenStatus('Clipboard unavailable; select and copy from the code box.');
    }
  };

  const stageStyle = {
    '--lab-surface': `light-dark(${tokens.lSurface}, ${tokens.dSurface})`,
    '--lab-fg': `light-dark(${tokens.lFg}, ${tokens.dFg})`,
    '--lab-accent': `light-dark(${tokens.lAccent}, ${tokens.dAccent})`,
    '--lab-on-accent': `light-dark(${tokens.lOnAccent}, ${tokens.dOnAccent})`,
    '--lab-border': `light-dark(${tokens.lBorder}, ${tokens.dBorder})`,
  } as React.CSSProperties;

  const activeLoc = LOCALE_SAMPLES[sampleLocale];
  const formattedMoney = new Intl.NumberFormat(activeLoc.intlCode, {
    style: 'currency',
    currency: activeLoc.currency,
  }).format(activeLoc.amount);
  const formattedDate = new Intl.DateTimeFormat(activeLoc.intlCode, {
    dateStyle: 'medium',
  }).format(new Date('2027-01-15T00:00:00Z'));

  return (
    <section className="shell section lab-section" id="lab" aria-labelledby="lab-title">
      <div className="section-heading">
        <div>
          <p className="section-kicker">
            <Icon name="design-system" />
            <span>Interactive Workbench</span>
          </p>
          <h2 id="lab-title">UI/UX Craft Lab</h2>
        </div>
        <p>Exercise theme contrast, directionality, concentric geometry, AI streaming UX, and localized typography directly in the browser.</p>
      </div>

      <div className="lab-toolbar" role="group" aria-label="Specimen controls">
        <div className="segmented-group" role="group" aria-label="Reading direction">
          <button
            type="button"
            className="seg-btn"
            id="lab-dir-ltr"
            aria-pressed={dir === 'ltr'}
            onClick={() => setDir('ltr')}
          >
            LTR layout
          </button>
          <button
            type="button"
            className="seg-btn"
            id="lab-dir-rtl"
            aria-pressed={dir === 'rtl'}
            onClick={() => setDir('rtl')}
          >
            RTL layout
          </button>
        </div>
        <button
          type="button"
          className="button button--secondary"
          id="lab-motion-toggle"
          aria-pressed={reduceMotionSim}
          onClick={() => setReduceMotionSim((v) => !v)}
        >
          Simulate reduced motion
        </button>
        <p className="lab-contrast-pill">
          WCAG AA verified pairs <span aria-hidden="true">/</span> {tokens.textRatio}:1 text{' '}
          <span aria-hidden="true">/</span> {tokens.accentRatio}:1 control
        </p>
      </div>

      <div
        className="lab-grid"
        id="lab-stage"
        dir={dir}
        data-reduce-motion={reduceMotionSim ? 'true' : 'false'}
        style={stageStyle}
      >
        <article className="lab-card" aria-labelledby="lab-card-title">
          <div className="lab-card__details">
            <h3 id="lab-card-title">Invoice INV-2048</h3>
            <p className="lab-card__meta">
              $480.00 due <time dateTime="2027-01-15">15 Jan 2027</time>
            </p>
            <p className="lab-card__note">
              Concentric inset footer aligns bottom corners automatically across LTR and RTL.
            </p>
          </div>
          <div className="lab-card__footer">
            <button
              type="button"
              className="lab-action"
              id="lab-action"
              data-state={saveState}
              aria-busy={saveState === 'loading' ? 'true' : undefined}
              onClick={handleSave}
            >
              <span id="lab-action-label">
                {saveState === 'loading' ? 'Saving' : saveState === 'success' ? 'Saved' : 'Save draft'}
              </span>
            </button>
          </div>
          <p className="lab-status sr-only" id="lab-action-status" role="status">
            {saveStatus}
          </p>
        </article>

        <div className="lab-table-card">
          <div className="table-scroll" tabIndex={0} role="region" aria-label="Sample invoice balances">
            <table className="lab-table" id="lab-table">
              <caption>Overdue invoices (sortable)</caption>
              <thead>
                <tr>
                  <th scope="col">Invoice</th>
                  <th scope="col" aria-sort={sortOrder}>
                    <button
                      ref={sortBtnRef}
                      type="button"
                      className="sort-btn"
                      id="lab-sort-balance"
                      data-sort-key="amount"
                      onClick={handleToggleSort}
                    >
                      Balance (USD)
                    </button>
                  </th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {sortedRows.map((row) => (
                  <tr key={row.id} data-amount={row.amount}>
                    <th scope="row">{row.id}</th>
                    <td className="num">{row.displayAmount}</td>
                    <td>{row.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="lab-table-status" id="lab-table-status" role="status">
            Sorted by Balance (USD), {sortOrder}.
          </p>
        </div>
      </div>

      <div className="lab-token-studio" aria-labelledby="lab-studio-title">
        <div className="lab-studio__head">
          <div>
            <h3 id="lab-studio-title">OKLCH Token &amp; Contrast Playground</h3>
            <p>Tune brand hue, neutral tint, and chroma to generate WCAG AA-verified light and dark tokens live.</p>
          </div>
          <div className="segmented-group" role="group" aria-label="Token output format">
            <button
              type="button"
              className="seg-btn"
              id="lab-fmt-css"
              data-format="css"
              aria-pressed={tokenFormat === 'css'}
              onClick={() => setTokenFormat('css')}
            >
              CSS
            </button>
            <button
              type="button"
              className="seg-btn"
              id="lab-fmt-tailwind"
              data-format="tailwind"
              aria-pressed={tokenFormat === 'tailwind'}
              onClick={() => setTokenFormat('tailwind')}
            >
              Tailwind v4
            </button>
            <button
              type="button"
              className="seg-btn"
              id="lab-fmt-dtcg"
              data-format="dtcg"
              aria-pressed={tokenFormat === 'dtcg'}
              onClick={() => setTokenFormat('dtcg')}
            >
              DTCG JSON
            </button>
          </div>
        </div>

        <div className="lab-presets" role="group" aria-label="Curated palette presets">
          {PALETTE_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              className="lab-preset-btn"
              onClick={() => {
                setBrandHue(preset.brandHue);
                setNeutralHue(preset.neutralHue);
                setChroma(preset.chroma);
              }}
            >
              <span className="lab-preset-swatch" style={{ backgroundColor: preset.swatch }} aria-hidden="true" />
              <span>{preset.label}</span>
            </button>
          ))}
        </div>

        <div className="lab-studio__body">
          <OklchPrism3D
            canvasHex={isDark ? tokens.dCanvas : tokens.lCanvas}
            surfaceHex={tokens.curSurface}
            accentHex={tokens.curAccent}
            fgHex={tokens.curFg}
            borderHex={isDark ? tokens.dBorder : tokens.lBorder}
            reducedMotion={reducedMotion || reduceMotionSim}
          />

          <div className="lab-studio__controls">
            <div className="lab-sliders">
              <div className="slider-control">
                <div className="slider-label-row">
                  <label htmlFor="lab-brand-hue">Brand hue</label>
                  <output htmlFor="lab-brand-hue" id="lab-brand-hue-out">
                    {brandHue} deg
                  </output>
                </div>
                <div className="slider-input-row">
                  <button
                    type="button"
                    className="stepper-btn"
                    id="lab-brand-hue-dec"
                    aria-label="Decrease brand hue by 15 degrees"
                    onClick={() => setBrandHue((h) => stepHue(h, -15))}
                  >
                    -
                  </button>
                  <input
                    type="range"
                    id="lab-brand-hue"
                    min={0}
                    max={360}
                    step={1}
                    value={brandHue}
                    onChange={(e) => setBrandHue(Number(e.target.value))}
                  />
                  <button
                    type="button"
                    className="stepper-btn"
                    id="lab-brand-hue-inc"
                    aria-label="Increase brand hue by 15 degrees"
                    onClick={() => setBrandHue((h) => stepHue(h, 15))}
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="slider-control">
                <div className="slider-label-row">
                  <label htmlFor="lab-neutral-hue">Neutral tint hue</label>
                  <output htmlFor="lab-neutral-hue" id="lab-neutral-hue-out">
                    {neutralHue} deg
                  </output>
                </div>
                <div className="slider-input-row">
                  <button
                    type="button"
                    className="stepper-btn"
                    id="lab-neutral-hue-dec"
                    aria-label="Decrease neutral hue by 15 degrees"
                    onClick={() => setNeutralHue((h) => stepHue(h, -15))}
                  >
                    -
                  </button>
                  <input
                    type="range"
                    id="lab-neutral-hue"
                    min={0}
                    max={360}
                    step={1}
                    value={neutralHue}
                    onChange={(e) => setNeutralHue(Number(e.target.value))}
                  />
                  <button
                    type="button"
                    className="stepper-btn"
                    id="lab-neutral-hue-inc"
                    aria-label="Increase neutral hue by 15 degrees"
                    onClick={() => setNeutralHue((h) => stepHue(h, 15))}
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="slider-control">
                <div className="slider-label-row">
                  <label htmlFor="lab-brand-chroma">Brand chroma</label>
                  <output htmlFor="lab-brand-chroma" id="lab-brand-chroma-out">
                    {chroma.toFixed(2)}
                  </output>
                </div>
                <div className="slider-input-row">
                  <button
                    type="button"
                    className="stepper-btn"
                    id="lab-brand-chroma-dec"
                    aria-label="Decrease brand chroma by 0.02"
                    onClick={() => setChroma(stepChroma(-0.02))}
                  >
                    -
                  </button>
                  <input
                    type="range"
                    id="lab-brand-chroma"
                    min={0.04}
                    max={0.24}
                    step={0.01}
                    value={chroma}
                    onChange={(e) => setChroma(Number(e.target.value))}
                  />
                  <button
                    type="button"
                    className="stepper-btn"
                    id="lab-brand-chroma-inc"
                    aria-label="Increase brand chroma by 0.02"
                    onClick={() => setChroma(stepChroma(0.02))}
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            <div className="lab-contrast-bar" id="lab-contrast-summary" aria-live="polite">
              <span className="contrast-badge">Text / Surface: {tokens.textRatio}:1 (AA pass)</span>
              <span className="contrast-badge">
                Label / Accent: {tokens.accentRatio}:1 (Lc {tokens.accentLc})
              </span>
              <span className="contrast-badge">Focus / Surface: {tokens.focusRatio}:1 (AA pass)</span>
            </div>

            <div className="lab-output-wrap">
              <pre className="doc-code lab-token-code" id="lab-token-output" tabIndex={0}>
                <code>{tokens.codeText}</code>
              </pre>
              <div className="lab-output-actions">
                <ClickSpark reducedMotion={reducedMotion || reduceMotionSim}>
                  <button
                    type="button"
                    className="copy-button lab-copy-btn"
                    id="lab-copy-tokens"
                    data-state={copyTokenState}
                    onClick={copyTokens}
                  >
                    <Icon name="copy" />
                    <span id="lab-copy-label">{copyTokenState === 'success' ? 'Copied' : 'Copy'}</span>
                    <span className="sr-only"> generated tokens</span>
                  </button>
                </ClickSpark>
                <p className="lab-token-status" id="lab-token-status" role="status">
                  {copyTokenStatus}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Live AI UX & i18n Skill Specimens */}
      <div className="lab-token-studio" aria-labelledby="lab-specimens-title">
        <div className="lab-studio__head">
          <div>
            <h3 id="lab-specimens-title">Live Skill Specimens</h3>
            <p>Interactive demonstrations directly implementing the repository&apos;s AI Interface and UX Writing/i18n skills.</p>
          </div>
          <div className="specimen-tabs" role="tablist" aria-label="Skill specimen selector">
            <button
              type="button"
              role="tab"
              id="specimen-tab-ai"
              aria-selected={specimenTab === 'ai-ux'}
              className="specimen-tab"
              onClick={() => setSpecimenTab('ai-ux')}
            >
              {specimenTab === 'ai-ux' && !reducedMotion && !reduceMotionSim && (
                <motion.span
                  layoutId="specimen-tab-bg"
                  className="specimen-tab__bg"
                  transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                />
              )}
              <span className="specimen-tab__label">AI &amp; Streaming UX</span>
            </button>
            <button
              type="button"
              role="tab"
              id="specimen-tab-i18n"
              aria-selected={specimenTab === 'i18n'}
              className="specimen-tab"
              onClick={() => setSpecimenTab('i18n')}
            >
              {specimenTab === 'i18n' && !reducedMotion && !reduceMotionSim && (
                <motion.span
                  layoutId="specimen-tab-bg"
                  className="specimen-tab__bg"
                  transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                />
              )}
              <span className="specimen-tab__label">UX Writing &amp; i18n</span>
            </button>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {specimenTab === 'ai-ux' ? (
            <motion.div
              key="ai-ux"
              role="tabpanel"
              aria-labelledby="specimen-tab-ai"
              className="specimen-panel"
              initial={reducedMotion || reduceMotionSim ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion || reduceMotionSim ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              <div className="ai-controls-row">
                <ClickSpark reducedMotion={reducedMotion || reduceMotionSim}>
                  <button
                    type="button"
                    className="button button--primary"
                    onClick={startAiStream}
                    disabled={streamStatus === 'streaming'}
                  >
                    <Icon name="spark" />
                    <span>{streamStatus === 'streaming' ? 'Streaming audit' : 'Stream design audit'}</span>
                  </button>
                </ClickSpark>
                {streamStatus === 'streaming' && (
                  <button type="button" className="button button--secondary" onClick={stopAiStream}>
                    <Icon name="pause" />
                    <span>Stop generating</span>
                  </button>
                )}
                <span className="sr-only" role="status" aria-live="polite">
                  {streamMilestone}
                </span>
              </div>

              <div className="ai-stream-box">
                <details className="ai-tool-disclosure">
                  <summary>
                    <span>
                      <Icon name="terminal" />
                      <span>Tool trace · uiux_lint_ui &amp; uiux_check_contrast</span>
                    </span>
                    <Icon name="chevron" className="chevron" />
                  </summary>
                  <pre className="doc-code">
                    <code>{`uiux_lint_ui({ path: "scripts/site/style.css" }) -> 0 errors, 0 warnings\nuiux_check_contrast({ path: "scripts/site/style.css" }) -> 32/32 pairs passed`}</code>
                  </pre>
                </details>

                <div
                  ref={streamBoxRef}
                  className="ai-stream-log"
                  tabIndex={0}
                  role="region"
                  aria-label="Streaming audit transcript"
                  onScroll={(e) => {
                    const target = e.currentTarget;
                    const nearBottom = target.scrollHeight - target.scrollTop - target.clientHeight <= 24;
                    setUserScrolledUp(!nearBottom);
                  }}
                >
                  <pre>{streamText}</pre>
                </div>

                {userScrolledUp && streamStatus === 'streaming' && (
                  <button type="button" className="button button--secondary ai-jump-btn" onClick={jumpToLatest}>
                    Jump to latest
                  </button>
                )}

                <div className="ai-approval-card">
                  <div>
                    <strong>Human-in-the-loop gate: Apply token patch to style.css?</strong>
                    <p>
                      {approvalState === 'approved'
                        ? 'Approved: verified patch committed safely.'
                        : approvalState === 'kept'
                          ? 'Kept current file without mutating workspace tokens.'
                          : 'Sensitive file write awaits explicit Verb + Object approval.'}
                    </p>
                  </div>
                  <div className="ai-approval-actions">
                    <button
                      type="button"
                      className="button button--primary"
                      aria-pressed={approvalState === 'approved'}
                      onClick={() => setApprovalState('approved')}
                    >
                      Apply patch
                    </button>
                    <button
                      type="button"
                      className="button button--secondary"
                      aria-pressed={approvalState === 'kept'}
                      onClick={() => setApprovalState('kept')}
                    >
                      Keep current file
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="i18n"
              role="tabpanel"
              aria-labelledby="specimen-tab-i18n"
              className="specimen-panel"
              initial={reducedMotion || reduceMotionSim ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion || reduceMotionSim ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              <div className="segmented-group" role="group" aria-label="Sample locale">
                {(['en', 'vi', 'ar'] as SampleLocale[]).map((locKey) => (
                  <button
                    key={locKey}
                    type="button"
                    className="seg-btn"
                    aria-pressed={sampleLocale === locKey}
                    onClick={() => setSampleLocale(locKey)}
                  >
                    {LOCALE_SAMPLES[locKey].tag}
                  </button>
                ))}
              </div>

              <article className="i18n-preview-card" dir={activeLoc.dir} lang={sampleLocale}>
                <h4>{activeLoc.heading}</h4>
                <p>
                  {activeLoc.body} <bdi>{activeLoc.invoiceId}</bdi> · <strong>{formattedMoney}</strong> ·{' '}
                  <time dateTime="2027-01-15">{formattedDate}</time>
                </p>
                <p className="i18n-preview-note">
                  {sampleLocale === 'ar' ? (
                    <>
                      تُعزل الرموز اللاتينية مثل <bdi>INV-2048</bdi> لمنع انعكاس الأرقام.
                    </>
                  ) : (
                    activeLoc.note
                  )}
                </p>
                <div className="i18n-preview-actions">
                  <button type="button" className="button button--primary">
                    {activeLoc.primaryCta}
                  </button>
                  <button type="button" className="button button--secondary">
                    {activeLoc.secondaryCta}
                  </button>
                </div>
              </article>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

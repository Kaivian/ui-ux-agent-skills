import { useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import type { CliModuleEntry, InstallOption } from '../types';
import { CustomSelect } from './CustomSelect';
import { Icon } from './Icons';
import { ClickSpark } from './reactbits/ClickSpark';
import { StarBorder } from './reactbits/StarBorder';

interface InstallConsoleSectionProps {
  installOptions: InstallOption[];
  cliModules: CliModuleEntry[];
  repoUrl: string;
  reducedMotion: boolean;
}

export function InstallConsoleSection({
  installOptions,
  cliModules,
  repoUrl,
  reducedMotion,
}: InstallConsoleSectionProps) {
  const [selectedId, setSelectedId] = useState(installOptions[0]?.id || 'skills-sh');
  const [copyState, setCopyState] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [copyStatus, setCopyStatus] = useState('');
  const [copyTone, setCopyTone] = useState<'success' | 'error' | undefined>(undefined);
  const [copiedCliId, setCopiedCliId] = useState<string | null>(null);

  const codeRegionRef = useRef<HTMLPreElement>(null);
  const codeTextRef = useRef<HTMLElement>(null);
  const copyAttemptRef = useRef(0);

  const selectedOption = useMemo(
    () => installOptions.find((opt) => opt.id === selectedId) || installOptions[0],
    [installOptions, selectedId],
  );

  const selectOptions = useMemo(
    () => installOptions.map((opt) => ({ value: opt.id, label: opt.label })),
    [installOptions],
  );

  const resetCopyState = () => {
    copyAttemptRef.current += 1;
    setCopyState('idle');
    setCopyStatus('');
    setCopyTone(undefined);
  };

  const handleMethodChange = (nextId: string) => {
    setSelectedId(nextId);
    resetCopyState();
  };

  const selectCommandForManualCopy = () => {
    const codeNode = codeTextRef.current;
    const region = codeRegionRef.current;
    if (!codeNode || !region) return;
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(codeNode);
    selection?.removeAllRanges();
    selection?.addRange(range);
    region.focus();
  };

  const handleCopy = async () => {
    const value = codeTextRef.current?.textContent ?? selectedOption.cmd;
    const thisAttempt = ++copyAttemptRef.current;
    setCopyState('loading');
    setCopyStatus('');
    setCopyTone(undefined);

    try {
      await navigator.clipboard.writeText(value);
      if (thisAttempt !== copyAttemptRef.current) return;
      setCopyState('success');
      setCopyStatus(`${selectedOption.label} command copied to your clipboard.`);
      setCopyTone('success');
    } catch {
      if (thisAttempt !== copyAttemptRef.current) return;
      setCopyState('error');
      selectCommandForManualCopy();
      setCopyStatus('Command selected. Press Ctrl+C or Command+C to copy it manually.');
      setCopyTone('error');
    }
  };

  const handleCliCopy = async (item: CliModuleEntry) => {
    try {
      await navigator.clipboard.writeText(item.cmd);
      setCopiedCliId(item.id);
    } catch {
      setCopiedCliId(null);
    }
  };

  return (
    <section className="install-section" id="install" aria-labelledby="install-title">
      <div className="shell section install-layout">
        <div className="install-copy">
          <h2 id="install-title">Install the toolkit.</h2>
          <p>
            Choose your coding agent to get its install command. The zero-dependency CLI &amp; local MCP server work
            immediately across macOS, Linux, and Windows.
          </p>
          <a className="text-link" href={`${repoUrl}#cross-agent-compatibility-matrix`}>
            <span>Agent compatibility</span>
            <Icon name="external" />
          </a>

          <div className="cli-tooling-grid" aria-label="Built-in zero-dependency CLI and MCP tools">
            {cliModules.map((mod) => (
              <div key={mod.id} className="cli-card">
                <strong>{mod.label}</strong>
                <p>{mod.detail}</p>
                <code>{mod.cmd}</code>
                <ClickSpark reducedMotion={reducedMotion}>
                  <button
                    type="button"
                    className="agent-pill-btn"
                    style={{ justifySelf: 'start', marginTop: '0.25rem' }}
                    onClick={() => {
                      void handleCliCopy(mod);
                    }}
                  >
                    <Icon name={copiedCliId === mod.id ? 'check' : 'copy'} />
                    <span>{copiedCliId === mod.id ? 'Copied' : 'Copy command'}</span>
                  </button>
                </ClickSpark>
              </div>
            ))}
          </div>
        </div>

        <StarBorder className="install-star-frame">
          <div className="install-console">
            <div className="console-heading">
              <span>
                <Icon name="terminal" />
                <span>Quick install</span>
              </span>
              <span className="window-marks" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
            </div>

            <div className="console-body">
              <div className="agent-quick-tabs" role="group" aria-label="Quick agent selector">
                {installOptions.slice(0, 5).map((opt) => {
                  const selected = selectedId === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      className="agent-pill-btn"
                      aria-pressed={selected}
                      onClick={() => handleMethodChange(opt.id)}
                    >
                      {selected && !reducedMotion && (
                        <motion.span
                          layoutId="install-agent-pill"
                          className="agent-pill-btn__bg"
                          transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                        />
                      )}
                      <span className="agent-pill-btn__text">{opt.label.replace(' (Universal)', '')}</span>
                    </button>
                  );
                })}
              </div>

              <div className="installer-field">
                <label htmlFor="installer-trigger" id="installer-label">
                  Installation method
                </label>
                <CustomSelect
                  id="installer"
                  variant="console"
                  labelledby="installer-label"
                  leading="terminal"
                  options={selectOptions}
                  value={selectedId}
                  onChange={handleMethodChange}
                />
              </div>

              <div className="code-panel">
                <pre ref={codeRegionRef} id="install-cmd" tabIndex={0}>
                  <code ref={codeTextRef}>{selectedOption.cmd}</code>
                </pre>
                <ClickSpark reducedMotion={reducedMotion}>
                  <button
                    className="copy-button"
                    id="copy"
                    type="button"
                    data-state={copyState}
                    aria-busy={copyState === 'loading' ? 'true' : undefined}
                    disabled={copyState === 'loading'}
                    onClick={() => {
                      void handleCopy();
                    }}
                  >
                    <Icon name="copy" />
                    <span id="copy-label">
                      {copyState === 'loading' ? 'Copying' : copyState === 'success' ? 'Copied' : 'Copy'}
                    </span>
                    <span className="sr-only"> install command</span>
                  </button>
                </ClickSpark>
              </div>

              <p className="copy-status" id="copy-status" role="status" data-tone={copyTone}>
                {copyStatus}
              </p>
            </div>
          </div>
        </StarBorder>
      </div>
    </section>
  );
}

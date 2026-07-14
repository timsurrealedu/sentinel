"use client";

import { useEffect, useMemo, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";

type Severity = "critical" | "high" | "medium" | "low" | "info";
type Finding = {
  id: string;
  severity: Severity;
  ruleName: string;
  filePath: string;
  lineNumber: number;
  maskedValue: string;
  description: string;
  recommendation: string;
};
type Scan = {
  id: string;
  projectName: string;
  createdAt: string;
  filesScanned: number;
  findingsCount: number;
  criticalCount: number;
  highCount: number;
  mediumCount: number;
  lowCount: number;
  infoCount: number;
  findings?: Finding[];
};
const severities: Severity[] = ["critical", "high", "medium", "low", "info"];

export default function Home() {
  const [scans, setScans] = useState<Scan[]>([]),
    [selected, setSelected] = useState<Scan>(),
    [file, setFile] = useState<File>(),
    [filter, setFilter] = useState<Severity | "all">("all"),
    [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false);
  const load = async () => setScans(await (await fetch("/api/scans")).json());
  useEffect(() => {
    void load();
  }, []);
  const findings = useMemo(
    () =>
      (selected?.findings ?? []).filter(
        (finding) => filter === "all" || finding.severity === filter,
      ),
    [selected, filter],
  );
  const open = async (id: string) => {
    const response = await fetch(`/api/scans/${id}`);
    if (response.ok) {
      setSelected(await response.json());
      setFilter("all");
    }
  };
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!file) return setMessage("Choose a ZIP file to scan.");
    setBusy(true);
    setMessage("");
    const body = new FormData();
    body.set("file", file);
    const response = await fetch("/api/scans", { method: "POST", body });
    const data = await response.json();
    setBusy(false);
    if (!response.ok) return setMessage(data.error);
    setSelected(data);
    setFile(undefined);
    setMessage("Scan complete.");
    await load();
  };
  const choose = (event: ChangeEvent<HTMLInputElement>) =>
    setFile(event.target.files?.[0]);
  const remove = async (id: string) => {
    if (!confirm("Delete this scan and its findings?")) return;
    await fetch(`/api/scans/${id}`, { method: "DELETE" });
    if (selected?.id === id) setSelected(undefined);
    await load();
  };
  const total = scans.reduce((sum, scan) => sum + scan.findingsCount, 0);

  return (
    <main className="shell">
      <header className="topbar">
        <a className="brand" href="#top">
          sentinel<span>●</span>
        </a>
        <p>Repository secret scanning</p>
      </header>
      <section className="intro" id="top">
        <div>
          <p className="kicker">Security, before the push</p>
          <h1>Know what your code is carrying.</h1>
          <p className="lede">
            Upload a project ZIP. Sentinel scans text only, masks every finding,
            and deletes the source when the scan ends.
          </p>
        </div>
        <dl className="summary">
          <div>
            <dt>Scans</dt>
            <dd>{scans.length}</dd>
          </div>
          <div>
            <dt>Findings</dt>
            <dd>{total}</dd>
          </div>
          <div>
            <dt>Critical</dt>
            <dd>{scans.reduce((sum, scan) => sum + scan.criticalCount, 0)}</dd>
          </div>
        </dl>
      </section>
      <section className="workspace" aria-label="Scan workspace">
        <form className="upload" onSubmit={submit}>
          <div>
            <p className="section-title">New scan</p>
            <h2>Drop in a repository.</h2>
            <p>ZIP only · 20 MB maximum · source is never retained</p>
          </div>
          <label className="file-input">
            <input
              type="file"
              accept=".zip,application/zip"
              onChange={choose}
            />
            <span>{file ? file.name : "Choose ZIP file"}</span>
          </label>
          <button disabled={busy}>{busy ? "Scanning…" : "Run scan"}</button>
          {message && (
            <p className="message" role="status">
              {message}
            </p>
          )}
        </form>
        <aside className="history">
          <div className="section-heading">
            <div>
              <p className="section-title">Scan history</p>
              <h2>Recent scans</h2>
            </div>
            <span>{scans.length}</span>
          </div>
          {scans.length ? (
            <ul>
              {scans.map((scan) => (
                <li key={scan.id}>
                  <button
                    className={
                      selected?.id === scan.id
                        ? "history-row active"
                        : "history-row"
                    }
                    onClick={() => void open(scan.id)}
                  >
                    <span>
                      <strong>{scan.projectName}</strong>
                      <small>
                        {new Date(scan.createdAt).toLocaleDateString()}
                      </small>
                    </span>
                    <b>{scan.findingsCount}</b>
                  </button>
                  <button
                    className="delete"
                    aria-label={`Delete ${scan.projectName}`}
                    onClick={() => void remove(scan.id)}
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="empty">Your completed scans will appear here.</p>
          )}
        </aside>
      </section>
      <section className="results" aria-live="polite">
        {selected ? (
          <>
            <div className="result-head">
              <div>
                <p className="section-title">Scan report</p>
                <h2>{selected.projectName}</h2>
                <p>
                  {selected.filesScanned} files scanned ·{" "}
                  {selected.findingsCount} findings
                </p>
              </div>
              <div className="counts">
                {severities.map((severity) => (
                  <button
                    className={
                      filter === severity
                        ? `count ${severity} selected`
                        : `count ${severity}`
                    }
                    key={severity}
                    onClick={() =>
                      setFilter(filter === severity ? "all" : severity)
                    }
                  >
                    <b>{selected[`${severity}Count` as `${Severity}Count`]}</b>
                    <span>{severity}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="filter">
              <button
                className={filter === "all" ? "selected" : ""}
                onClick={() => setFilter("all")}
              >
                All findings
              </button>
              {severities.map((severity) => (
                <button
                  className={filter === severity ? "selected" : ""}
                  key={severity}
                  onClick={() => setFilter(severity)}
                >
                  {severity}
                </button>
              ))}
            </div>
            <div className="findings">
              {findings.length ? (
                findings.map((finding) => (
                  <article className="finding" key={finding.id}>
                    <span className={`badge ${finding.severity}`}>
                      {finding.severity}
                    </span>
                    <div>
                      <h3>{finding.ruleName}</h3>
                      <p className="location">
                        {finding.filePath}:{finding.lineNumber}{" "}
                        <code>{finding.maskedValue}</code>
                      </p>
                      <p>{finding.description}</p>
                      <p className="recommendation">{finding.recommendation}</p>
                    </div>
                  </article>
                ))
              ) : (
                <p className="empty">No findings match this filter.</p>
              )}
            </div>
          </>
        ) : (
          <div className="empty-result">
            <p className="section-title">Report</p>
            <h2>Ready when you are.</h2>
            <p>
              Run a scan or choose one from history to inspect its masked
              findings.
            </p>
          </div>
        )}
      </section>
    </main>
  );
}

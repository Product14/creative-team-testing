"use client";

import { useState, useRef, useCallback, useEffect } from "react";

/* ================================================================== */
/*  Data & Defaults                                                    */
/* ================================================================== */

interface VinEntry {
  dealerVin: string;
  Vin: string;
  name: string;
}

const VIN_LIST: VinEntry[] = [
  { dealerVin: "3007bdb9-c58e-4372-92fc-d7b55759d73d", Vin: "e8f8ed8b6fcc482e919d91488cf19753", name: "Test Vehicle 1" },
  { dealerVin: "efe4bb14-ec4f-4281-a408-603b9ef17cf7", Vin: "a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6", name: "Test Vehicle 2" },
];

const DEFAULT_LINK_CONFIG = {
  enterpriseId: "de4aca97f",
  teamId: "ba5ed2cdf5",
};

const DEFAULT_STATUS_CONFIG = {
  dealerVinId: "efe4bb14-ec4f-4281-a408-603b9ef17cf7",
  skuId: "sku-43d64b13d5994719b5766b6cc488f855",
};

type Tab = "upload" | "status";
type ProcessingStatus = "idle" | "uploading" | "success" | "error";
type StatusCheckState = "idle" | "loading" | "in_progress" | "done" | "error";

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>("upload");
  const [selectedEntry, setSelectedEntry] = useState<VinEntry>(VIN_LIST[0]);
  const [enterpriseId, setEnterpriseId] = useState(DEFAULT_LINK_CONFIG.enterpriseId);
  const [teamId, setTeamId] = useState(DEFAULT_LINK_CONFIG.teamId);

  return (
    <div className="min-h-screen bg-zinc-50 font-sans dark:bg-zinc-950">
      <header className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mx-auto max-w-3xl px-6">
          <div className="flex items-center gap-3 py-5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-sm font-bold text-white">
              CT
            </div>
            <div>
              <h1 className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
                Creative Team Tool
              </h1>
              <p className="text-xs text-zinc-400">
                Upload templates &amp; check video status
              </p>
            </div>
          </div>

          <div className="flex gap-1">
            <TabButton
              active={activeTab === "upload"}
              onClick={() => setActiveTab("upload")}
              icon={
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5" />
                </svg>
              }
            >
              Upload
            </TabButton>
            <TabButton
              active={activeTab === "status"}
              onClick={() => setActiveTab("status")}
              icon={
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 0 0 2.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 0 0-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75 2.25 2.25 0 0 0-.1-.664m-5.8 0A2.251 2.251 0 0 1 13.5 2.25H15a2.25 2.25 0 0 1 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25Z" />
                </svg>
              }
            >
              Status
            </TabButton>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-10">
        {activeTab === "upload" ? (
          <UploadScreen
            selectedEntry={selectedEntry}
            onSelectEntry={setSelectedEntry}
            enterpriseId={enterpriseId}
            teamId={teamId}
            onEnterpriseIdChange={setEnterpriseId}
            onTeamIdChange={setTeamId}
          />
        ) : (
          <StatusScreen
            selectedEntry={selectedEntry}
            enterpriseId={enterpriseId}
            teamId={teamId}
          />
        )}
      </main>
    </div>
  );
}

/* ================================================================== */
/*  Upload Screen                                                      */
/* ================================================================== */
function UploadScreen({
  selectedEntry,
  onSelectEntry,
  enterpriseId,
  teamId,
  onEnterpriseIdChange,
  onTeamIdChange,
}: {
  selectedEntry: VinEntry;
  onSelectEntry: (entry: VinEntry) => void;
  enterpriseId: string;
  teamId: string;
  onEnterpriseIdChange: (v: string) => void;
  onTeamIdChange: (v: string) => void;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<ProcessingStatus>("idle");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [response, setResponse] = useState<any>(null);
  const [error, setError] = useState<string>("");
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const dealerVinId = selectedEntry.dealerVin;
  const externalSkuId = selectedEntry.Vin;

  async function handleUpload() {
    if (!file) return;
    setStatus("uploading");
    setResponse(null);
    setError("");

    try {
      const formData = new FormData();
      formData.append("aep_folder_zip", file);
      formData.append("dealerVinId", dealerVinId);
      formData.append("externalSkuId", externalSkuId);

      const res = await fetch("/api/creative-request", {
        method: "POST",
        body: formData,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || `HTTP ${res.status}`);
      setResponse(json);
      setStatus("success");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Upload failed");
      setStatus("error");
    }
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile?.name.endsWith(".zip")) setFile(droppedFile);
  }

  function reset() {
    setFile(null);
    setStatus("idle");
    setResponse(null);
    setError("");
    if (fileRef.current) fileRef.current.value = "";
  }

  return (
    <div className="space-y-6">
      {/* File drop zone */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
          AEP Folder Zip
        </h2>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Upload your After Effects template zip file to generate a video.
        </p>

        <div
          onClick={() => fileRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          className={`mt-4 flex cursor-pointer flex-col items-center gap-3 rounded-xl border-2 border-dashed px-6 py-10 transition-colors ${
            dragOver
              ? "border-indigo-500 bg-indigo-50/40 dark:bg-indigo-900/10"
              : file
                ? "border-emerald-300 bg-emerald-50/30 dark:border-emerald-700 dark:bg-emerald-900/10"
                : "border-zinc-200 bg-zinc-50 hover:border-indigo-400 hover:bg-indigo-50/20 dark:border-zinc-700 dark:bg-zinc-800/40 dark:hover:border-indigo-500"
          }`}
        >
          {file ? (
            <>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-900/40">
                <svg className="h-5 w-5 text-emerald-600 dark:text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div className="text-center">
                <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">{file.name}</p>
                <p className="text-xs text-zinc-400">
                  {(file.size / (1024 * 1024)).toFixed(2)} MB &middot; Click to change
                </p>
              </div>
            </>
          ) : (
            <>
              <svg className="h-8 w-8 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 16.5V9.75m0 0 3 3m-3-3-3 3M6.75 19.5a4.5 4.5 0 0 1-1.41-8.775 5.25 5.25 0 0 1 10.233-2.33 3 3 0 0 1 3.758 3.848A3.752 3.752 0 0 1 18 19.5H6.75Z" />
              </svg>
              <p className="text-sm text-zinc-500">
                <span className="font-medium text-indigo-600 dark:text-indigo-400">Click to browse</span>{" "}
                or drag &amp; drop a .zip file
              </p>
            </>
          )}
        </div>
        <input
          ref={fileRef}
          type="file"
          accept=".zip"
          className="hidden"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        />
      </section>

      {/* Config fields */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
          Configuration
        </h2>

        {/* Vehicle dropdown */}
        <div className="mt-4">
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Select Vehicle
            </span>
            <select
              value={VIN_LIST.indexOf(selectedEntry)}
              onChange={(e) => onSelectEntry(VIN_LIST[Number(e.target.value)])}
              className="input text-sm"
            >
              {VIN_LIST.map((entry, i) => (
                <option key={i} value={i}>
                  {entry.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Auto-filled from selection */}
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <ReadonlyField label="dealerVinId" value={dealerVinId} />
          <ReadonlyField label="externalSkuId (Vin)" value={externalSkuId} />
        </div>

        {/* Enterprise & Team config */}
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <InputField label="enterpriseId" value={enterpriseId} onChange={onEnterpriseIdChange} />
          <InputField label="teamId" value={teamId} onChange={onTeamIdChange} />
        </div>
      </section>

      {/* Action */}
      <div className="flex gap-3">
        <button
          onClick={handleUpload}
          disabled={!file || status === "uploading"}
          className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {status === "uploading" ? (
            <><Spinner /> Uploading&hellip;</>
          ) : (
            <>
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5" />
              </svg>
              Upload &amp; Create Video
            </>
          )}
        </button>
        {(status === "success" || status === "error") && (
          <button onClick={reset} className="btn-secondary h-12 px-5">
            Reset
          </button>
        )}
      </div>

      {/* Response — SKU ID card */}
      {status === "success" && response && (
        <SkuIdResultCard response={response} />
      )}

      {/* Raw JSON (collapsible) */}
      {status === "success" && response && (
        <CollapsibleJSON title="Raw API Response" data={response} />
      )}

      {status === "error" && error && (
        <ResponseCard title="Upload Failed" variant="error">
          <p className="text-sm">{error}</p>
        </ResponseCard>
      )}
    </div>
  );
}

/* ================================================================== */
/*  Status Screen                                                      */
/* ================================================================== */
function StatusScreen({
  selectedEntry,
  enterpriseId,
  teamId,
}: {
  selectedEntry: VinEntry;
  enterpriseId: string;
  teamId: string;
}) {
  const [skuId, setSkuId] = useState(DEFAULT_STATUS_CONFIG.skuId);
  const [dealerVinId, setDealerVinId] = useState(DEFAULT_STATUS_CONFIG.dealerVinId);
  const [state, setState] = useState<StatusCheckState>("idle");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [response, setResponse] = useState<any>(null);
  const [error, setError] = useState("");
  const [autoPolling, setAutoPolling] = useState(false);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const checkStatus = useCallback(async () => {
    setState("loading");
    setError("");

    try {
      const params = new URLSearchParams({ skuId, dealerVinId });
      const res = await fetch(`/api/sku-video?${params}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || `HTTP ${res.status}`);

      setResponse(json);

      const processingStatus = json?.data?.statusData?.processingStatus;
      if (processingStatus === "DONE") {
        setState("done");
        return true;
      } else if (processingStatus === "IN_PROGRESS") {
        setState("in_progress");
        return false;
      } else {
        setState("done");
        return true;
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Status check failed");
      setState("error");
      return true;
    }
  }, [skuId, dealerVinId]);

  useEffect(() => {
    if (!autoPolling) {
      if (pollRef.current) clearInterval(pollRef.current);
      return;
    }

    checkStatus().then((isDone) => {
      if (isDone) {
        setAutoPolling(false);
        return;
      }
    });

    pollRef.current = setInterval(async () => {
      const isDone = await checkStatus();
      if (isDone) setAutoPolling(false);
    }, 5000);

    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [autoPolling, checkStatus]);

  function handleCheck() {
    checkStatus();
  }

  function handleAutoCheck() {
    setAutoPolling(true);
  }

  function stopPolling() {
    setAutoPolling(false);
  }

  const videoUrls: string[] = response?.data?.processedData?.videoUrls ?? [];
  const iframeUrl: string | null = response?.data?.processedData?.iframe_url ?? null;

  return (
    <div className="space-y-6">
      {/* Inputs */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
          Check Video Status
        </h2>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Enter the SKU ID to check the processing status of a video.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <InputField label="skuId" value={skuId} onChange={setSkuId} />
          <InputField label="dealerVinId" value={dealerVinId} onChange={setDealerVinId} />
        </div>
      </section>

      {/* Actions */}
      <div className="flex gap-3">
        <button
          onClick={handleCheck}
          disabled={!skuId || !dealerVinId || state === "loading"}
          className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {state === "loading" ? (
            <><Spinner /> Checking&hellip;</>
          ) : (
            <>
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
              </svg>
              Check Status
            </>
          )}
        </button>

        {state === "done" && (
          <a
            href={`https://uat-console.spyne.xyz/inventory/v2/listings/${selectedEntry.dealerVin}?enterprise_id=${enterpriseId}&team_id=${teamId}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-12 items-center gap-2 rounded-xl bg-emerald-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
            </svg>
            Link
          </a>
        )}

        {!autoPolling ? (
          <button
            onClick={handleAutoCheck}
            disabled={!skuId || !dealerVinId}
            className="btn-secondary flex h-12 items-center gap-2 px-5 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182" />
            </svg>
            Auto-Poll
          </button>
        ) : (
          <button onClick={stopPolling} className="flex h-12 items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-5 text-sm font-medium text-red-600 transition-colors hover:bg-red-100 dark:border-red-800 dark:bg-red-900/20 dark:text-red-400 dark:hover:bg-red-900/40">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5.25 7.5A2.25 2.25 0 0 1 7.5 5.25h9a2.25 2.25 0 0 1 2.25 2.25v9a2.25 2.25 0 0 1-2.25 2.25h-9a2.25 2.25 0 0 1-2.25-2.25v-9Z" />
            </svg>
            Stop
          </button>
        )}
      </div>

      {/* Status result card */}
      {state !== "idle" && state !== "loading" && response && (
        <SkuStatusResultCard
          response={response}
          state={state}
          autoPolling={autoPolling}
        />
      )}

      {/* Video preview */}
      {state === "done" && videoUrls.length > 0 && (
        <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <h3 className="mb-4 text-base font-semibold text-zinc-900 dark:text-zinc-50">
            Video Output
          </h3>
          <div className="space-y-4">
            {videoUrls.map((url, i) => (
              <div key={i} className="overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-700">
                <video controls className="w-full" src={url} />
              </div>
            ))}
          </div>
          {iframeUrl && (
            <a
              href={iframeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
            >
              Open interactive preview
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
              </svg>
            </a>
          )}
        </section>
      )}

      {/* Raw JSON (collapsible) */}
      {response && state !== "idle" && (
        <CollapsibleJSON title="Raw API Response" data={response} />
      )}

      {state === "error" && error && (
        <ResponseCard title="Error" variant="error">
          <p className="text-sm">{error}</p>
        </ResponseCard>
      )}
    </div>
  );
}

/* ================================================================== */
/*  Shared Components                                                  */
/* ================================================================== */

function TabButton({
  active,
  onClick,
  icon,
  children,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 border-b-2 px-4 pb-3 text-sm font-medium transition-colors ${
        active
          ? "border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400"
          : "border-transparent text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
      }`}
    >
      {icon}
      {children}
    </button>
  );
}

function InputField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-zinc-500 dark:text-zinc-400">
        {label}
      </span>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="input text-xs"
      />
    </label>
  );
}

function ReadonlyField({ label, value }: { label: string; value: string }) {
  return (
    <div className="block">
      <span className="mb-1 block text-xs font-medium text-zinc-500 dark:text-zinc-400">
        {label}
      </span>
      <div className="input text-xs bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 cursor-default truncate" title={value}>
        {value}
      </div>
    </div>
  );
}

function ResponseCard({
  title,
  variant,
  children,
}: {
  title: string;
  variant: "success" | "error" | "info";
  children: React.ReactNode;
}) {
  const styles = {
    success:
      "border-emerald-200 bg-emerald-50/50 text-emerald-800 dark:border-emerald-800/50 dark:bg-emerald-900/10 dark:text-emerald-300",
    error:
      "border-red-200 bg-red-50/50 text-red-800 dark:border-red-800/50 dark:bg-red-900/10 dark:text-red-300",
    info: "border-blue-200 bg-blue-50/50 text-blue-800 dark:border-blue-800/50 dark:bg-blue-900/10 dark:text-blue-300",
  };

  return (
    <section className={`rounded-2xl border p-5 ${styles[variant]}`}>
      <h3 className="mb-3 text-sm font-semibold">{title}</h3>
      {children}
    </section>
  );
}


/* ================================================================== */
/*  Upload — SKU ID Result Card                                        */
/* ================================================================== */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function SkuIdResultCard({ response }: { response: any }) {
  const skuId = findSkuId(response);
  const statusText = response?.data?.status || response?.status;

  return (
    <section className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm dark:border-emerald-800/50 dark:bg-zinc-900">
      <div className="flex items-center gap-3 mb-5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-900/40">
          <svg className="h-5 w-5 text-emerald-600 dark:text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <div>
          <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">Upload Successful</h3>
          {statusText && (
            <p className="text-xs text-emerald-600 dark:text-emerald-400">Status: {String(statusText)}</p>
          )}
        </div>
      </div>

      {skuId && (
        <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-700 dark:bg-zinc-800">
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-2">SKU ID</p>
          <div className="flex items-center gap-3">
            <code className="flex-1 rounded-lg bg-white px-4 py-3 font-mono text-sm font-semibold text-zinc-900 border border-zinc-200 dark:bg-zinc-900 dark:border-zinc-700 dark:text-zinc-100 select-all">
              {skuId}
            </code>
            <CopyButton text={skuId} />
          </div>
          <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">
            Copy this SKU ID and use it in the <span className="font-semibold text-indigo-600 dark:text-indigo-400">Status</span> tab to track video processing.
          </p>
        </div>
      )}
    </section>
  );
}

/* ================================================================== */
/*  Status — SKU Status Result Card                                    */
/* ================================================================== */
function SkuStatusResultCard({
  response,
  state,
  autoPolling,
}: {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  response: any;
  state: StatusCheckState;
  autoPolling: boolean;
}) {
  const skuId = response?.data?.skuId ?? "—";
  const processingStatus = response?.data?.statusData?.processingStatus ?? "—";
  const qcStatus = response?.data?.statusData?.qcStatus ?? "—";
  const updatedAt = response?.data?.processedData?.updatedAt;

  const statusColor: Record<string, string> = {
    IN_PROGRESS: "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-800",
    DONE: "bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800",
    FAILED: "bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800",
  };

  const borderColor = state === "in_progress"
    ? "border-amber-200 dark:border-amber-800/50"
    : state === "done"
      ? "border-emerald-200 dark:border-emerald-800/50"
      : "border-red-200 dark:border-red-800/50";

  return (
    <section className={`rounded-2xl border bg-white p-6 shadow-sm dark:bg-zinc-900 ${borderColor}`}>
      <div className="flex items-center gap-3 mb-5">
        {state === "in_progress" ? (
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-900/40">
            <Spinner className="text-amber-600 dark:text-amber-400" />
          </div>
        ) : state === "done" ? (
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-900/40">
            <svg className="h-5 w-5 text-emerald-600 dark:text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
        ) : (
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/40">
            <svg className="h-5 w-5 text-red-600 dark:text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </div>
        )}
        <div>
          <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
            {state === "in_progress" ? "Video Processing" : state === "done" ? "Processing Complete" : "Error"}
          </h3>
          {autoPolling && state === "in_progress" && (
            <p className="text-xs text-amber-600 dark:text-amber-400">Auto-checking every 5 seconds...</p>
          )}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {/* SKU ID */}
        <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-700 dark:bg-zinc-800">
          <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-400 dark:text-zinc-500 mb-1">SKU ID</p>
          <p className="font-mono text-sm font-semibold text-zinc-900 dark:text-zinc-100 break-all">{skuId}</p>
        </div>

        {/* Processing Status */}
        <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-700 dark:bg-zinc-800">
          <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-400 dark:text-zinc-500 mb-1">Processing Status</p>
          <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${statusColor[processingStatus] || "bg-zinc-100 text-zinc-600 border-zinc-200 dark:bg-zinc-700 dark:text-zinc-300 dark:border-zinc-600"}`}>
            {processingStatus === "IN_PROGRESS" && <span className="h-1.5 w-1.5 rounded-full bg-current animate-pulse" />}
            {processingStatus === "DONE" && (
              <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            )}
            {processingStatus}
          </span>
        </div>

        {/* QC Status */}
        <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-700 dark:bg-zinc-800">
          <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-400 dark:text-zinc-500 mb-1">QC Status</p>
          <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            {qcStatus === null || qcStatus === "—" ? (
              <span className="text-zinc-400 dark:text-zinc-500">—</span>
            ) : (
              qcStatus
            )}
          </p>
        </div>

        {/* Updated At */}
        <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-700 dark:bg-zinc-800">
          <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-400 dark:text-zinc-500 mb-1">Updated At</p>
          <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            {updatedAt ? new Date(updatedAt).toLocaleString() : <span className="text-zinc-400 dark:text-zinc-500">—</span>}
          </p>
        </div>
      </div>
    </section>
  );
}

/* ================================================================== */
/*  Collapsible JSON & Copy Button                                     */
/* ================================================================== */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function CollapsibleJSON({ title, data }: { title: string; data: any }) {
  const [open, setOpen] = useState(false);

  return (
    <section className="rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between px-5 py-4 text-left"
      >
        <span className="text-sm font-medium text-zinc-600 dark:text-zinc-300">{title}</span>
        <svg
          className={`h-4 w-4 text-zinc-400 transition-transform ${open ? "rotate-180" : ""}`}
          fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {open && (
        <div className="border-t border-zinc-100 dark:border-zinc-800">
          <pre className="max-h-80 overflow-auto p-5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
            {JSON.stringify(data, null, 2)}
          </pre>
        </div>
      )}
    </section>
  );
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard not available */
    }
  }

  return (
    <button
      onClick={handleCopy}
      className="flex h-10 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
    >
      {copied ? (
        <>
          <svg className="h-4 w-4 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
          Copied
        </>
      ) : (
        <>
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.666 3.888A2.25 2.25 0 0 0 13.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 0 1-.75.75H9.75a.75.75 0 0 1-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 0 1-2.25 2.25H6.75A2.25 2.25 0 0 1 4.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 0 1 1.927-.184" />
          </svg>
          Copy
        </>
      )}
    </button>
  );
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function findSkuId(obj: any): string | null {
  if (obj == null || typeof obj !== "object") return null;
  if (!Array.isArray(obj)) {
    for (const key of Object.keys(obj)) {
      if (
        (key === "skuId" || key === "sku_id" || key === "skuid") &&
        typeof obj[key] === "string" &&
        obj[key].length > 0
      ) {
        return obj[key];
      }
    }
  }
  const values = Array.isArray(obj) ? obj : Object.values(obj);
  for (const val of values) {
    const found = findSkuId(val);
    if (found) return found;
  }
  return null;
}

function Spinner({ className = "text-indigo-500" }: { className?: string }) {
  return (
    <svg className={`h-4 w-4 animate-spin ${className}`} viewBox="0 0 24 24" fill="none">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  );
}

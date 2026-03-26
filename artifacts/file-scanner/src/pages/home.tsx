import { useState } from "react";
import { ShieldCheck, OctagonAlert, File, Link } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAnalyzeFile, useAnalyzeUrl } from "@workspace/api-client-react";
import { fileToBase64 } from "@/lib/file-utils";

import { UploadZone } from "@/components/scanner/upload-zone";
import { ScanAnimation } from "@/components/scanner/scan-animation";
import { ResultDashboard } from "@/components/scanner/result-dashboard";
import { UrlZone } from "@/components/scanner/url-zone";

type Tab = "file" | "url";

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>("file");

  const fileMutation = useAnalyzeFile();
  const urlMutation = useAnalyzeUrl();

  const [currentFileName, setCurrentFileName] = useState<string>("");
  const [currentUrl, setCurrentUrl] = useState<string>("");

  const isPending = fileMutation.isPending || urlMutation.isPending;
  const data = fileMutation.data ?? urlMutation.data;
  const error = fileMutation.error ?? urlMutation.error;

  const handleUpload = async (file: File) => {
    try {
      setCurrentFileName(file.name);
      const base64 = await fileToBase64(file);
      fileMutation.mutate({
        data: {
          fileName: file.name,
          fileSize: file.size,
          mimeType: file.type || "application/octet-stream",
          fileContent: base64,
        },
      });
    } catch (err) {
      console.error("Error processing file:", err);
    }
  };

  const handleUrlScan = (url: string) => {
    setCurrentUrl(url);
    urlMutation.mutate({ data: { url } });
  };

  const handleReset = () => {
    setCurrentFileName("");
    setCurrentUrl("");
    fileMutation.reset();
    urlMutation.reset();
  };

  const scanTarget = currentUrl || currentFileName;

  return (
    <div className="min-h-screen bg-[#060913] text-slate-200 font-sans relative flex flex-col overflow-hidden">
      <div
        className="fixed inset-0 z-0 bg-cover bg-center bg-no-repeat opacity-[0.15] mix-blend-screen"
        style={{ backgroundImage: `url(${import.meta.env.BASE_URL}images/cyber-bg.png)` }}
      />
      <div className="fixed inset-0 z-0 bg-gradient-to-b from-cyan-900/10 via-transparent to-transparent pointer-events-none" />

      <main className="flex-1 w-full max-w-6xl mx-auto p-4 md:p-8 lg:p-12 z-10 relative flex flex-col">

        <header className="mb-10 md:mb-16 text-center space-y-4 pt-8">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center justify-center p-3 bg-cyan-500/10 rounded-2xl border border-cyan-500/20 mb-2 shadow-[0_0_20px_rgba(0,255,255,0.05)]"
          >
            <ShieldCheck className="w-10 h-10 text-cyan-400" />
          </motion.div>

          <motion.h1
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-4xl md:text-5xl lg:text-6xl font-display font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-blue-400 to-purple-500 pb-2"
          >
            Neural Shield
          </motion.h1>

          <motion.p
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-slate-400 font-mono text-xs md:text-sm tracking-widest max-w-xl mx-auto uppercase"
          >
            Sistema Avanzado de Detección de Amenazas
          </motion.p>
        </header>

        <div className="flex-1 flex flex-col items-center justify-center w-full">
          <AnimatePresence mode="wait">
            {isPending ? (
              <motion.div key="scanning" exit={{ opacity: 0, scale: 0.95 }} className="w-full">
                <ScanAnimation fileName={scanTarget} />
              </motion.div>
            ) : error ? (
              <motion.div
                key="error"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="w-full max-w-md mx-auto bg-slate-900/50 border border-red-500/30 rounded-2xl p-8 text-center space-y-6"
              >
                <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center mx-auto border border-red-500/20">
                  <OctagonAlert className="w-10 h-10 text-red-500" />
                </div>
                <div>
                  <h3 className="text-xl font-display font-bold text-slate-200 mb-2">Error en el análisis</h3>
                  <p className="text-sm text-slate-400">
                    {(error as any)?.message || "No se pudo completar el escaneo."}
                  </p>
                </div>
                <button
                  onClick={handleReset}
                  className="px-6 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg font-medium text-sm transition-colors border border-slate-700 w-full"
                >
                  Volver a intentar
                </button>
              </motion.div>
            ) : data ? (
              <motion.div key="results" className="w-full">
                <ResultDashboard result={data} onReset={handleReset} />
              </motion.div>
            ) : (
              <motion.div key="upload" exit={{ opacity: 0, y: -20 }} className="w-full max-w-2xl mx-auto">
                {/* Tabs */}
                <div className="flex items-center gap-1 p-1 mb-6 bg-slate-900/60 border border-slate-800 rounded-xl w-fit mx-auto">
                  <button
                    onClick={() => setActiveTab("file")}
                    className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                      activeTab === "file"
                        ? "bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 shadow-[0_0_12px_rgba(0,255,255,0.08)]"
                        : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    <File className="w-4 h-4" />
                    Archivo
                  </button>
                  <button
                    onClick={() => setActiveTab("url")}
                    className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                      activeTab === "url"
                        ? "bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 shadow-[0_0_12px_rgba(0,255,255,0.08)]"
                        : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    <Link className="w-4 h-4" />
                    URL
                  </button>
                </div>

                <AnimatePresence mode="wait">
                  {activeTab === "file" ? (
                    <motion.div
                      key="file-tab"
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 10 }}
                      transition={{ duration: 0.2 }}
                    >
                      <UploadZone onUpload={handleUpload} />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="url-tab"
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                      transition={{ duration: 0.2 }}
                    >
                      <UrlZone onScan={handleUrlScan} />
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </main>
    </div>
  );
}

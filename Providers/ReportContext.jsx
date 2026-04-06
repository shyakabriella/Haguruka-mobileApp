import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { submitVictimReport } from "../services/api";

const ReportContext = createContext(null);

const initialReport = {
  language: null,
  reporter_role: null,
  urgency: null,
  case_type: null,
  input_mode: "text",
  details: "",
  latitude: null,
  longitude: null,
  evidence: [],
};

export function ReportProvider({ children }) {
  const [report, setReport] = useState(initialReport);
  const [submitting, setSubmitting] = useState(false);

  const updateReport = useCallback((fields) => {
    setReport((prev) => {
      const next = { ...prev, ...fields };
      const same = Object.keys(fields).every((key) => prev[key] === next[key]);
      return same ? prev : next;
    });
  }, []);

  const addEvidence = useCallback((items = []) => {
    if (!Array.isArray(items) || items.length === 0) return;

    setReport((prev) => ({
      ...prev,
      evidence: [...prev.evidence, ...items],
    }));
  }, []);

  const removeEvidence = useCallback((id) => {
    setReport((prev) => ({
      ...prev,
      evidence: prev.evidence.filter((item) => item.id !== id),
    }));
  }, []);

  const resetReport = useCallback(() => {
    setReport(initialReport);
  }, []);

  const submitReport = useCallback(
    async (overrideFields = {}) => {
      const payload = { ...report, ...overrideFields };

      setSubmitting(true);
      try {
        return await submitVictimReport(payload);
      } finally {
        setSubmitting(false);
      }
    },
    [report]
  );

  const value = useMemo(
    () => ({
      report,
      updateReport,
      addEvidence,
      removeEvidence,
      resetReport,
      submitReport,
      submitting,
    }),
    [
      report,
      updateReport,
      addEvidence,
      removeEvidence,
      resetReport,
      submitReport,
      submitting,
    ]
  );

  return (
    <ReportContext.Provider value={value}>
      {children}
    </ReportContext.Provider>
  );
}

export function useReport() {
  const context = useContext(ReportContext);

  if (!context) {
    throw new Error("useReport must be used inside ReportProvider");
  }

  return context;
}
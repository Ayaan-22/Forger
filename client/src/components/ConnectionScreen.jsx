import { useEffect, useState } from "react";
import { LoaderCircle, RefreshCw, WifiOff } from "lucide-react";

const LoadingStatus = () => {
  const [takingLonger, setTakingLonger] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setTakingLonger(true), 8_000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div role="status" className="space-y-4">
      <LoaderCircle aria-hidden="true" className="mx-auto size-10 animate-spin text-primary motion-reduce:animate-none" />
      <h1 className="text-2xl font-bold">
        {takingLonger ? "Waking up the server" : "Connecting to Forger"}
      </h1>
      <p className="text-base-content/70">
        {takingLonger
          ? "The server may take about a minute to start after being idle. Please keep this page open."
          : "Checking your session and connecting to the chat server."}
      </p>
    </div>
  );
};

const ConnectionScreen = ({ theme, error, onRetry }) => (
  <main data-theme={theme} className="grid min-h-screen place-items-center bg-base-100 p-6 text-base-content">
    <div className="w-full max-w-md rounded-3xl border border-base-300 bg-base-100 p-8 text-center shadow-xl sm:p-10">
      <div className="mb-8 flex items-center justify-center gap-2">
        <img src="/forger-mark.svg" alt="" className="size-8" />
        <span className="text-xl font-bold">Forger</span>
      </div>
      {error ? (
        <>
          <div role="alert" className="space-y-4">
            <WifiOff aria-hidden="true" className="mx-auto size-10 text-warning" />
            <h1 className="text-2xl font-bold">Connection unavailable</h1>
            <p className="text-base-content/70">{error}</p>
          </div>
          <button type="button" onClick={onRetry} className="btn btn-primary mt-8 w-full">
            <RefreshCw aria-hidden="true" className="size-5" />
            Try again
          </button>
        </>
      ) : (
        <LoadingStatus />
      )}
    </div>
  </main>
);

export default ConnectionScreen;

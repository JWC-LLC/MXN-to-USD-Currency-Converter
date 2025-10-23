
import React, { useState, useCallback } from 'react';
import { getConversion } from './services/geminiService';
import { ConversionResponse } from './types';
import { PesoIcon, DollarIcon, SwapIcon } from './components/icons';

const App: React.FC = () => {
  const [mxnAmount, setMxnAmount] = useState<string>('100');
  const [conversionResult, setConversionResult] = useState<ConversionResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleConvert = useCallback(async () => {
    const amount = parseFloat(mxnAmount);
    if (isNaN(amount) || amount <= 0) {
      setError('Please enter a valid amount greater than zero.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setConversionResult(null);

    try {
      const result = await getConversion(amount);
      setConversionResult(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [mxnAmount]);
  
  const isValidAmount = !isNaN(parseFloat(mxnAmount)) && parseFloat(mxnAmount) > 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-200 dark:from-gray-800 dark:to-gray-900 flex items-center justify-center p-4 font-sans">
      <div className="w-full max-w-md mx-auto">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-6 md:p-8 transform hover:scale-105 transition-transform duration-300">
          <header className="text-center mb-6">
            <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Currency Converter</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">MXN to USD</p>
          </header>

          <main>
            <div className="space-y-6">
              <div className="relative">
                <label htmlFor="mxn-amount" className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">
                  Amount in MXN
                </label>
                <div className="flex items-center">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none pt-7">
                      <PesoIcon />
                    </div>
                    <input
                      id="mxn-amount"
                      type="number"
                      value={mxnAmount}
                      onChange={(e) => {
                        setMxnAmount(e.target.value);
                        setError(null);
                        setConversionResult(null);
                      }}
                      placeholder="Enter amount"
                      className="w-full pl-10 pr-4 py-3 bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-white border-2 border-transparent focus:border-indigo-500 focus:ring-indigo-500 rounded-lg text-lg transition"
                    />
                </div>
              </div>

              <div className="flex justify-center">
                 <button
                    onClick={handleConvert}
                    disabled={isLoading || !isValidAmount}
                    className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 transform hover:translate-y-[-2px] disabled:transform-none shadow-lg disabled:shadow-none"
                    >
                    {isLoading ? (
                        <>
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Converting...
                        </>
                    ) : (
                        <>
                        <SwapIcon />
                        Convert
                        </>
                    )}
                    </button>
              </div>
               {error && <p className="text-red-500 text-sm text-center">{error}</p>}
            </div>

            {(isLoading || conversionResult) && (
              <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
                {isLoading ? (
                  <div className="space-y-4 animate-pulse">
                    <div className="h-4 bg-gray-300 dark:bg-gray-600 rounded w-3/4 mx-auto"></div>
                    <div className="h-10 bg-gray-300 dark:bg-gray-600 rounded w-1/2 mx-auto"></div>
                  </div>
                ) : conversionResult && (
                  <div className="text-center">
                    <p className="text-lg text-gray-600 dark:text-gray-400">Converted Amount</p>
                    <p className="text-4xl font-bold text-indigo-600 dark:text-indigo-400 mt-2 flex items-center justify-center">
                      <DollarIcon/>
                      <span className="ml-2">
                        {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(conversionResult.convertedAmount)}
                      </span>
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-500 mt-2">
                      Exchange Rate: 1 MXN ≈ {conversionResult.rate.toFixed(5)} USD
                    </p>
                  </div>
                )}
              </div>
            )}
          </main>
        </div>
        <footer className="text-center mt-6">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Powered by Google Gemini
          </p>
        </footer>
      </div>
    </div>
  );
};

export default App;

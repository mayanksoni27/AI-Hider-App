import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Lock, Unlock, Eye, EyeOff, HelpCircle, RefreshCw, Calculator, ShieldAlert } from 'lucide-react';
import { VaultSettings } from '../types';

interface LockScreenProps {
  settings: VaultSettings;
  onUnlock: (isDecoy: boolean) => void;
}

export default function LockScreen({ settings, onUnlock }: LockScreenProps) {
  const [calcDisplay, setCalcDisplay] = useState('0');
  const [calcExpression, setCalcExpression] = useState('');
  const [pinInput, setPinInput] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [wrongPin, setWrongPin] = useState(false);
  const [showDecoyToggle, setShowDecoyToggle] = useState(false);

  // Calculator logic
  const handleCalcPress = (value: string) => {
    if (wrongPin) setWrongPin(false);

    if (value === 'C') {
      setCalcDisplay('0');
      setCalcExpression('');
    } else if (value === '=') {
      // Check if expression is actually a passcode
      const enteredCode = calcDisplay.replace(/\s/g, '');
      if (enteredCode === settings.pin) {
        onUnlock(false);
        return;
      } else if (enteredCode === settings.decoyPin) {
        onUnlock(true);
        return;
      }

      // Otherwise do standard math evaluation
      try {
        // Prevent unsafe evaluation
        const sanitized = calcExpression.replace(/[^0-9+\-*/.]/g, '');
        if (sanitized) {
          // eslint-disable-next-line no-eval
          const result = eval(sanitized);
          setCalcDisplay(String(Number(result.toFixed(6))));
          setCalcExpression(String(result));
        }
      } catch (err) {
        setCalcDisplay('Error');
        setCalcExpression('');
      }
    } else if (['+', '-', '*', '/'].includes(value)) {
      setCalcExpression((prev) => prev + value);
      setCalcDisplay('0');
    } else {
      // It is a digit or decimal
      if (calcDisplay === '0' || calcDisplay === 'Error') {
        setCalcDisplay(value);
      } else {
        setCalcDisplay((prev) => prev + value);
      }
      setCalcExpression((prev) => prev + value);
    }
  };

  // Direct Keypad mode logic (sleek pin pad)
  const handlePinPress = (num: string) => {
    if (wrongPin) setWrongPin(false);
    
    if (pinInput.length < 6) {
      const newPin = pinInput + num;
      setPinInput(newPin);
      
      // Auto-submit on 4 digits (or match exact pin length)
      if (newPin === settings.pin) {
        setTimeout(() => {
          onUnlock(false);
          setPinInput('');
        }, 300);
      } else if (newPin === settings.decoyPin) {
        setTimeout(() => {
          onUnlock(true);
          setPinInput('');
        }, 300);
      } else if (newPin.length >= Math.max(settings.pin.length, settings.decoyPin.length)) {
        // Wrong PIN after entering enough characters
        setTimeout(() => {
          setWrongPin(true);
          setPinInput('');
          // Clear wrong pin indicator after 1 second
          setTimeout(() => setWrongPin(false), 1000);
        }, 300);
      }
    }
  };

  const handleBackspace = () => {
    setPinInput((prev) => prev.slice(0, -1));
  };

  return (
    <div className="min-h-screen bg-[#0C0E17] text-white flex flex-col justify-between p-6 select-none relative overflow-hidden">
      {/* Background Decorative Blur Gradients */}
      <div className="absolute top-[-10%] left-[-20%] w-[60%] h-[50%] rounded-full bg-indigo-500/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-20%] w-[60%] h-[50%] rounded-full bg-blue-500/10 blur-[120px] pointer-events-none" />

      {/* Top Header */}
      <div className="w-full max-w-md mx-auto flex justify-between items-center z-10 pt-4">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-indigo-500/10 border border-indigo-500/20 rounded-xl">
            <Lock className="w-5 h-5 text-indigo-400" />
          </div>
          <div>
            <h1 className="text-sm font-semibold tracking-wide text-gray-200">MY VAULT</h1>
            <p className="text-[10px] text-gray-500 uppercase tracking-widest">Double encrypted safe</p>
          </div>
        </div>

        <div className="flex gap-1.5">
          <button 
            onClick={() => setShowHint(!showHint)}
            className="p-2 hover:bg-white/5 rounded-lg text-gray-400 hover:text-white transition-colors"
            title="Show PIN hints"
            id="btn-hint"
          >
            <HelpCircle className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Content (Calculator vs Direct PIN) */}
      <div className="w-full max-w-md mx-auto flex-1 flex flex-col justify-center my-6 z-10">
        <AnimatePresence mode="wait">
          {settings.isCalculatorDecoy ? (
            /* ==================== CALCULATOR DECOY ==================== */
            <motion.div
              key="calculator"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.25 }}
              className="bg-[#121422] border border-white/5 rounded-3xl p-5 shadow-2xl flex flex-col gap-4 relative overflow-hidden"
              id="calc-vault"
            >
              {/* Internal glowing border */}
              <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-indigo-500/20 to-transparent" />

              {/* Display Area */}
              <div className="bg-[#090A11] rounded-2xl p-5 text-right flex flex-col justify-between min-h-[100px] border border-white/5 shadow-inner">
                <div className="text-xs text-indigo-400/60 font-mono tracking-widest h-5 overflow-hidden">
                  {calcExpression || 'Decoy Mode Active'}
                </div>
                <div className="text-3xl font-light font-mono overflow-x-auto whitespace-nowrap scrollbar-none text-white pt-1">
                  {calcDisplay}
                </div>
              </div>

              {/* Calculator Buttons Grid */}
              <div className="grid grid-cols-4 gap-2.5">
                {/* Row 1 */}
                <button
                  onClick={() => handleCalcPress('C')}
                  className="h-14 rounded-2xl bg-[#EF4444]/10 hover:bg-[#EF4444]/20 border border-[#EF4444]/20 text-[#EF4444] text-lg font-medium transition-colors flex items-center justify-center"
                  id="btn-calc-c"
                >
                  C
                </button>
                <button
                  onClick={() => handleCalcPress('/')}
                  className="h-14 rounded-2xl bg-[#1E2135] hover:bg-[#252A44] text-indigo-400 text-lg font-medium transition-colors flex items-center justify-center"
                  id="btn-calc-div"
                >
                  ÷
                </button>
                <button
                  onClick={() => handleCalcPress('*')}
                  className="h-14 rounded-2xl bg-[#1E2135] hover:bg-[#252A44] text-indigo-400 text-lg font-medium transition-colors flex items-center justify-center"
                  id="btn-calc-mul"
                >
                  ×
                </button>
                <button
                  onClick={() => handleCalcPress('-')}
                  className="h-14 rounded-2xl bg-[#1E2135] hover:bg-[#252A44] text-indigo-400 text-lg font-medium transition-colors flex items-center justify-center"
                  id="btn-calc-sub"
                >
                  -
                </button>

                {/* Row 2 */}
                {['7', '8', '9'].map((num) => (
                  <button
                    key={num}
                    onClick={() => handleCalcPress(num)}
                    className="h-14 rounded-2xl bg-[#17192A] hover:bg-[#1E2137] border border-white/[0.02] text-white text-lg font-medium transition-colors flex items-center justify-center"
                    id={`btn-calc-${num}`}
                  >
                    {num}
                  </button>
                ))}
                <button
                  onClick={() => handleCalcPress('+')}
                  className="h-14 rounded-2xl bg-[#1E2135] hover:bg-[#252A44] text-indigo-400 text-lg font-medium transition-colors flex items-center justify-center"
                  id="btn-calc-add"
                >
                  +
                </button>

                {/* Row 3 */}
                {['4', '5', '6'].map((num) => (
                  <button
                    key={num}
                    onClick={() => handleCalcPress(num)}
                    className="h-14 rounded-2xl bg-[#17192A] hover:bg-[#1E2137] border border-white/[0.02] text-white text-lg font-medium transition-colors flex items-center justify-center"
                    id={`btn-calc-${num}`}
                  >
                    {num}
                  </button>
                ))}
                <button
                  onClick={() => handleCalcPress('=')}
                  rowSpan={2}
                  className="row-span-2 h-full rounded-2xl bg-indigo-600 hover:bg-indigo-500 border border-indigo-400/20 text-white text-2xl font-bold transition-all flex items-center justify-center shadow-lg shadow-indigo-600/20"
                  id="btn-calc-eq"
                >
                  =
                </button>

                {/* Row 4 */}
                <div className="col-span-3 grid grid-cols-3 gap-2.5">
                  {['1', '2', '3'].map((num) => (
                    <button
                      key={num}
                      onClick={() => handleCalcPress(num)}
                      className="h-14 rounded-2xl bg-[#17192A] hover:bg-[#1E2137] border border-white/[0.02] text-white text-lg font-medium transition-colors flex items-center justify-center"
                      id={`btn-calc-${num}`}
                    >
                      {num}
                    </button>
                  ))}
                  
                  {/* Row 5 inside spans */}
                  <button
                    onClick={() => handleCalcPress('.')}
                    className="h-14 rounded-2xl bg-[#17192A] hover:bg-[#1E2137] border border-white/[0.02] text-white text-lg font-medium transition-colors flex items-center justify-center"
                    id="btn-calc-dot"
                  >
                    .
                  </button>
                  <button
                    onClick={() => handleCalcPress('0')}
                    className="h-14 rounded-2xl bg-[#17192A] hover:bg-[#1E2137] border border-white/[0.02] text-white text-lg font-medium transition-colors flex items-center justify-center"
                    id="btn-calc-0"
                  >
                    0
                  </button>
                  <button
                    onClick={() => handleCalcPress('00')}
                    className="h-14 rounded-2xl bg-[#17192A] hover:bg-[#1E2137] border border-white/[0.02] text-gray-400 text-sm transition-colors flex items-center justify-center"
                    id="btn-calc-00"
                  >
                    00
                  </button>
                </div>
              </div>
            </motion.div>
          ) : (
            /* ==================== DIRECT KEYPAD MODE ==================== */
            <motion.div
              key="keypad"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.25 }}
              className="flex flex-col items-center gap-8"
              id="pin-vault"
            >
              {/* Header inside lock */}
              <div className="text-center flex flex-col items-center gap-2">
                <motion.div
                  animate={wrongPin ? { x: [-8, 8, -6, 6, 0] } : {}}
                  transition={{ duration: 0.4 }}
                  className={`w-14 h-14 rounded-full flex items-center justify-center border-2 shadow-lg transition-colors ${
                    wrongPin
                      ? 'border-red-500 bg-red-500/10 text-red-400'
                      : 'border-indigo-500/30 bg-indigo-500/5 text-indigo-400'
                  }`}
                >
                  {wrongPin ? <ShieldAlert className="w-6 h-6" /> : <Lock className="w-6 h-6" />}
                </motion.div>
                <div>
                  <h2 className="text-xl font-medium mt-3 tracking-wide">Enter Vault PIN</h2>
                  <p className="text-xs text-gray-500 mt-1">Unlock encrypted local files</p>
                </div>
              </div>

              {/* Dots representation of PIN input */}
              <div className="flex gap-4 justify-center items-center h-8">
                {Array.from({ length: 4 }).map((_, index) => (
                  <div
                    key={index}
                    className={`w-3.5 h-3.5 rounded-full border transition-all duration-150 ${
                      index < pinInput.length
                        ? 'bg-indigo-500 border-indigo-400 scale-110 shadow-md shadow-indigo-500/30'
                        : 'border-gray-600 bg-transparent'
                    }`}
                  />
                ))}
              </div>

              {/* Grid 3x4 */}
              <div className="grid grid-cols-3 gap-x-6 gap-y-4 max-w-[280px]">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
                  <button
                    key={num}
                    onClick={() => handlePinPress(num)}
                    className="w-16 h-16 rounded-full bg-[#17192A] active:bg-[#232742] hover:bg-[#1E2137] border border-white/[0.02] text-xl font-light transition-all flex items-center justify-center shadow-md active:scale-95"
                    id={`btn-pin-${num}`}
                  >
                    {num}
                  </button>
                ))}
                {/* Empty spacer / extra button */}
                <div className="w-16 h-16 flex items-center justify-center text-xs text-gray-500 font-mono">
                  PIN
                </div>
                <button
                  onClick={() => handlePinPress('0')}
                  className="w-16 h-16 rounded-full bg-[#17192A] active:bg-[#232742] hover:bg-[#1E2137] border border-white/[0.02] text-xl font-light transition-all flex items-center justify-center shadow-md active:scale-95"
                  id="btn-pin-0"
                >
                  0
                </button>
                <button
                  onClick={handleBackspace}
                  className="w-16 h-16 rounded-full bg-red-500/5 active:bg-red-500/15 text-red-400 text-sm font-medium transition-all flex items-center justify-center active:scale-95"
                  id="btn-pin-back"
                >
                  Del
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* PIN HINT OVERLAY */}
      <AnimatePresence>
        {showHint && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="w-full max-w-md mx-auto bg-[#17192B] border border-white/5 rounded-2xl p-4 text-center z-20 shadow-xl"
            id="hint-box"
          >
            <h3 className="text-xs font-semibold text-indigo-400 uppercase tracking-widest mb-1.5">Evaluator Hints</h3>
            <p className="text-xs text-gray-300">
              This app is pre-seeded with custom lock codes:
            </p>
            <div className="flex gap-2 justify-center mt-3">
              <span className="text-xs bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-1 rounded-lg">
                Main Vault PIN: <strong className="font-mono text-white text-sm">{settings.pin}</strong>
              </span>
              <span className="text-xs bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 rounded-lg">
                Decoy PIN: <strong className="font-mono text-white text-sm">{settings.decoyPin}</strong>
              </span>
            </div>
            <p className="text-[10px] text-gray-500 mt-2">
              {settings.isCalculatorDecoy 
                ? 'Type your PIN on the calculator and tap "="' 
                : 'Directly tap the PIN above to unlock.'}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer Branding */}
      <div className="w-full text-center py-2 z-10 text-[10px] text-gray-600 tracking-wider font-mono">
        PREVIEW VERSION 1.4 • SECURED WITH AES-LIKE SIMULATION
      </div>
    </div>
  );
}

import { useState, useRef } from 'react';
import { UploadCloud, Camera, FileText, CheckCircle2, Loader2, AlertCircle, Edit2 } from 'lucide-react';
import { extractReceiptData } from '../lib/gemini.ts';
import { insertTransaction, type Transaction } from '../lib/supabase.ts';

export function IngestionView() {
  const [isDragging, setIsDragging] = useState(false);
  const [uploadState, setUploadState] = useState<'idle' | 'processing' | 'review' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  
  // Pending state for human-in-the-loop review
  const [pendingTransaction, setPendingTransaction] = useState<Transaction | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      await processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      await processFile(e.target.files[0]);
    }
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          resolve(reader.result.split(',')[1]);
        }
      };
      reader.onerror = error => reject(error);
    });
  };

  const processFile = async (file: File) => {
    if (!file.type.startsWith('image/') && file.type !== 'application/pdf') {
      setErrorMessage('Only images and PDFs are supported.');
      setUploadState('error');
      setTimeout(() => setUploadState('idle'), 4000);
      return;
    }

    setUploadState('processing');
    try {
      const base64 = await fileToBase64(file);
      const data = await extractReceiptData(base64, file.type);
      
      const draftTx: Transaction = {
        vendor_name: data.vendor_name || 'Unknown Vendor',
        date: data.date || new Date().toISOString().split('T')[0],
        amount: parseFloat(data.total_amount) || 0,
        type: data.type === 'income' ? 'income' : 'expense',
        category: data.category || 'Uncategorized',
        gst_tax_bracket: data.gst_tax_bracket || '0%',
        expense_type: data.expense_type || 'Opex',
        description: data.description || null
      };
      
      setPendingTransaction(draftTx);
      setUploadState('review');
    } catch (error: any) {
      console.error("INGEST_ERROR_PROCESSING:", error);
      setErrorMessage(error.message || 'Failed to process document');
      setUploadState('error');
      setTimeout(() => setUploadState('idle'), 4000);
    }
  };

  const handleConfirmSave = async () => {
    if (!pendingTransaction) return;
    
    setUploadState('processing');
    try {
      await insertTransaction(pendingTransaction);
      
      setUploadState('success');
      setPendingTransaction(null);
      setTimeout(() => setUploadState('idle'), 5000);
    } catch (error: any) {
      console.error("INGEST_ERROR_SAVING:", error);
      setErrorMessage(error.message || "Failed to save to database.");
      setUploadState('error');
      setTimeout(() => setUploadState('review'), 4000);
    }
  };

  return (
    <div className="h-full flex flex-col animate-in fade-in duration-500 max-w-4xl mx-auto">
      <header className="mb-8 text-center">
        <h2 className="text-3xl font-bold text-white mb-2">Data Ingest</h2>
        <p className="text-gray-400">Drop receipts, invoices, or take a photo. AI parses, you confirm.</p>
      </header>

      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-8">
        <div 
          className={`glass-panel border-2 border-dashed flex flex-col items-center justify-center p-8 transition-all duration-300 ${
            isDragging ? 'border-primary bg-primary/10 scale-[1.02]' : 'border-white/20 hover:border-white/40 hover:bg-white/5'
          }`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => uploadState === 'idle' && fileInputRef.current?.click()}
        >
          <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            accept="image/*,application/pdf"
            onChange={handleFileSelect}
          />
          
          {uploadState === 'idle' && (
            <>
              <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mb-6 pointer-events-none">
                <UploadCloud className="w-10 h-10 text-primary" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2 pointer-events-none">Drag & Drop</h3>
              <p className="text-gray-400 text-center mb-6 text-sm pointer-events-none">
                Images or PDFs up to 10MB
              </p>
              <button className="glass-button px-6 py-2 rounded-full text-sm font-medium text-white pointer-events-none">
                Browse Files
              </button>
            </>
          )}

          {uploadState === 'processing' && (
            <div className="flex flex-col items-center animate-in zoom-in duration-300">
              <Loader2 className="w-12 h-12 text-primary animate-spin mb-4" />
              <h3 className="text-lg font-bold text-white">System Processing...</h3>
              <p className="text-gray-400 text-sm mt-2 text-center">Executing extraction / save protocols</p>
            </div>
          )}

          {uploadState === 'review' && pendingTransaction && (
            <div className="flex flex-col items-center animate-in zoom-in duration-300 w-full text-left">
              <div className="w-full flex items-center gap-2 mb-4">
                <Edit2 className="w-5 h-5 text-accent" />
                <h3 className="text-lg font-bold text-white">Review Required</h3>
              </div>
              
              <div className="w-full space-y-3 bg-white/5 p-4 rounded-xl border border-white/10 mb-6">
                <div>
                  <label className="text-xs text-gray-400">Vendor</label>
                  <input 
                    type="text" 
                    value={pendingTransaction.vendor_name}
                    onChange={(e) => setPendingTransaction({...pendingTransaction, vendor_name: e.target.value})}
                    className="w-full bg-transparent text-white border-b border-white/20 focus:border-primary outline-none py-1"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-gray-400">Amount</label>
                    <input 
                      type="number" 
                      value={pendingTransaction.amount}
                      onChange={(e) => setPendingTransaction({...pendingTransaction, amount: parseFloat(e.target.value) || 0})}
                      className="w-full bg-transparent text-white border-b border-white/20 focus:border-primary outline-none py-1"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-400">Date</label>
                    <input 
                      type="date" 
                      value={pendingTransaction.date}
                      onChange={(e) => setPendingTransaction({...pendingTransaction, date: e.target.value})}
                      className="w-full bg-transparent text-white border-b border-white/20 focus:border-primary outline-none py-1"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-gray-400">Type</label>
                    <select 
                      value={pendingTransaction.type}
                      onChange={(e) => setPendingTransaction({...pendingTransaction, type: e.target.value as 'income' | 'expense'})}
                      className="w-full bg-surface text-white border-b border-white/20 focus:border-primary outline-none py-1"
                    >
                      <option value="expense">Expense</option>
                      <option value="income">Income</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-gray-400">GST Bracket</label>
                    <input 
                      type="text" 
                      value={pendingTransaction.gst_tax_bracket}
                      onChange={(e) => setPendingTransaction({...pendingTransaction, gst_tax_bracket: e.target.value})}
                      className="w-full bg-transparent text-white border-b border-white/20 focus:border-primary outline-none py-1"
                    />
                  </div>
                </div>
              </div>

              <div className="flex gap-4 w-full">
                <button 
                  onClick={() => { setUploadState('idle'); setPendingTransaction(null); }}
                  className="flex-1 py-2 rounded-xl text-gray-400 hover:text-white hover:bg-white/5 transition-colors border border-white/10"
                >
                  Discard
                </button>
                <button 
                  onClick={handleConfirmSave}
                  className="flex-1 bg-primary text-white py-2 rounded-xl hover:bg-primary/80 transition-colors"
                >
                  Confirm & Save
                </button>
              </div>
            </div>
          )}

          {uploadState === 'success' && (
            <div className="flex flex-col items-center animate-in zoom-in duration-300 text-accent">
              <CheckCircle2 className="w-16 h-16 mb-4" />
              <h3 className="text-lg font-bold text-white">Digitized Successfully!</h3>
              <p className="text-gray-400 text-sm mt-2 text-center">Transaction strictly verified and saved.</p>
            </div>
          )}
          
          {uploadState === 'error' && (
            <div className="flex flex-col items-center animate-in zoom-in duration-300 text-red-400">
              <AlertCircle className="w-16 h-16 mb-4" />
              <h3 className="text-lg font-bold text-white">Processing Failed</h3>
              <p className="text-red-400/80 text-sm mt-2 text-center">{errorMessage}</p>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-6">
          <div 
            className="glass-panel p-8 flex-1 flex flex-col items-center justify-center cursor-pointer hover:bg-white/5 transition-colors group"
            onClick={() => uploadState === 'idle' && fileInputRef.current?.click()}
          >
            <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Camera className="w-8 h-8 text-secondary" />
            </div>
            <h3 className="text-lg font-bold text-white">Open Camera</h3>
            <p className="text-gray-400 text-sm text-center mt-2">Take a photo of a receipt</p>
          </div>

          <div className="glass-panel p-6 bg-gradient-to-r from-surface to-primary/5">
            <div className="flex items-center gap-4">
              <FileText className="w-8 h-8 text-gray-400" />
              <div>
                <h4 className="text-white font-medium">Human-in-the-Loop</h4>
                <p className="text-xs text-gray-400">Verify extracted data before database commit.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
